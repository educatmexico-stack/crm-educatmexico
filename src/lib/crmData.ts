// src/lib/crmData.ts
import 'server-only';
import {
  getActivityLogsFromDb,
  getActiveAdvisorsFromDb,
  getAllLeadsByAdvisorFromDb,
  getAllLeadsFromDb,
  getAllTeachersWithGroupsFromDb,
  getAttendanceHistoryFromDb,
  getEnrolledStudentsFromDb,
  getGroupsByTeacherFromDb,
  getLeadByIdFromDb,
  getLeadsByAdvisorFromDb,
  getPaymentsFromDb,
  getPlansByCourseFromDb,
  getStudentsDirectoryFromDb,
  getSummaryStatsFromDb,
  getSurveysFromDb,
  getUserProfileFromDb,
} from '@/lib/db';
import type { EmployeeProfile, Rol } from '@/types/crm';
import type {
  ActivityLogDoc,
  GroupDoc,
  LeadDoc,
  PaymentDoc,
  StudentDoc,
  SurveyDoc,
} from '@/types/firestore';

function formatIsoToMxDateTime(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('es-MX', { timeZone: 'America/Mexico_City' });
}

function mapLeadToLegacyShape(lead: LeadDoc) {
  return {
    ID_Lead: lead.id,
    Fuente: lead.source,
    Fecha: lead.createdAt,
    Nombre: lead.firstName,
    Apellido: lead.lastName,
    Correo: lead.email,
    Teléfono: lead.phone,
    Telefono: lead.phone,
    Curso: lead.course,
    Nivel: lead.level,
    Mensaje: lead.message,
    Status: lead.status,
    Asesor_Asignado: lead.assignedAdvisorName,
    Último_Contacto: lead.lastContactAt,
    Próxima_Acción: lead.nextAction,
    Notas: lead.notesPreview,
    ID_Alumno: lead.studentId ?? '',
    Plan: lead.agreement?.plan ?? '',
    Modalidad: lead.agreement?.modality ?? '',
    Dias_Clase: lead.agreement?.classDays ?? '',
    Horario: lead.agreement?.schedule ?? '',
    Modulo: lead.agreement?.module ?? '',
    Grupo: lead.agreement?.group ?? '',
    Precio_Final: lead.agreement?.finalPrice ?? '',
    Precio_Renovacion: lead.agreement?.renewalPrice ?? '',
    Fecha_Inicio: lead.agreement?.startDate ?? '',
    Fecha_Termino: lead.agreement?.endDate ?? '',
    Link_Inscripcion: lead.agreement?.enrollLink ?? '',
  };
}

function mapStudentToLegacyShape(s: StudentDoc) {
  return {
    ID_Alumno: s.id,
    ID_Lead: s.leadId,
    Nombre: s.firstName,
    Apellido: s.lastName,
    Apellidos: s.lastName,
    Correo: s.email,
    Telefono: s.phone,
    Nivel: s.level,
    Genero: s.gender ?? '',
    Ocupacion: s.occupation ?? '',
    Modulo: s.module,
    Modulo_Actual: s.currentModule || s.module,
    Edad: s.age ?? '',
    Curso: s.course,
    Idioma: s.course,
    Plan: s.plan,
    Modalidad: s.modality,
    Dias_Clase: s.classDays,
    Horario: s.schedule,
    Fin_De_Modulo: s.moduleEndDate,
    Fecha_Inscripcion: s.enrolledAt,
    Fecha_Inicio: s.startDate,
    Status_Alumno: s.status,
    Proxima_Accion: s.nextAction,
    Asistencias_Consecutivas_Faltas: s.consecutiveAbsences,
    Notas: s.notes,
    Grupo_ID: s.groupId,
    Asesor_Asignado: s.advisorName || 'Sin asesor',
    Precio_Final: s.finalPrice,
    Precio_Renovacion: s.renewalPrice,
  };
}

function mapLogToLegacyShape(log: ActivityLogDoc) {
  return {
    Fecha_Hora: formatIsoToMxDateTime(log.createdAt),
    Email_Usuario: log.userEmail,
    Nombre_Usuario: log.userName,
    Rol_Usuario: log.userRole,
    Area: log.area,
    Modulo: log.area,
    Descripcion: log.description,
  };
}

function mapPaymentToLegacyShape(p: PaymentDoc) {
  return {
    ID_Pago: p.id,
    Fecha_Pago: p.paidAt,
    ID_Alumno: p.studentId,
    Nombre_Alumno: p.studentName,
    Concepto: p.concept,
    Monto: p.amount,
    Metodo_Pago: p.method,
    Referencia: p.reference,
    Registrado_Por: p.recordedBy,
  };
}

function mapSurveyToLegacyShape(s: SurveyDoc) {
  return {
    Fecha: s.date,
    Rol: s.role,
    ID_Alumno: s.studentId,
    Nombre: s.name,
    Modalidad: s.modality,
    H1: s.nps ?? '',
    A1: s.satisfaction ?? '',
    I1: s.comment ?? '',
    ...s.rawAnswers,
  };
}

function mapGroupToLegacyShape(g: GroupDoc & { students?: StudentDoc[] }) {
  return {
    Grupo_ID: g.id,
    Idioma: g.language,
    Modulo: g.module,
    Profesor_Asignado: g.teacherName,
    Dias_Clase: g.classDays,
    Horario: g.schedule,
    Modalidad: g.modality ?? '',
    alumnos: (g.students ?? []).map(mapStudentToLegacyShape),
  };
}

