// src/lib/db/leads.ts
import 'server-only';
import { randomUUID } from 'node:crypto';
import { FieldValue } from 'firebase-admin/firestore';
import { COLLECTIONS, getDb } from '@/lib/firebaseAdmin';
import { appendActivityLog } from '@/lib/db/catalogs';
import { getLeastLoadedAdvisorFromDb } from '@/lib/db/users';
import type { LeadDoc, LeadEnrollmentAgreement, LeadNoteDoc } from '@/types/firestore';
import type { Rol } from '@/types/crm';

export async function getNextLeadFolio(): Promise<number> {
  const db = getDb();
  const counterRef = db.collection(COLLECTIONS.counters).doc('leads');
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(counterRef);
    const current = snap.exists ? Number(snap.data()?.lastFolio ?? 1000) : 1000;
    const next = current + 1;
    tx.set(counterRef, { lastFolio: next, updatedAt: new Date().toISOString() }, { merge: true });
    return next;
  });
}

export async function getLeadsByAdvisorFromDb(advisorName: string, limitCount = 150): Promise<LeadDoc[]> {
  const snap = await getDb()
    .collection(COLLECTIONS.leads)
    .where('assignedAdvisorName', '==', advisorName.trim())
    .limit(limitCount)
    .get();

  return snap.docs
    .map((d) => d.data() as LeadDoc)
    .filter((l) => l.status !== 'Inscrito')
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export async function getAllLeadsByAdvisorFromDb(advisorName: string, limitCount = 300): Promise<LeadDoc[]> {
  const snap = await getDb()
    .collection(COLLECTIONS.leads)
    .where('assignedAdvisorName', '==', advisorName.trim())
    .limit(limitCount)
    .get();

  return snap.docs
    .map((d) => d.data() as LeadDoc)
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export async function getAllLeadsFromDb(limitCount = 300): Promise<LeadDoc[]> {
  const snap = await getDb()
    .collection(COLLECTIONS.leads)
    .orderBy('createdAt', 'desc')
    .limit(limitCount)
    .get();

  return snap.docs.map((d) => d.data() as LeadDoc);
}

export async function getLeadByIdFromDb(idLead: string): Promise<(LeadDoc & { notesList: LeadNoteDoc[] }) | null> {
  const db = getDb();
  const leadRef = db.collection(COLLECTIONS.leads).doc(idLead.trim());
  const [leadSnap, notesSnap] = await Promise.all([
    leadRef.get(),
    leadRef.collection('notes').orderBy('createdAt', 'asc').get(),
  ]);

  if (!leadSnap.exists) return null;
  const lead = leadSnap.data() as LeadDoc;
  const notesList = notesSnap.docs.map((d) => d.data() as LeadNoteDoc);
  return { ...lead, notesList };
}

export async function getLeadByEnrollTokenFromDb(token: string): Promise<LeadDoc | null> {
  const snap = await getDb()
    .collection(COLLECTIONS.leads)
    .where('agreement.enrollToken', '==', token.trim())
    .limit(1)
    .get();

  if (snap.empty) return null;
  return snap.docs[0].data() as LeadDoc;
}

export async function createManualLeadInDb(params: {
  actorEmail: string;
  actorName: string;
  actorRole: Rol;
  source: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  course: string;
  level: string;
  message?: string;
  autoAssign?: boolean;
}): Promise<LeadDoc> {
  const db = getDb();
  const folio = await getNextLeadFolio();
  const id = String(folio);
  const now = new Date().toISOString();

  let assignedAdvisorName = params.actorName;
  let assignedAdvisorEmail = params.actorEmail;

  if (params.autoAssign) {
    const leastLoaded = await getLeastLoadedAdvisorFromDb();
    if (leastLoaded) {
      assignedAdvisorName = leastLoaded.name;
      assignedAdvisorEmail = leastLoaded.email;
    }
  }

  const sourceFinal = params.source
    ? `${params.source} (Manual - ${params.actorName})`
    : `Manual - ${params.actorName}`;

  const doc: LeadDoc = {
    id,
    folio,
    source: sourceFinal,
    createdAt: now,
    firstName: params.firstName.trim(),
    lastName: params.lastName.trim(),
    email: params.email.trim().toLowerCase(),
    phone: params.phone.trim(),
    course: params.course.trim(),
    level: params.level.trim(),
    message: (params.message || '').trim(),
    status: 'Nuevo',
    assignedAdvisorName,
    assignedAdvisorEmail,
    lastContactAt: now,
    nextAction: '',
    notesPreview: '',
    updatedAt: now,
  };

  const batch = db.batch();
  batch.set(db.collection(COLLECTIONS.leads).doc(id), doc);
  batch.set(
    db.collection(COLLECTIONS.stats).doc('summary'),
    {
      totalLeads: FieldValue.increment(1),
      'leadsByStatus.Nuevo': FieldValue.increment(1),
      updatedAt: now,
    },
    { merge: true }
  );

  if (assignedAdvisorEmail) {
    batch.set(
      db.collection(COLLECTIONS.users).doc(assignedAdvisorEmail.toLowerCase()),
      { activeLeadsCount: FieldValue.increment(1), updatedAt: now },
      { merge: true }
    );
  }

  await batch.commit();

  await appendActivityLog({
    userEmail: params.actorEmail,
    userName: params.actorName,
    userRole: params.actorRole,
    area: 'Ventas',
    description: `Lead manual creado: ${doc.firstName} ${doc.lastName}`.trim(),
    entityId: id,
  });

  return doc;
}

export async function updateLeadStatusInDb(params: {
  idLead: string;
  newStatus: string;
  actorEmail: string;
  actorName: string;
  actorRole: Rol;
}): Promise<{ ok: boolean; message: string }> {
  const db = getDb();
  const leadRef = db.collection(COLLECTIONS.leads).doc(params.idLead.trim());
  const now = new Date().toISOString();

  const result = await db.runTransaction(async (tx) => {
    const snap = await tx.get(leadRef);
    if (!snap.exists) {
      return { ok: false, message: 'Lead no encontrado', leadName: '' };
    }
    const lead = snap.data() as LeadDoc;
    if (params.actorRole === 'Asesor' && lead.assignedAdvisorName.trim() !== params.actorName.trim()) {
      return { ok: false, message: 'No autorizado para editar este lead', leadName: '' };
    }

    const oldStatus = lead.status || 'Nuevo';
    const updates: Record<string, unknown> = {
      status: params.newStatus,
      lastContactAt: now,
      updatedAt: now,
    };

    if (params.newStatus !== 'Listo para inscribir' && lead.agreement) {
      updates['agreement.enrollLink'] = '';
      updates['agreement.enrollToken'] = '';
    }

    tx.update(leadRef, updates);

    if (oldStatus !== params.newStatus) {
      tx.set(
        db.collection(COLLECTIONS.stats).doc('summary'),
        {
          [`leadsByStatus.${oldStatus}`]: FieldValue.increment(-1),
          [`leadsByStatus.${params.newStatus}`]: FieldValue.increment(1),
          updatedAt: now,
        },
        { merge: true }
      );
    }

    return {
      ok: true,
      message: 'Lead actualizado',
      leadName: `${lead.firstName} ${lead.lastName}`.trim(),
    };
  });

  if (result.ok) {
    await appendActivityLog({
      userEmail: params.actorEmail,
      userName: params.actorName,
      userRole: params.actorRole,
      area: 'Ventas',
      description: `Status actualizado a "${params.newStatus}" para el lead ${result.leadName}`,
      entityId: params.idLead,
    });
  }

  return { ok: result.ok, message: result.message };
}

export async function addLeadNoteInDb(params: {
  idLead: string;
  noteText: string;
  actorEmail: string;
  actorName: string;
  actorRole: Rol;
}): Promise<{ ok: boolean; message: string }> {
  const db = getDb();
  const leadRef = db.collection(COLLECTIONS.leads).doc(params.idLead.trim());
  const snap = await leadRef.get();
  if (!snap.exists) return { ok: false, message: 'Lead no encontrado' };

  const lead = snap.data() as LeadDoc;
  if (params.actorRole === 'Asesor' && lead.assignedAdvisorName.trim() !== params.actorName.trim()) {
    return { ok: false, message: 'No autorizado para editar este lead' };
  }

  const now = new Date().toISOString();
  const fechaMx = new Date().toLocaleString('es-MX', { timeZone: 'America/Mexico_City' });
  const noteRef = leadRef.collection('notes').doc();
  const noteDoc: LeadNoteDoc = {
    id: noteRef.id,
    text: params.noteText.trim(),
    authorEmail: params.actorEmail,
    authorName: params.actorName,
    createdAt: now,
  };

  const updatedPreview = (lead.notesPreview ? `${lead.notesPreview}\n` : '') + `[${fechaMx}] ${noteDoc.text}`;

  const batch = db.batch();
  batch.set(noteRef, noteDoc);
  batch.update(leadRef, {
    notesPreview: updatedPreview,
    lastContactAt: now,
    updatedAt: now,
  });
  await batch.commit();

  await appendActivityLog({
    userEmail: params.actorEmail,
    userName: params.actorName,
    userRole: params.actorRole,
    area: 'Ventas',
    description: `Nota de seguimiento agregada a ${lead.firstName} ${lead.lastName}`.trim(),
    entityId: params.idLead,
  });

  return { ok: true, message: 'Nota agregada' };
}

export async function reassignLeadInDb(params: {
  idLead: string;
  newAdvisorName: string;
  newAdvisorEmail?: string;
  actorEmail: string;
  actorName: string;
  actorRole: Rol;
}): Promise<{ ok: boolean; message: string }> {
  const db = getDb();
  const leadRef = db.collection(COLLECTIONS.leads).doc(params.idLead.trim());
  const now = new Date().toISOString();

  const updated = await db.runTransaction(async (tx) => {
    const snap = await tx.get(leadRef);
    if (!snap.exists) return false;
    const lead = snap.data() as LeadDoc;

    tx.update(leadRef, {
      assignedAdvisorName: params.newAdvisorName.trim(),
      ...(params.newAdvisorEmail ? { assignedAdvisorEmail: params.newAdvisorEmail.toLowerCase() } : {}),
      updatedAt: now,
    });

    if (lead.assignedAdvisorEmail) {
      tx.set(
        db.collection(COLLECTIONS.users).doc(lead.assignedAdvisorEmail.toLowerCase()),
        { activeLeadsCount: FieldValue.increment(-1), updatedAt: now },
        { merge: true }
      );
    }
    if (params.newAdvisorEmail) {
      tx.set(
        db.collection(COLLECTIONS.users).doc(params.newAdvisorEmail.toLowerCase()),
        { activeLeadsCount: FieldValue.increment(1), updatedAt: now },
        { merge: true }
      );
    }

    return true;
  });

  if (!updated) return { ok: false, message: 'Lead no encontrado' };

  await appendActivityLog({
    userEmail: params.actorEmail,
    userName: params.actorName,
    userRole: params.actorRole,
    area: 'Ventas',
    description: `Lead reasignado a ${params.newAdvisorName}`,
    entityId: params.idLead,
  });

  return { ok: true, message: 'Lead reasignado' };
}

export async function generateEnrollmentLinkInDb(params: {
  idLead: string;
  agreement: Omit<LeadEnrollmentAgreement, 'enrollToken' | 'enrollTokenExpiresAt' | 'enrollLink'>;
  actorEmail: string;
  actorName: string;
  actorRole: Rol;
}): Promise<{ ok: boolean; link?: string; message: string }> {
  const db = getDb();
  const leadRef = db.collection(COLLECTIONS.leads).doc(params.idLead.trim());
  const snap = await leadRef.get();
  if (!snap.exists) return { ok: false, message: 'Lead no encontrado' };

  const lead = snap.data() as LeadDoc;
  if (params.actorRole === 'Asesor' && lead.assignedAdvisorName.trim() !== params.actorName.trim()) {
    return { ok: false, message: 'No autorizado para generar el link de este lead' };
  }

  const enrollToken = randomUUID();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);
  const enrollLink = `https://educatmexico.com/inscripciones?lead=${enrollToken}`;
  const now = new Date().toISOString();

  const fullAgreement: LeadEnrollmentAgreement = {
    ...params.agreement,
    enrollToken,
    enrollTokenExpiresAt: expiresAt.toISOString(),
    enrollLink,
  };

  await leadRef.update({
    agreement: fullAgreement,
    updatedAt: now,
  });

  await appendActivityLog({
    userEmail: params.actorEmail,
    userName: params.actorName,
    userRole: params.actorRole,
    area: 'Ventas',
    description: `Link de inscripción generado para ${lead.firstName} ${lead.lastName}`.trim(),
    entityId: params.idLead,
  });

  return { ok: true, link: enrollLink, message: 'Link de inscripción generado correctamente' };
}

export async function updateLeadNextActionInDb(params: {
  idLead: string;
  nextAction: string;
  actorEmail: string;
  actorName: string;
  actorRole: Rol;
}): Promise<{ ok: boolean; message: string }> {
  const db = getDb();
  const leadRef = db.collection(COLLECTIONS.leads).doc(params.idLead.trim());
  const snap = await leadRef.get();
  if (!snap.exists) return { ok: false, message: 'Lead no encontrado' };

  const lead = snap.data() as LeadDoc;
  if (params.actorRole === 'Asesor' && lead.assignedAdvisorName.trim() !== params.actorName.trim()) {
    return { ok: false, message: 'No autorizado para editar este lead' };
  }

  const now = new Date().toISOString();
  await leadRef.update({
    nextAction: params.nextAction.trim(),
    updatedAt: now,
  });

  await appendActivityLog({
    userEmail: params.actorEmail,
    userName: params.actorName,
    userRole: params.actorRole,
    area: 'Ventas',
    description: `Próxima acción actualizada para ${lead.firstName} ${lead.lastName}: "${params.nextAction.trim()}"`,
    entityId: params.idLead,
  });

  return { ok: true, message: 'Próxima acción actualizada' };
}
