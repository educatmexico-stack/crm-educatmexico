// src/app/(dashboard)/admin/actions.ts
'use server';

import { revalidatePath } from 'next/cache';
import { authorizeAction } from '@/lib/authz';
import { registerPaymentInDb } from '@/lib/db';
import { getDirectorioAlumnosCrm, getHistorialPagosCrm } from '@/lib/crmData';

export type ScriptResult = {
  status: 'success' | 'error';
  message?: string;
  data?: any;
  [key: string]: unknown;
};

// ============================================================================
// ACCIONES FINANCIERAS (Firestore)
// ============================================================================

export async function registrarPago(datos: {
  idAlumno: string;
  monto: string | number;
  concepto: string;
  metodoPago: string;
  referencia?: string;
}) {
  const auth = await authorizeAction(['Administrador', 'Gerente_Ventas']);
  if (!auth.ok) return auth.error;

  const idAlumno = String(datos.idAlumno ?? '').trim().slice(0, 64);
  if (!idAlumno) {
    return { status: 'error', message: 'Matrícula de alumno inválida.' };
  }

  const montoNum = Number(String(datos.monto ?? '').replace(/[^0-9.-]+/g, ''));
  if (!Number.isFinite(montoNum) || montoNum <= 0 || montoNum > 500000) {
    return { status: 'error', message: 'Monto inválido.' };
  }

  try {
    const payment = await registerPaymentInDb({
      studentId: idAlumno,
      amount: montoNum,
      concept: String(datos.concepto ?? '').trim().slice(0, 120),
      method: String(datos.metodoPago ?? '').trim().slice(0, 80),
      reference: String(datos.referencia ?? '').trim().slice(0, 120),
      actorEmail: auth.employee.email,
      actorName: auth.employee.name,
      actorRole: auth.employee.role,
    });

    revalidatePath('/admin/finanzas');
    revalidatePath(`/admin/alumnos/${idAlumno}`);

    return {
      status: 'success',
      message: 'Pago registrado exitosamente',
      id_pago: payment.id,
    } satisfies ScriptResult;
  } catch (error) {
    console.error('Error registrando pago en Firestore:', error);
    return { status: 'error', message: 'No se pudo registrar el pago.' } satisfies ScriptResult;
  }
}

export async function obtenerHistorialPagos(idAlumno?: string) {
  const auth = await authorizeAction(['Administrador']);
  if (!auth.ok) {
    return { status: 'error', message: 'No autorizado', data: [] };
  }

  try {
    const cleanId = idAlumno ? String(idAlumno).trim().slice(0, 64) : undefined;
    return await getHistorialPagosCrm(cleanId);
  } catch (error) {
    console.error('Error obteniendo pagos desde Firestore:', error);
    return { status: 'error', data: [] };
  }
}

// ============================================================================
// ACCIONES DE DIRECTORIO Y ALUMNOS (Firestore)
// ============================================================================

export async function obtenerDirectorioAlumnos() {
  const auth = await authorizeAction(['Administrador', 'Coordinador_Academico']);
  if (!auth.ok) {
    return { status: 'error', message: 'No autorizado', data: [] };
  }

  try {
    return await getDirectorioAlumnosCrm();
  } catch (error) {
    console.error('Error obteniendo directorio desde Firestore:', error);
    return { status: 'error', data: [] };
  }
}
