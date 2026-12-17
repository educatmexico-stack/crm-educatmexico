// src/lib/db/academic.ts
import 'server-only';
import { FieldValue } from 'firebase-admin/firestore';
import { COLLECTIONS, getDb } from '@/lib/firebaseAdmin';
import { getActiveTeachersFromDb } from '@/lib/db/users';
import { appendActivityLog, getSettingsFromDb } from '@/lib/db/catalogs';
import type { Rol } from '@/types/crm';
import type { AttendanceDoc, GroupDoc, StudentDoc } from '@/types/firestore';

export async function getGroupsByTeacherFromDb(teacherName: string): Promise<Array<GroupDoc & { students: StudentDoc[] }>> {
  const db = getDb();
  const groupsSnap = await db
    .collection(COLLECTIONS.groups)
    .where('teacherName', '==', teacherName.trim())
    .get();

  const groups = groupsSnap.docs.map((d) => d.data() as GroupDoc);
  if (groups.length === 0) return [];

  const groupIds = groups.map((g) => g.id);
  // Firestore 'in' soporta hasta 30 elementos por consulta
  const studentsByGroup = new Map<string, StudentDoc[]>();
  for (let i = 0; i < groupIds.length; i += 30) {
    const chunk = groupIds.slice(i, i + 30);
    const studentsSnap = await db
      .collection(COLLECTIONS.students)
      .where('groupId', 'in', chunk)
      .get();

    for (const doc of studentsSnap.docs) {
      const s = doc.data() as StudentDoc;
      const list = studentsByGroup.get(s.groupId) ?? [];
      list.push(s);
      studentsByGroup.set(s.groupId, list);
    }
  }

  return groups.map((g) => ({
    ...g,
    students: studentsByGroup.get(g.id) ?? [],
  }));
}

export async function getAllTeachersWithGroupsFromDb(): Promise<
  Array<{ profesor: string; username: string; grupos: GroupDoc[] }>
> {
  const db = getDb();
  const [teachers, groupsSnap] = await Promise.all([
    getActiveTeachersFromDb(),
    db.collection(COLLECTIONS.groups).get(),
  ]);

  const groups = groupsSnap.docs.map((d) => d.data() as GroupDoc);

  return teachers.map((t) => ({
    profesor: t.name,
    username: t.username,
    grupos: groups.filter((g) => g.teacherName === t.name),
  }));
}

export async function recordAttendanceBatchInDb(params: {
  groupId: string;
  classDate: string;
  recordedBy: string;
  records: Array<{
    studentId: string;
    firstName: string;
    lastName: string;
    attended: boolean;
    notes?: string;
  }>;
}): Promise<{ count: number }> {
  const db = getDb();
  const settings = await getSettingsFromDb();
  const now = new Date().toISOString();

  // Leemos el conteo actual de faltas de los alumnos afectados en una sola ronda
  const studentRefs = params.records.map((r) => db.collection(COLLECTIONS.students).doc(r.studentId));
  const studentSnaps = studentRefs.length > 0 ? await db.getAll(...studentRefs) : [];
  const absencesMap = new Map<string, number>();
  studentSnaps.forEach((snap) => {
    if (snap.exists) {
      const data = snap.data() as StudentDoc;
      absencesMap.set(data.id, Number(data.consecutiveAbsences || 0));
    }
  });

  const batch = db.batch();
  for (const rec of params.records) {
    const attRef = db.collection(COLLECTIONS.attendance).doc();
    const attDoc: AttendanceDoc = {
      id: attRef.id,
      groupId: params.groupId,
      studentId: rec.studentId,
      firstName: rec.firstName,
      lastName: rec.lastName,
      classDate: params.classDate,
      attended: rec.attended,
      recordedBy: params.recordedBy,
      notes: rec.notes || '',
      createdAt: now,
    };
    batch.set(attRef, attDoc);

    const prevAbsences = absencesMap.get(rec.studentId) ?? 0;
    const nextAbsences = rec.attended ? 0 : prevAbsences + 1;
    const studentRef = db.collection(COLLECTIONS.students).doc(rec.studentId);
    batch.update(studentRef, {
      consecutiveAbsences: rec.attended ? 0 : FieldValue.increment(1),
      updatedAt: now,
    });

    if (!rec.attended && nextAbsences >= settings.inactivityThresholdDays) {
      const commRef = db.collection(COLLECTIONS.communications).doc();
      batch.set(commRef, {
        id: commRef.id,
        entityId: rec.studentId,
        name: rec.firstName,
        type: 'AlertaAusencia',
        sentAt: now,
        sent: false,
        channel: 'Email',
        replyReceived: false,
      });
    }
  }

  await batch.commit();
  return { count: params.records.length };
}

