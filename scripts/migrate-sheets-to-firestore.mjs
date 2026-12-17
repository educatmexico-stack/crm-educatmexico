#!/usr/bin/env node
/**
 * ETL de migración: Google Sheets (vía Apps Script) -> Cloud Firestore
 *
 * Uso recomendado (Node 20+ con carga nativa de .env.local):
 *   node --env-file=.env.local scripts/migrate-sheets-to-firestore.mjs --admin-email=tu@correo.com --dry-run
 *   node --env-file=.env.local scripts/migrate-sheets-to-firestore.mjs --admin-email=tu@correo.com --execute
 *
 * Opciones:
 *   --dry-run            Solo simula, normaliza y muestra conteos (por defecto)
 *   --execute            Escribe los lotes en Firestore
 *   --admin-email=EMAIL  Correo de un Administrador registrado en Directorio
 *   --only=HOJA          Migra solo una hoja (ej. --only=Leads)
 *   --save-backup=RUTA   Guarda respaldo JSON local de todas las hojas exportadas
 *   --from-file=RUTA     Migra desde un respaldo JSON local sin llamar a Apps Script
 */

import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const SHEETS_ORDER = [
  'Directorio',
  'Informacion de cursos',
  'Configuracion',
  'Datos_Examen',
  'Leads',
  'Solicitudes_Inscripcion',
  'Alumnos',
  'Grupos',
  'Asistencia',
  'Historial_Pagos',
  'Resultados_Encuestas',
  'Log_Actividad',
];

function parseArgs(argv) {
  const args = {
    execute: false,
    adminEmail: process.env.MIGRATION_ADMIN_EMAIL || '',
    only: '',
    saveBackup: '',
    fromFile: '',
  };
  for (const arg of argv.slice(2)) {
    if (arg === '--execute') args.execute = true;
    else if (arg === '--dry-run') args.execute = false;
    else if (arg.startsWith('--admin-email=')) args.adminEmail = arg.split('=')[1];
    else if (arg.startsWith('--only=')) args.only = arg.split('=')[1];
    else if (arg.startsWith('--save-backup=')) args.saveBackup = arg.split('=')[1];
    else if (arg.startsWith('--from-file=')) args.fromFile = arg.split('=')[1];
  }
  return args;
}

function cleanStr(val) {
  return String(val ?? '').trim();
}

function parseNumber(val) {
  const n = Number(String(val ?? '').replace(/[^0-9.-]+/g, ''));
  return Number.isFinite(n) ? n : 0;
}

function toIsoDate(val) {
  if (!val) return '';
  const d = new Date(val);
  if (!Number.isNaN(d.getTime())) return d.toISOString();
  return cleanStr(val);
}

function initFirestore() {
  if (getApps().length === 0) {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

    if (!projectId || !clientEmail || !privateKey) {
      throw new Error(
        'Faltan variables de entorno: FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY'
      );
    }

    initializeApp({
      credential: cert({ projectId, clientEmail, privateKey }),
    });
  }
  const rawDbId = process.env.FIREBASE_DATABASE_ID?.trim();
  const databaseId =
    rawDbId && rawDbId !== '(default)' && rawDbId !== '-default-' ? rawDbId : undefined;
  const db = databaseId ? getFirestore(databaseId) : getFirestore();
  db.settings({ ignoreUndefinedProperties: true });
  return db;
}