export async function getEmployeeProfileCrm(email: string): Promise<EmployeeProfile | null> {
  return getUserProfileFromDb(email);
}

export async function getLeadsByAgentCrm(advisorName: string) {
  const leads = await getLeadsByAdvisorFromDb(advisorName);
  return { status: 'success' as const, data: leads.map(mapLeadToLegacyShape) };
}

export async function getAllLeadsByAgentCrm(advisorName: string) {
  const leads = await getAllLeadsByAdvisorFromDb(advisorName);
  return { status: 'success' as const, data: leads.map(mapLeadToLegacyShape) };
}

export async function getAllLeadsCrm() {
  const leads = await getAllLeadsFromDb();
  return { status: 'success' as const, data: leads.map(mapLeadToLegacyShape) };
}

export async function getLeadByIdCrm(idLead: string, role: Rol, advisorName: string) {
  const lead = await getLeadByIdFromDb(idLead);
  if (!lead) {
    return { status: 'error' as const, message: 'Lead no encontrado', data: null };
  }
  if (role === 'Asesor' && lead.assignedAdvisorName.trim() !== advisorName.trim()) {
    return { status: 'error' as const, message: 'No autorizado para ver este lead', data: null };
  }

  return {
    status: 'success' as const,
    data: {
      ...mapLeadToLegacyShape(lead),
      notesList: lead.notesList,
    },
  };
}

export async function getAllAsesoresCrm() {
  const asesores = await getActiveAdvisorsFromDb();
  return { status: 'success' as const, data: asesores };
}

export async function getInscritosCrm(advisorName: string, esAdmin: boolean) {
  const students = await getEnrolledStudentsFromDb(esAdmin ? {} : { advisorName });
  return { status: 'success' as const, data: students.map(mapStudentToLegacyShape) };
}

export async function getDirectorioAlumnosCrm() {
  const students = await getStudentsDirectoryFromDb();
  return { status: 'success' as const, data: students.map(mapStudentToLegacyShape) };
}

export async function getPlanesPorCursoCrm(curso: string) {
  const plans = await getPlansByCourseFromDb(curso);
  return { status: 'success' as const, data: plans };
}

export async function getLogsActividadCrm(email: string, role: Rol, limitCount = 30) {
  const logs = await getActivityLogsFromDb(email, role, limitCount);
  return { status: 'success' as const, data: logs.map(mapLogToLegacyShape) };
}

export async function getEncuestasCrm() {
  const surveys = await getSurveysFromDb();
  return { status: 'success' as const, data: surveys.map(mapSurveyToLegacyShape) };
}

export async function getHistorialPagosCrm(idAlumno?: string) {
  const payments = await getPaymentsFromDb(idAlumno ? { studentId: idAlumno } : undefined);
  return { status: 'success' as const, data: payments.map(mapPaymentToLegacyShape) };
}

export async function getGruposPorProfesorCrm(teacherName: string) {
  const grupos = await getGroupsByTeacherFromDb(teacherName);
  return { status: 'success' as const, data: grupos.map(mapGroupToLegacyShape) };
}

export async function getTodosProfesoresCrm() {
  const teachers = await getAllTeachersWithGroupsFromDb();
  return {
    status: 'success' as const,
    data: teachers.map((t) => ({
      profesor: t.profesor,
      username: t.username,
      grupos: t.grupos.map((g) => ({
        Grupo_ID: g.id,
        Idioma: g.language,
        Modulo: Number(g.module) || g.module,
      })),
    })),
  };
}

export async function getHistorialAsistenciaCrm(groupId: string) {
  const rows = await getAttendanceHistoryFromDb(groupId);
  return { status: 'success' as const, data: rows };
}

export async function getAdminMetricsCrm() {
  const [stats, students] = await Promise.all([
    getSummaryStatsFromDb(),
    getStudentsDirectoryFromDb(500),
  ]);

  const activeStudents = students.filter((s) => s.status.trim().toLowerCase() === 'activo');
  const now = new Date();
  const mesActual = now.getMonth();
  const anoActual = now.getFullYear();

  let ingresosProyectados = 0;
  for (const alumno of activeStudents) {
    const fechaRaw = alumno.startDate || alumno.enrolledAt;
    if (!fechaRaw) continue;
    const fecha = new Date(fechaRaw);
    if (Number.isNaN(fecha.getTime())) continue;

    const precioFinal = Number(alumno.finalPrice) || 0;
    const precioRenovacion = Number(alumno.renewalPrice) || precioFinal;
    if (fecha.getMonth() === mesActual && fecha.getFullYear() === anoActual) {
      ingresosProyectados += precioFinal;
    } else {
      ingresosProyectados += precioRenovacion;
    }
  }

  const formatoMoneda = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 0,
  }).format(ingresosProyectados);

  const npsPromedio =
    stats && stats.npsCount > 0 ? (stats.npsSum / stats.npsCount).toFixed(1) : 'N/D';

  return {
    status: 'success' as const,
    data: {
      matriculaActiva: activeStudents.length,
      empleados: stats?.activeEmployees ?? 0,
      npsPromedio,
      ingresosMes: formatoMoneda,
    },
  };
}
