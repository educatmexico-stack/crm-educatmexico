// src/lib/db/students.ts
import 'server-only';
import { FieldValue } from 'firebase-admin/firestore';
import { COLLECTIONS, getDb } from '@/lib/firebaseAdmin';
import { appendActivityLog } from '@/lib/db/catalogs';
import type { Rol } from '@/types/crm';
import type { LeadDoc, StudentAddress, StudentDoc } from '@/types/firestore';

export async function getStudentsDirectoryFromDb(limitCount = 500): Promise<StudentDoc[]> {
  const snap = await getDb()
    .collection(COLLECTIONS.students)
    .orderBy('firstName', 'asc')
    .limit(limitCount)
    .get();

  return snap.docs.map((d) => d.data() as StudentDoc);
}

export async function getEnrolledStudentsFromDb(options: {
  advisorName?: string;
  limitCount?: number;
}): Promise<StudentDoc[]> {
  const col = getDb().collection(COLLECTIONS.students);
  const limit = options.limitCount ?? 300;

  if (options.advisorName) {
    const snap = await col
      .where('advisorName', '==', options.advisorName.trim())
      .limit(limit)
      .get();
    return snap.docs
      .map((d) => d.data() as StudentDoc)
      .sort((a, b) => (b.enrolledAt || '').localeCompare(a.enrolledAt || ''));
  }

  const snap = await col.orderBy('enrolledAt', 'desc').limit(limit).get();
  return snap.docs.map((d) => d.data() as StudentDoc);
}

export async function getStudentByIdFromDb(studentId: string): Promise<StudentDoc | null> {
  const snap = await getDb().collection(COLLECTIONS.students).doc(studentId.trim()).get();
  return snap.exists ? (snap.data() as StudentDoc) : null;
}

export async function enrollStudentFromLeadInDb(params: {
  leadId: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  birthDate?: string;
  age?: number | string;
  gender?: string;
  occupation?: string;
  address?: StudentAddress;
  isManual?: boolean;
}): Promise<{ student: StudentDoc }> {
  const db = getDb();
  const leadRef = db.collection(COLLECTIONS.leads).doc(params.leadId.trim());
  const studentId = `EM-${params.leadId.trim()}`;
  const studentRef = db.collection(COLLECTIONS.students).doc(studentId);
  const now = new Date().toISOString();

  const student = await db.runTransaction(async (tx) => {
    const [leadSnap, studentSnap] = await Promise.all([tx.get(leadRef), tx.get(studentRef)]);
    if (!leadSnap.exists) {
      throw new Error('Lead no encontrado en la base de datos.');
    }
    if (studentSnap.exists) {
      throw new Error('Este alumno ya está inscrito en la base de datos.');
    }

    const lead = leadSnap.data() as LeadDoc;
    const ag = lead.agreement;
    const parsePrice = (v: unknown) => Number(String(v ?? '').replace(/[^0-9.-]+/g, '')) || 0;
    const finalPrice = parsePrice(ag?.finalPrice);
    const renewalPrice = parsePrice(ag?.renewalPrice) || finalPrice;

    const newStudent: StudentDoc = {
      id: studentId,
      leadId: lead.id,
      firstName: (params.firstName || lead.firstName || '').trim(),
      lastName: (params.lastName || lead.lastName || '').trim(),
      email: (params.email || lead.email || '').trim().toLowerCase(),
      phone: (params.phone || lead.phone || '').trim(),
      birthDate: params.birthDate || '',
      age: params.age ?? '',
      gender: params.gender || '',
      occupation: params.occupation || '',
      address: params.address,
      course: lead.course || '',
      level: lead.level || 'Por definir',
      module: ag?.module || '',
      currentModule: ag?.module || '',
      plan: ag?.plan || '',
      modality: ag?.modality || '',
      classDays: ag?.classDays || '',
      schedule: ag?.schedule || '',
      groupId: ag?.group || '',
      startDate: ag?.startDate || '',
      moduleEndDate: ag?.endDate || '',
      enrolledAt: now,
      status: 'Activo',
      nextAction: 'Booklet Enviado',
      consecutiveAbsences: 0,
      notes: params.isManual
        ? 'Migrado automáticamente desde Lead (manual)'
        : `Inscripción vía formulario web. Edad: ${params.age ?? ''}`,
      advisorName: lead.assignedAdvisorName || '',
      finalPrice,
      renewalPrice,
      updatedAt: now,
    };

    tx.set(studentRef, newStudent);
    tx.update(leadRef, {
      status: 'Inscrito',
      studentId,
      lastContactAt: now,
      'agreement.enrollToken': '',
      updatedAt: now,
    });
    tx.set(
      db.collection(COLLECTIONS.stats).doc('summary'),
      {
        activeStudents: FieldValue.increment(1),
        [`leadsByStatus.${lead.status || 'Nuevo'}`]: FieldValue.increment(-1),
        'leadsByStatus.Inscrito': FieldValue.increment(1),
        updatedAt: now,
      },
      { merge: true }
    );

    return newStudent;
  });

  await appendActivityLog({
    userEmail: 'sistema@educatmexico.com',
    userName: params.isManual ? 'Migración Manual' : 'Formulario Web',
    userRole: 'Automatización',
    area: 'Inscripciones',
    description: `Nueva inscripción completada: ${student.firstName} ${student.lastName} (ID Alumno: ${student.id})`.trim(),
    entityId: student.id,
  });

  return { student };
}