async function fetchSheetRows(sheetName, adminEmail) {
  const url = process.env.APPS_SCRIPT_URL;
  const secret = process.env.APPS_SCRIPT_SECRET;
  if (!url) throw new Error('Falta APPS_SCRIPT_URL en el entorno.');
  if (!adminEmail) throw new Error('Indica --admin-email=correo@dominio.com (Administrador).');

  const allRows = [];
  let offset = 0;
  const limit = 500;

  while (true) {
    let json = null;
    for (let attempt = 1; attempt <= 4; attempt++) {
      const res = await fetch(url, {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'exportar_hoja_migracion',
          email: adminEmail,
          hoja: sheetName,
          offset,
          limit,
          ...(secret ? { api_secret: secret } : {}),
        }),
      });

      if (!res.ok) {
        if (attempt < 4) {
          await new Promise((r) => setTimeout(r, 2000 * attempt));
          continue;
        }
        throw new Error(`HTTP ${res.status} al exportar hoja ${sheetName}`);
      }

      json = await res.json();
      if (json.status === 'success') break;
      if (attempt < 4 && String(json.message || '').includes('Acción no reconocida')) {
        await new Promise((r) => setTimeout(r, 2500 * attempt));
        continue;
      }
      throw new Error(`Apps Script error en ${sheetName}: ${json.message || 'desconocido'}`);
    }

    allRows.push(...(json.data || []));
    if (!json.hasMore) break;
    offset += limit;
  }

  return allRows;
}

async function commitOperations(db, operations, execute) {
  if (!execute) return;
  const CHUNK_SIZE = 400;
  for (let i = 0; i < operations.length; i += CHUNK_SIZE) {
    const batch = db.batch();
    const chunk = operations.slice(i, i + CHUNK_SIZE);
    for (const op of chunk) {
      batch.set(op.ref, op.data, { merge: true });
    }
    await batch.commit();
  }
}

