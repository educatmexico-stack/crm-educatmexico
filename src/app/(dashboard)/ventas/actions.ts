// src/app/(dashboard)/ventas/actions.ts
'use server';

import { revalidatePath } from 'next/cache';
import { authorizeAction } from '@/lib/authz';
import { fetchAppsScript } from '@/lib/appsScript';
import {
  addLeadNoteInDb,
  createManualLeadInDb,
  generateEnrollmentLinkInDb,
  getActiveAdvisorsFromDb,
  reassignLeadInDb,
  updateLeadNextActionInDb,
  updateLeadStatusInDb,
} from '@/lib/db';

export type ScriptResult = {
  status: 'success' | 'error';
  message?: string;
  pdfUrl?: string;
  fileId?: string;
  [key: string]: unknown;
};

export type LinkInscripcionResult = ScriptResult & { link?: string };

const VENTAS_ROLES = ['Administrador', 'Gerente_Ventas', 'Asesor'] as const;

export async function actualizarStatusLead(idLead: string, nuevoStatus: string): Promise<ScriptResult> {
  const auth = await authorizeAction(VENTAS_ROLES);
  if (!auth.ok) return auth.error;

  const cleanId = String(idLead ?? '').trim().slice(0, 64);
  const cleanStatus = String(nuevoStatus ?? '').trim().slice(0, 60);
  if (!cleanId || !cleanStatus) {
    return { status: 'error', message: 'Faltan parámetros.' };
  }

  try {
    const res = await updateLeadStatusInDb({
      idLead: cleanId,
      newStatus: cleanStatus,
      actorEmail: auth.employee.email,
      actorName: auth.employee.name,
      actorRole: auth.employee.role,
    });

    if (res.ok) {
      revalidatePath('/ventas/bandeja');
      revalidatePath('/ventas');
      revalidatePath(`/ventas/leads/${cleanId}`);
      return { status: 'success', message: res.message };
    }
    return { status: 'error', message: res.message };
  } catch (error) {
    console.error('Error actualizando status en Firestore:', error);
    return { status: 'error', message: 'Error al actualizar el status.' };
  }
}

export async function agregarNotaLead(idLead: string, nota: string): Promise<ScriptResult> {
  const auth = await authorizeAction(VENTAS_ROLES);
  if (!auth.ok) return auth.error;

  const cleanId = String(idLead ?? '').trim().slice(0, 64);
  const cleanNota = String(nota ?? '').trim().slice(0, 2000);
  if (!cleanId || !cleanNota) {
    return { status: 'error', message: 'Faltan parámetros.' };
  }

  try {
    const res = await addLeadNoteInDb({
      idLead: cleanId,
      noteText: cleanNota,
      actorEmail: auth.employee.email,
      actorName: auth.employee.name,
      actorRole: auth.employee.role,
    });

    if (res.ok) {
      revalidatePath(`/ventas/leads/${cleanId}`);
      return { status: 'success', message: res.message };
    }
    return { status: 'error', message: res.message };
  } catch (error) {
    console.error('Error agregando nota en Firestore:', error);
    return { status: 'error', message: 'Error al guardar la nota.' };
  }
}

export async function reasignarLead(idLead: string, nuevoAsesor: string): Promise<ScriptResult> {
  const auth = await authorizeAction(['Administrador', 'Gerente_Ventas']);
  if (!auth.ok) return auth.error;

  const cleanId = String(idLead ?? '').trim().slice(0, 64);
  const cleanAsesor = String(nuevoAsesor ?? '').trim().slice(0, 120);
  if (!cleanId || !cleanAsesor) {
    return { status: 'error', message: 'Faltan parámetros.' };
  }

  try {
    const advisors = await getActiveAdvisorsFromDb();
    const matched = advisors.find((a) => a.nombre.trim() === cleanAsesor);

    const res = await reassignLeadInDb({
      idLead: cleanId,
      newAdvisorName: cleanAsesor,
      newAdvisorEmail: matched?.email,
      actorEmail: auth.employee.email,
      actorName: auth.employee.name,
      actorRole: auth.employee.role,
    });

    if (res.ok) {
      revalidatePath('/ventas/equipo');
      revalidatePath('/ventas/bandeja');
      return { status: 'success', message: res.message };
    }
    return { status: 'error', message: res.message };
  } catch (error) {
    console.error('Error reasignando lead en Firestore:', error);
    return { status: 'error', message: 'Error al reasignar el lead.' };
  }
}

export type DatosInscripcion = {
  diaClase: string;
  horario: string;
  plan: string;
  modulo: string;
  modalidad?: string;
  grupo?: string;
  precioFinal?: string;
  precioRenovacion?: string;
  fechaInicio?: string;
  fechaTermino?: string;
};

