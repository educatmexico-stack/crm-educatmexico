// src/lib/db/finance.ts
import 'server-only';
import { randomUUID } from 'node:crypto';
import { COLLECTIONS, getDb } from '@/lib/firebaseAdmin';
import { appendActivityLog } from '@/lib/db/catalogs';
import type { PaymentDoc, StudentDoc } from '@/types/firestore';
import type { Rol } from '@/types/crm';

export async function registerPaymentInDb(params: {
  studentId: string;
  amount: number;
  concept: string;
  method: string;
  reference?: string;
  actorEmail: string;
  actorName: string;
  actorRole: Rol;
}): Promise<PaymentDoc> {
  const db = getDb();
  const studentSnap = await db.collection(COLLECTIONS.students).doc(params.studentId.trim()).get();
  const student = studentSnap.exists ? (studentSnap.data() as StudentDoc) : null;
  const studentName = student ? `${student.firstName} ${student.lastName}`.trim() : 'Desconocido';

  const paymentId = `PAY-${randomUUID().split('-')[0].toUpperCase()}`;
  const payment: PaymentDoc = {
    id: paymentId,
    studentId: params.studentId.trim(),
    studentName,
    concept: params.concept.trim(),
    amount: params.amount,
    method: params.method.trim(),
    reference: (params.reference || '').trim(),
    recordedBy: params.actorName,
    paidAt: new Date().toISOString(),
  };

  await db.collection(COLLECTIONS.payments).doc(paymentId).set(payment);

  await appendActivityLog({
    userEmail: params.actorEmail,
    userName: params.actorName,
    userRole: params.actorRole,
    area: 'Finanzas',
    description: `Pago registrado: $${payment.amount} de ${studentName} (${payment.concept})`,
    entityId: paymentId,
  });

  return payment;
}

export async function getPaymentsFromDb(options?: {
  studentId?: string;
  limitCount?: number;
}): Promise<PaymentDoc[]> {
  const col = getDb().collection(COLLECTIONS.payments);
  const limit = options?.limitCount ?? 200;

  if (options?.studentId) {
    const snap = await col
      .where('studentId', '==', options.studentId.trim())
      .limit(limit)
      .get();
    return snap.docs
      .map((d) => d.data() as PaymentDoc)
      .sort((a, b) => (b.paidAt || '').localeCompare(a.paidAt || ''));
  }

  const snap = await col.orderBy('paidAt', 'desc').limit(limit).get();
  return snap.docs.map((d) => d.data() as PaymentDoc);
}