function buildMigrationPlan(db, raw) {
  const now = new Date().toISOString();
  const ops = [];
  const summary = {
    totalLeads: 0,
    leadsByStatus: {},
    activeStudents: 0,
    activeEmployees: 0,
    npsSum: 0,
    npsCount: 0,
    updatedAt: now,
  };

  // Mapa auxiliar: nombre de asesor -> correo, y conteo de leads activos
  const advisorEmailByName = new Map();
  const activeLeadsByAdvisorName = new Map();
  const assignableAdvisors = new Set();

  // 1. Directorio -> users/{email}
  const directorio = raw['Directorio'] || [];
  for (const row of directorio) {
    const activeAdvisorCol = cleanStr(row['Asesores Activos'] || row['Asesores_Activos']);
    if (activeAdvisorCol) assignableAdvisors.add(activeAdvisorCol);
  }

  for (const row of directorio) {
    const email = cleanStr(row['Correo']).toLowerCase();
    if (!email) continue;
    const name = cleanStr(row['Asesor']);
    const role = cleanStr(row['Rol']) || 'Asesor';
    const active = cleanStr(row['Estado']).toLowerCase() === 'activo';
    if (active) summary.activeEmployees++;
    if (name) advisorEmailByName.set(name, email);

    ops.push({
      collection: 'users',
      ref: db.collection('users').doc(email),
      data: {
        email,
        name,
        username: cleanStr(row['Username']),
        role,
        active,
        isAssignableAdvisor: assignableAdvisors.has(name),
        activeLeadsCount: 0, // Se actualiza al final tras contar Leads
        updatedAt: now,
      },
    });
  }

  // 2. Informacion de cursos -> catalogs/courses
  const cursosRows = raw['Informacion de cursos'] || [];
  if (cursosRows.length > 0) {
    const coursesMap = {};
    for (const row of cursosRows) {
      const name = cleanStr(row['Curso']);
      if (!name) continue;
      const plans = [];
      let n = 1;
      while (cleanStr(row[`nombre_plan_${n}`])) {
        plans.push({
          nombre: cleanStr(row[`nombre_plan_${n}`]),
          duracion: cleanStr(row[`duracion_plan_${n}`]),
          precioRegular: row[`precio_regular_plan_${n}`] ?? '',
          precioOferta: row[`precio_oferta_plan_${n}`] ?? '',
        });
        n++;
      }
      coursesMap[name.toLowerCase()] = { name, plans };
    }
    ops.push({
      collection: 'catalogs',
      ref: db.collection('catalogs').doc('courses'),
      data: { courses: coursesMap, updatedAt: now },
    });
  }

  // 3. Configuracion -> catalogs/settings
  const configRows = raw['Configuracion'] || [];
  if (configRows.length > 0) {
    const rawSettings = {};
    let threshold = 3;
    for (const row of configRows) {
      const key = cleanStr(row['Parametro'] || row['Clave']);
      if (!key) continue;
      rawSettings[key] = row['Valor'] ?? '';
      if (key === 'DiasInactividadReactivacion') {
        threshold = Number(row['Valor']) || 3;
      }
    }
    ops.push({
      collection: 'catalogs',
      ref: db.collection('catalogs').doc('settings'),
      data: { inactivityThresholdDays: threshold, raw: rawSettings, updatedAt: now },
    });
  }

  // Mapa auxiliar de Datos_Examen por ID_Lead
  const examByLeadId = new Map();
  for (const row of raw['Datos_Examen'] || []) {
    const id = cleanStr(row['ID_Lead']);
    if (!id) continue;
    examByLeadId.set(id, {
      language: cleanStr(row['Curso']),
      globalLevel: cleanStr(row['Nivel_Idioma']),
      weightedScore: parseNumber(row['Score Ponderado']),
      uoe: parseNumber(row['UoE']),
      reading: parseNumber(row['Reading']),
      listening: parseNumber(row['Listening']),
      writing: parseNumber(row['Writing']),
      viaAdvisor: cleanStr(row['Via Asesor']).toLowerCase().startsWith('s'),
    });
  }

  // 4. Leads -> leads/{id} + subcolección notes
  let maxLeadFolio = 1000;
  for (const row of raw['Leads'] || []) {
    const id = cleanStr(row['ID_Lead']);
    if (!id) continue;
    const folio = Number(id) || 0;
    if (folio > maxLeadFolio) maxLeadFolio = folio;

    const status = cleanStr(row['Status']) || 'Nuevo';
    const advisorName = cleanStr(row['Asesor_Asignado'] || row['Asesor Asignado']);
    summary.totalLeads++;
    summary.leadsByStatus[status] = (summary.leadsByStatus[status] || 0) + 1;

    if (advisorName && status !== 'Inscrito' && status !== 'Descartado') {
      activeLeadsByAdvisorName.set(advisorName, (activeLeadsByAdvisorName.get(advisorName) || 0) + 1);
    }

    const hasAgreement = Boolean(cleanStr(row['Plan']) || cleanStr(row['Link_Inscripcion']));
    const agreement = hasAgreement
      ? {
          plan: cleanStr(row['Plan']),
          modality: cleanStr(row['Modalidad']),
          classDays: cleanStr(row['Dias_Clase']),
          schedule: cleanStr(row['Horario']),
          module: cleanStr(row['Modulo']),
          group: cleanStr(row['Grupo']),
          finalPrice: row['Precio_Final'] ?? '',
          renewalPrice: row['Precio_Renovacion'] ?? '',
          startDate: toIsoDate(row['Fecha_Inicio']),
          endDate: toIsoDate(row['Fecha_Termino']),
          enrollToken: cleanStr(row['Clave_Lead']),
          enrollTokenExpiresAt: toIsoDate(row['Fecha_Expiracion_Link']),
          enrollLink: cleanStr(row['Link_Inscripcion']),
        }
      : undefined;

    const notesRaw = cleanStr(row['Notas']);
    const leadRef = db.collection('leads').doc(id);

    ops.push({
      collection: 'leads',
      ref: leadRef,
      data: {
        id,
        folio,
        source: cleanStr(row['Fuente']),
        createdAt: toIsoDate(row['Fecha']) || now,
        firstName: cleanStr(row['Nombre']),
        lastName: cleanStr(row['Apellido'] || row['Apellidos']),
        email: cleanStr(row['Correo']).toLowerCase(),
        phone: cleanStr(row['Teléfono'] || row['Telefono']),
        course: cleanStr(row['Curso'] || row['Interes']),
        level: cleanStr(row['Nivel'] || row['Nivel_Idioma']),
        message: cleanStr(row['Mensaje']),
        status,
        assignedAdvisorName: advisorName,
        assignedAdvisorEmail: advisorEmailByName.get(advisorName) || '',
        lastContactAt: toIsoDate(row['Último_Contacto']),
        nextAction: cleanStr(row['Próxima_Acción'] || row['Proxima_Accion']),
        notesPreview: notesRaw,
        studentId: cleanStr(row['ID_Alumno']) || undefined,
        examResult: examByLeadId.get(id),
        agreement,
        updatedAt: now,
      },
    });

    // Migrar líneas de notas legacy a la subcolección leads/{id}/notes
    if (notesRaw) {
      const lines = notesRaw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      lines.forEach((line, idx) => {
        const noteId = `legacy-${idx + 1}`;
        ops.push({
          collection: 'leads/notes',
          ref: leadRef.collection('notes').doc(noteId),
          data: {
            id: noteId,
            text: line,
            authorEmail: advisorEmailByName.get(advisorName) || 'migracion@educatmexico.com',
            authorName: advisorName || 'Historial',
            createdAt: toIsoDate(row['Último_Contacto']) || toIsoDate(row['Fecha']) || now,
          },
        });
      });
    }
  }

  // Actualizar activeLeadsCount en users
  for (const [advisorName, count] of activeLeadsByAdvisorName.entries()) {
    const email = advisorEmailByName.get(advisorName);
    if (email) {
      ops.push({
        collection: 'users',
        ref: db.collection('users').doc(email),
        data: { activeLeadsCount: count },
      });
    }
  }

  // Contador atómico de folios de Leads
  ops.push({
    collection: 'counters',
    ref: db.collection('counters').doc('leads'),
    data: { lastFolio: maxLeadFolio, updatedAt: now },
  });

  // Mapa auxiliar de Solicitudes_Inscripcion por ID_Lead (para enriquecer dirección/nacimiento)
  const solicitudByLeadId = new Map();
  for (const row of raw['Solicitudes_Inscripcion'] || []) {
    const leadId = cleanStr(row['ID_Lead']);
    if (!leadId || solicitudByLeadId.has(leadId)) continue;
    solicitudByLeadId.set(leadId, {
      birthDate: toIsoDate(row['Fecha_Nacimiento']),
      address: {
        street: cleanStr(row['Dirección']),
        neighborhood: cleanStr(row['Colonia']),
        municipality: cleanStr(row['Municipio']),
        state: cleanStr(row['Entidad']),
        country: cleanStr(row['País']),
      },
    });
  }

  // 5. Alumnos -> students/{id}
  for (const row of raw['Alumnos'] || []) {
    const id = cleanStr(row['ID_Alumno'] || row['IDAlumno']);
    if (!id) continue;
    const leadId = cleanStr(row['ID_Lead']);
    const status = cleanStr(row['Status_Alumno'] || row['StatusAlumno']) || 'Activo';
    if (status.toLowerCase() === 'activo') summary.activeStudents++;

    const sol = solicitudByLeadId.get(leadId);
    const finalPrice = parseNumber(row['Precio_Final']);
    const renewalPrice = parseNumber(row['Precio_Renovacion']) || finalPrice;

    ops.push({
      collection: 'students',
      ref: db.collection('students').doc(id),
      data: {
        id,
        leadId,
        firstName: cleanStr(row['Nombre']),
        lastName: cleanStr(row['Apellido'] || row['Apellidos']),
        email: cleanStr(row['Correo']).toLowerCase(),
        phone: cleanStr(row['Telefono'] || row['Teléfono']),
        birthDate: sol?.birthDate || '',
        age: row['Edad'] ?? '',
        gender: cleanStr(row['Genero']),
        occupation: cleanStr(row['Ocupacion']),
        address: sol?.address,
        course: cleanStr(row['Curso'] || row['Idioma'] || row['Interes']),
        level: cleanStr(row['Nivel']),
        module: cleanStr(row['Modulo']),
        currentModule: cleanStr(row['Modulo_Actual'] || row['Modulo']),
        plan: cleanStr(row['Plan']),
        modality: cleanStr(row['Modalidad']),
        classDays: cleanStr(row['Dias_Clase']),
        schedule: cleanStr(row['Horario']),
        groupId: cleanStr(row['Grupo_ID']),
        startDate: toIsoDate(row['Fecha_Inicio']),
        moduleEndDate: toIsoDate(row['Fin_De_Modulo']),
        enrolledAt: toIsoDate(row['Fecha_Inscripcion']) || now,
        status,
        nextAction: cleanStr(row['Proxima_Accion']),
        consecutiveAbsences: parseNumber(row['Asistencias_Consecutivas_Faltas']),
        notes: cleanStr(row['Notas']),
        advisorName: cleanStr(row['Asesor_Asignado']),
        finalPrice,
        renewalPrice,
        surveyToken: cleanStr(row['Token_Encuesta']) || undefined,
        updatedAt: now,
      },
    });
  }

  // 6. Grupos -> groups/{id}
  for (const row of raw['Grupos'] || []) {
    const id = cleanStr(row['Grupo_ID']);
    if (!id) continue;
    const teacherName = cleanStr(row['Profesor_Asignado']);
    ops.push({
      collection: 'groups',
      ref: db.collection('groups').doc(id),
      data: {
        id,
        language: cleanStr(row['Idioma']),
        module: cleanStr(row['Modulo']),
        teacherName,
        teacherEmail: advisorEmailByName.get(teacherName) || '',
        classDays: cleanStr(row['Dias_Clase']),
        schedule: cleanStr(row['Horario']),
        modality: cleanStr(row['Modalidad']),
        active: true,
        updatedAt: now,
      },
    });
  }

  // 7. Asistencia -> attendance/{id} (ignora filas vacías con checkboxes false)
  for (const row of raw['Asistencia'] || []) {
    const studentId = cleanStr(row['ID_Alumno']);
    const firstName = cleanStr(row['Nombre']);
    const groupId = cleanStr(row['Grupo']);
    if (!studentId && !firstName && !groupId) continue;

    const id = cleanStr(row['ID_Registro']) || crypto.randomUUID();
    ops.push({
      collection: 'attendance',
      ref: db.collection('attendance').doc(id),
      data: {
        id,
        groupId,
        studentId,
        firstName,
        lastName: cleanStr(row['Apellido']),
        classDate: cleanStr(row['Fecha_Clase']),
        attended: cleanStr(row['Asistio']).toLowerCase().startsWith('s'),
        recordedBy: cleanStr(row['Registrado_Por']),
        notes: cleanStr(row['Observaciones']),
        createdAt: toIsoDate(row['Fecha_Clase']) || now,
      },
    });
  }

  // 8. Historial_Pagos -> payments/{id}
  for (const row of raw['Historial_Pagos'] || []) {
    const id = cleanStr(row['ID_Pago']) || `PAY-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    ops.push({
      collection: 'payments',
      ref: db.collection('payments').doc(id),
      data: {
        id,
        studentId: cleanStr(row['ID_Alumno']),
        studentName: cleanStr(row['Nombre_Alumno']),
        concept: cleanStr(row['Concepto']),
        amount: parseNumber(row['Monto']),
        method: cleanStr(row['Metodo_Pago']),
        reference: cleanStr(row['Referencia']),
        recordedBy: cleanStr(row['Registrado_Por']),
        paidAt: toIsoDate(row['Fecha_Pago']) || now,
      },
    });
  }

  // 9. Resultados_Encuestas -> surveys/{id}
  (raw['Resultados_Encuestas'] || []).forEach((row, idx) => {
    const dateIso = toIsoDate(row['Fecha']) || now;
    const id = `survey-${idx + 1}`;
    const role = cleanStr(row['Rol']);
    const nps = row['H1'] !== undefined && row['H1'] !== '' ? Number(row['H1']) : null;
    const satisfaction = row['A1'] !== undefined && row['A1'] !== '' ? Number(row['A1']) : null;

    if (role.toLowerCase() === 'alumno' && nps !== null && !Number.isNaN(nps)) {
      summary.npsSum += nps;
      summary.npsCount++;
    }

    ops.push({
      collection: 'surveys',
      ref: db.collection('surveys').doc(id),
      data: {
        id,
        date: dateIso,
        role,
        studentId: cleanStr(row['ID_Alumno']),
        name: cleanStr(row['Nombre']),
        modality: cleanStr(row['Modalidad']),
        nps,
        satisfaction,
        comment: cleanStr(row['I1']),
        rawAnswers: row,
      },
    });
  });

  // 10. Log_Actividad -> activityLogs/{id}
  (raw['Log_Actividad'] || []).forEach((row, idx) => {
    const id = `log-${idx + 1}`;
    ops.push({
      collection: 'activityLogs',
      ref: db.collection('activityLogs').doc(id),
      data: {
        id,
        createdAt: toIsoDate(row['Fecha_Hora']) || now,
        userEmail: cleanStr(row['Email_Usuario']).toLowerCase(),
        userName: cleanStr(row['Nombre_Usuario']),
        userRole: cleanStr(row['Rol_Usuario']),
        area: cleanStr(row['Area'] || row['Modulo']),
        description: cleanStr(row['Descripcion']),
      },
    });
  });

  // 11. Estadísticas agregadas -> stats/summary
  ops.push({
    collection: 'stats',
    ref: db.collection('stats').doc('summary'),
    data: summary,
  });

  return { ops, summary, maxLeadFolio };
}

async function main() {
  const args = parseArgs(process.argv);
  const mode = args.execute ? 'EXECUTE (ESCRITURA REAL)' : 'DRY-RUN (SOLO SIMULACIÓN)';
  console.log(`\n=== Migración Google Sheets -> Cloud Firestore [${mode}] ===\n`);

  let raw = {};
  if (args.fromFile) {
    console.log(`Leyendo respaldo local: ${args.fromFile}`);
    raw = JSON.parse(await fs.readFile(args.fromFile, 'utf8'));
  } else {
    const sheetsToFetch = args.only ? [args.only] : SHEETS_ORDER;
    for (const sheet of sheetsToFetch) {
      process.stdout.write(`Exportando "${sheet}"... `);
      const rows = await fetchSheetRows(sheet, args.adminEmail);
      raw[sheet] = rows;
      console.log(`${rows.length} filas`);
    }
    if (args.saveBackup) {
      await fs.writeFile(args.saveBackup, JSON.stringify(raw, null, 2), 'utf8');
      console.log(`Respaldo guardado en: ${args.saveBackup}`);
    }
  }

  const db = initFirestore();
  const { ops, summary, maxLeadFolio } = buildMigrationPlan(db, raw);

  const countsByCol = ops.reduce((acc, op) => {
    acc[op.collection] = (acc[op.collection] || 0) + 1;
    return acc;
  }, {});

  console.log('\nResumen de documentos a escribir:');
  console.table(countsByCol);
  console.log(`Total de operaciones: ${ops.length}`);
  console.log(`Siguiente folio de Lead (counters/leads.lastFolio): ${maxLeadFolio}`);
  console.log('Resumen stats/summary:', JSON.stringify(summary, null, 2));

  if (!args.execute) {
    console.log('\n[DRY-RUN] No se escribió nada en Firestore. Agrega --execute para aplicar.\n');
    return;
  }

  console.log('\nEscribiendo lotes en Firestore...');
  await commitOperations(db, ops, true);
  console.log('Migración completada con éxito.\n');
}

main().catch((err) => {
  console.error('\nError en migración:', err.message);
  if (err.details) console.error('Detalle gRPC:', err.details);
  if (err.code !== undefined) console.error('Código:', err.code);
  process.exit(1);
});