export async function getAttendanceHistoryFromDb(groupId: string, limitCount = 200): Promise<AttendanceDoc[]> {
  const snap = await getDb()
    .collection(COLLECTIONS.attendance)
    .where('groupId', '==', groupId.trim())
    .limit(limitCount)
    .get();

  return snap.docs
    .map((d) => d.data() as AttendanceDoc)
    .sort((a, b) => (b.classDate || '').localeCompare(a.classDate || ''));
}

export async function getGroupWithStudentsByIdFromDb(
  groupId: string
): Promise<(GroupDoc & { students: StudentDoc[] }) | null> {
  const db = getDb();
  const groupSnap = await db.collection(COLLECTIONS.groups).doc(groupId.trim()).get();
  if (!groupSnap.exists) return null;

  const group = groupSnap.data() as GroupDoc;
  const studentsSnap = await db
    .collection(COLLECTIONS.students)
    .where('groupId', '==', group.id)
    .get();

  const students = studentsSnap.docs.map((d) => d.data() as StudentDoc);
  return { ...group, students };
}

export async function getAllGroupsWithStudentsFromDb(): Promise<{
  groups: Array<GroupDoc & { students: StudentDoc[] }>;
  teachers: Array<{ name: string; username: string; email: string }>;
}> {
  const db = getDb();
  const [teachers, groupsSnap, studentsSnap] = await Promise.all([
    getActiveTeachersFromDb(),
    db.collection(COLLECTIONS.groups).get(),
    db.collection(COLLECTIONS.students).where('status', '==', 'Activo').get(),
  ]);

  const groups = groupsSnap.docs.map((d) => d.data() as GroupDoc);
  const studentsByGroup = new Map<string, StudentDoc[]>();
  studentsSnap.docs.forEach((doc) => {
    const s = doc.data() as StudentDoc;
    if (!s.groupId) return;
    const list = studentsByGroup.get(s.groupId) ?? [];
    list.push(s);
    studentsByGroup.set(s.groupId, list);
  });

  return {
    groups: groups.map((g) => ({ ...g, students: studentsByGroup.get(g.id) ?? [] })),
    teachers: teachers.map((t) => ({ name: t.name, username: t.username, email: t.email })),
  };
}

export async function assignTeacherToGroupInDb(params: {
  groupId: string;
  teacherName: string;
  teacherEmail?: string;
  actorEmail: string;
  actorName: string;
  actorRole: Rol;
}): Promise<{ ok: boolean; message: string }> {
  const db = getDb();
  const groupRef = db.collection(COLLECTIONS.groups).doc(params.groupId.trim());
  const snap = await groupRef.get();
  if (!snap.exists) return { ok: false, message: 'Grupo no encontrado.' };

  const group = snap.data() as GroupDoc;
  const now = new Date().toISOString();

  await groupRef.update({
    teacherName: params.teacherName.trim(),
    teacherEmail: (params.teacherEmail || '').trim().toLowerCase(),
    updatedAt: now,
  });

  await appendActivityLog({
    userEmail: params.actorEmail,
    userName: params.actorName,
    userRole: params.actorRole,
    area: 'Académico',
    description: params.teacherName.trim()
      ? `Profesor "${params.teacherName.trim()}" asignado al grupo ${group.language} M${group.module} (${group.id}).`
      : `Se removió el profesor asignado del grupo ${group.language} M${group.module} (${group.id}).`,
    entityId: group.id,
  });

  return { ok: true, message: 'Profesor actualizado correctamente.' };
}