export async function generarLinkInscripcion(
  idLead: string,
  datos?: DatosInscripcion
): Promise<LinkInscripcionResult> {
  const auth = await authorizeAction(VENTAS_ROLES);
  if (!auth.ok) return auth.error;

  const cleanId = String(idLead ?? '').trim().slice(0, 64);
  if (!cleanId || !datos?.diaClase || !datos?.horario || !datos?.plan || !datos?.modulo || !datos?.fechaInicio) {
    return { status: 'error', message: 'Faltan datos del acuerdo antes de generar el link.' };
  }

  try {
    const res = await generateEnrollmentLinkInDb({
      idLead: cleanId,
      agreement: {
        plan: datos.plan.trim(),
        modality: (datos.modalidad || 'Presencial').trim(),
        classDays: datos.diaClase.trim(),
        schedule: datos.horario.trim(),
        module: datos.modulo.trim(),
        group: (datos.grupo || '').trim(),
        finalPrice: datos.precioFinal ?? '',
        renewalPrice: datos.precioRenovacion ?? datos.precioFinal ?? '',
        startDate: datos.fechaInicio.trim(),
        endDate: (datos.fechaTermino || '').trim(),
      },
      actorEmail: auth.employee.email,
      actorName: auth.employee.name,
      actorRole: auth.employee.role,
    });

    if (res.ok) {
      revalidatePath(`/ventas/leads/${cleanId}`);
      return { status: 'success', link: res.link, message: res.message };
    }
    return { status: 'error', message: res.message };
  } catch (error) {
    console.error('Error generando link en Firestore:', error);
    return { status: 'error', message: 'Error al generar el link de inscripción.' };
  }
}

export async function enviarLinkPorCorreo(idLead: string): Promise<ScriptResult> {
  const auth = await authorizeAction(VENTAS_ROLES);
  if (!auth.ok) return auth.error;

  const res = (await fetchAppsScript({
    action: 'enviar_link_email',
    email: auth.employee.email,
    id_lead: String(idLead ?? '').trim().slice(0, 64),
  })) as ScriptResult | null;

  return res ?? { status: 'error', message: 'No se pudo enviar el correo.' };
}

export async function crearLeadManual(datos: {
  fuente: string;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  nivel: string;
  curso: string;
  tipoEnvio: 'brochure' | 'brochure_examen' | 'ninguno';
  notas?: string;
}): Promise<ScriptResult> {
  const auth = await authorizeAction(VENTAS_ROLES);
  if (!auth.ok) return auth.error;

  const nombre = String(datos.nombre ?? '').trim().slice(0, 80);
  const correo = String(datos.correo ?? '').trim().slice(0, 120);
  const curso = String(datos.curso ?? '').trim().slice(0, 80);
  if (!nombre || !correo || !curso) {
    return { status: 'error', message: 'Faltan datos obligatorios (nombre, correo, curso).' };
  }

  try {
    const lead = await createManualLeadInDb({
      actorEmail: auth.employee.email,
      actorName: auth.employee.name,
      actorRole: auth.employee.role,
      source: String(datos.fuente ?? '').trim().slice(0, 80),
      firstName: nombre,
      lastName: String(datos.apellido ?? '').trim().slice(0, 80),
      email: correo,
      phone: String(datos.telefono ?? '').trim().slice(0, 30),
      level: String(datos.nivel ?? '').trim().slice(0, 30),
      course: curso,
      message: String(datos.notas ?? '').trim().slice(0, 1500),
    });

    revalidatePath('/ventas/bandeja');
    revalidatePath('/ventas');

    return {
      status: 'success',
      message: `Lead creado y asignado a ${auth.employee.name}`,
      id_lead: lead.id,
    };
  } catch (error) {
    console.error('Error creando lead manual en Firestore:', error);
    return { status: 'error', message: 'No se pudo crear el lead.' };
  }
}

// ============================================================================
// DOCUMENTOS PDF Y CORREOS (permanecen en Google Apps Script)
// ============================================================================

export async function regenerarBrochure(idAlumno: string) {
  const auth = await authorizeAction(VENTAS_ROLES);
  if (!auth.ok) return auth.error;

  const cleanId = String(idAlumno ?? '').trim().slice(0, 64);
  const result = (await fetchAppsScript({
    action: 'regenerar_brochure',
    email: auth.employee.email,
    id_alumno: cleanId,
  })) as ScriptResult;

  if (result.status === 'success') {
    revalidatePath(`/ventas/leads/${cleanId}`);
  }

  return result;
}

export async function regenerarBooklet(idAlumno: string) {
  const auth = await authorizeAction(VENTAS_ROLES);
  if (!auth.ok) return auth.error;

  const cleanId = String(idAlumno ?? '').trim().slice(0, 64);
  const result = (await fetchAppsScript({
    action: 'regenerar_booklet',
    email: auth.employee.email,
    id_alumno: cleanId,
  })) as ScriptResult;

  if (result.status === 'success') {
    revalidatePath(`/ventas/leads/${cleanId}`);
  }

  return result;
}

export async function regenerarExamen(idAlumno: string) {
  const auth = await authorizeAction(VENTAS_ROLES);
  if (!auth.ok) return auth.error;

  const cleanId = String(idAlumno ?? '').trim().slice(0, 64);
  const result = (await fetchAppsScript({
    action: 'regenerar_examen',
    email: auth.employee.email,
    id_alumno: cleanId,
  })) as ScriptResult;

  if (result.status === 'success') {
    revalidatePath(`/ventas/leads/${cleanId}`);
  }

  return result;
}

