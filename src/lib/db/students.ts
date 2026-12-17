// src/lib/db/students.ts
import 'server-only';
import { FieldValue } from 'firebase-admin/firestore';
import { COLLECTIONS, getDb } from '@/lib/firebaseAdmin';
import { appendActivityLog } from '@/lib/db/catalogs';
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