export async function reportStudentAbsenceAlertInDb(params: {
  studentId: string;
  actorEmail: string;
  actorName: string;
  actorRole: Rol;
}): Promise<{ ok: boolean; message: string; consecutiveAbsences?: number }> {
  const db = getDb();
  const ref = db.collection(COLLECTIONS.students).doc(params.studentId.trim());
  const snap = await ref.get();
  if (!snap.exists) return { ok: false, message: 'Alumno no encontrado.' };

  const student = snap.data() as StudentDoc;
  const nextAbsences = (Number(student.consecutiveAbsences) || 0) + 1;
  const now = new Date().toISOString();

  await ref.update({
    consecutiveAbsences: nextAbsences,
    nextAction: 'Alerta de Retención (Inasistencias)',
    updatedAt: now,
  });

  await appendActivityLog({
    userEmail: params.actorEmail,
    userName: params.actorName,
    userRole: params.actorRole,
    area: 'Administración',
    description: `Inasistencia continua reportada para ${student.firstName} ${student.lastName} (${nextAbsences} faltas consecutivas).`,
    entityId: student.id,
  });

  return {
    ok: true,
    message: `Falta registrada (${nextAbsences} consecutivas).`,
    consecutiveAbsences: nextAbsences,
  };
}

export async function advanceStudentModuleInDb(params: {
  studentId: string;
  actorEmail: string;
  actorName: string;
  actorRole: Rol;
}): Promise<{ ok: boolean; message: string; nextModule?: string }> {
  const db = getDb();
  const ref = db.collection(COLLECTIONS.students).doc(params.studentId.trim());
  const snap = await ref.get();
  if (!snap.exists) return { ok: false, message: 'Alumno no encontrado.' };

  const student = snap.data() as StudentDoc;
  const actualRaw = String(student.currentModule || student.module || '1').trim();
  const matchNum = actualRaw.match(/\d+/);
  const nextModule = matchNum
    ? String(Number(matchNum[0]) + 1)
    : `${actualRaw} (Siguiente)`;

  let nextEndDate = student.moduleEndDate || '';
  if (nextEndDate) {
    const parsed = new Date(nextEndDate);
    if (!Number.isNaN(parsed.getTime())) {
      parsed.setMonth(parsed.getMonth() + 1);
      nextEndDate = parsed.toISOString().split('T')[0];
    }
  }

  const now = new Date().toISOString();
  await ref.update({
    currentModule: nextModule,
    moduleEndDate: nextEndDate,
    consecutiveAbsences: 0,
    updatedAt: now,
  });

  await appendActivityLog({
    userEmail: params.actorEmail,
    userName: params.actorName,
    userRole: params.actorRole,
    area: 'Administración',
    description: `${student.firstName} ${student.lastName} avanzó al Módulo ${nextModule}.`,
    entityId: student.id,
  });

  return {
    ok: true,
    message: `Alumno avanzado al Módulo ${nextModule}.`,
    nextModule,
  };
}

export async function updateStudentStatusInDb(params: {
  studentId: string;
  newStatus: string;
  actorEmail: string;
  actorName: string;
  actorRole: Rol;
}): Promise<{ ok: boolean; message: string }> {
  const db = getDb();
  const ref = db.collection(COLLECTIONS.students).doc(params.studentId.trim());
  const now = new Date().toISOString();

  const res = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) return { ok: false, message: 'Alumno no encontrado.', name: '' };

    const student = snap.data() as StudentDoc;
    const oldStatus = String(student.status || '').trim();
    const newStatus = params.newStatus.trim();

    tx.update(ref, {
      status: newStatus,
      updatedAt: now,
    });

    const wasActive = oldStatus.toLowerCase() === 'activo';
    const isNowActive = newStatus.toLowerCase() === 'activo';
    if (wasActive !== isNowActive) {
      tx.set(
        db.collection(COLLECTIONS.stats).doc('summary'),
        {
          activeStudents: FieldValue.increment(isNowActive ? 1 : -1),
          updatedAt: now,
        },
        { merge: true }
      );
    }

    return {
      ok: true,
      message: `Estatus actualizado a "${newStatus}".`,
      name: `${student.firstName} ${student.lastName}`.trim(),
    };
  });

  if (res.ok) {
    await appendActivityLog({
      userEmail: params.actorEmail,
      userName: params.actorName,
      userRole: params.actorRole,
      area: 'Administración',
      description: `Estatus de ${res.name} actualizado a "${params.newStatus}".`,
      entityId: params.studentId,
    });
  }

  return { ok: res.ok, message: res.message };
}