export async function reenviarDocumento(idAlumno: string, tipo: 'brochure' | 'booklet' | 'examen') {
  const auth = await authorizeAction(VENTAS_ROLES);
  if (!auth.ok) return auth.error;

  const cleanId = String(idAlumno ?? '').trim().slice(0, 64);
  const result = (await fetchAppsScript({
    action: 'reenviar_documento',
    email: auth.employee.email,
    id_alumno: cleanId,
    tipo_documento: tipo,
  })) as ScriptResult;

  if (result.status === 'success') {
    revalidatePath(`/ventas/leads/${cleanId}`);
  }

  return result;
}

export async function regenerarBrochureLead(idLead: string) {
  const auth = await authorizeAction(VENTAS_ROLES);
  if (!auth.ok) return auth.error;

  const cleanId = String(idLead ?? '').trim().slice(0, 64);
  const result = (await fetchAppsScript({
    action: 'regenerar_brochure_lead',
    email: auth.employee.email,
    id_lead: cleanId,
  })) as ScriptResult;

  if (result.status === 'success') revalidatePath(`/ventas/leads/${cleanId}`);
  return result;
}

export async function regenerarExamenLead(idLead: string) {
  const auth = await authorizeAction(VENTAS_ROLES);
  if (!auth.ok) return auth.error;

  const cleanId = String(idLead ?? '').trim().slice(0, 64);
  const result = (await fetchAppsScript({
    action: 'regenerar_examen_lead',
    email: auth.employee.email,
    id_lead: cleanId,
  })) as ScriptResult;

  if (result.status === 'success') revalidatePath(`/ventas/leads/${cleanId}`);
  return result;
}

export async function reenviarDocumentoLead(idLead: string, tipo: 'brochure' | 'examen') {
  const auth = await authorizeAction(VENTAS_ROLES);
  if (!auth.ok) return auth.error;

  const cleanId = String(idLead ?? '').trim().slice(0, 64);
  const result = (await fetchAppsScript({
    action: 'reenviar_documento_lead',
    email: auth.employee.email,
    id_lead: cleanId,
    tipo_documento: tipo,
  })) as ScriptResult;

  if (result.status === 'success') revalidatePath(`/ventas/leads/${cleanId}`);
  return result;
}

export async function actualizarProximaAccionLead(
  idLead: string,
  proximaAccion: string
): Promise<ScriptResult> {
  const auth = await authorizeAction(VENTAS_ROLES);
  if (!auth.ok) return auth.error;

  const cleanId = String(idLead ?? '').trim().slice(0, 64);
  const cleanAccion = String(proximaAccion ?? '').trim().slice(0, 200);
  if (!cleanId) {
    return { status: 'error', message: 'ID de lead inválido.' };
  }

  try {
    const res = await updateLeadNextActionInDb({
      idLead: cleanId,
      nextAction: cleanAccion,
      actorEmail: auth.employee.email,
      actorName: auth.employee.name,
      actorRole: auth.employee.role,
    });

    if (res.ok) {
      revalidatePath('/ventas/bandeja');
      revalidatePath(`/ventas/leads/${cleanId}`);
      return { status: 'success', message: res.message };
    }
    return { status: 'error', message: res.message };
  } catch (error) {
    console.error('Error actualizando próxima acción:', error);
    return { status: 'error', message: 'Error al guardar la próxima acción.' };
  }
}

export async function reasignarLeadsMasivo(
  idsLeads: string[],
  nuevoAsesor: string
): Promise<ScriptResult> {
  const auth = await authorizeAction(['Administrador', 'Gerente_Ventas']);
  if (!auth.ok) return auth.error;

  const cleanIds = Array.from(
    new Set((idsLeads ?? []).map((id) => String(id ?? '').trim().slice(0, 64)).filter(Boolean))
  );
  const cleanAsesor = String(nuevoAsesor ?? '').trim().slice(0, 120);

  if (cleanIds.length === 0 || !cleanAsesor) {
    return { status: 'error', message: 'Selecciona al menos un lead y un asesor.' };
  }

  try {
    const advisors = await getActiveAdvisorsFromDb();
    const matched = advisors.find((a) => a.nombre.trim() === cleanAsesor);

    let actualizados = 0;
    for (const idLead of cleanIds) {
      const res = await reassignLeadInDb({
        idLead,
        newAdvisorName: cleanAsesor,
        newAdvisorEmail: matched?.email,
        actorEmail: auth.employee.email,
        actorName: auth.employee.name,
        actorRole: auth.employee.role,
      });
      if (res.ok) actualizados++;
    }

    revalidatePath('/ventas/equipo');
    revalidatePath('/ventas/bandeja');

    return {
      status: 'success',
      message: `${actualizados} de ${cleanIds.length} leads reasignados a ${cleanAsesor}.`,
    };
  } catch (error) {
    console.error('Error en reasignación masiva:', error);
    return { status: 'error', message: 'Error al reasignar los leads.' };
  }
}
