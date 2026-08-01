// src/app/(dashboard)/ventas/actions.ts
'use server';

import { currentUser } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';

const SCRIPT_URL = process.env.APPS_SCRIPT_URL;

// actions.ts
// src/app/(dashboard)/ventas/actions.ts
// actions.ts
export type ScriptResult = {
  status: 'success' | 'error';
  message?: string;
  pdfUrl?: string;
  fileId?: string;
  [key: string]: unknown;
};

// Tipo específico para esta acción, que sí conoce "link"
export type LinkInscripcionResult = ScriptResult & { link?: string };

/**
 * Helper centralizado para llamar a Apps Script.
 * Atrapa errores de red, timeout, JSON malformado o HTML de error de Google,
 * y siempre devuelve un objeto { status, message } consumible por el frontend.
 */
async function postToScript(payload: Record<string, unknown>): Promise<ScriptResult> {
  if (!SCRIPT_URL) {
    return { status: 'error', message: 'El servidor no está configurado correctamente. Contacta a Administración.' };
  }

  try {
    const response = await fetch(SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    let result: ScriptResult;
    try {
      result = await response.json();
    } catch {
      return { status: 'error', message: 'Hubo un problema al procesar la solicitud. Contacta a Administración.' };
    }

    if (!result || typeof result.status === 'undefined') {
      return { status: 'error', message: 'Respuesta inesperada del servidor. Contacta a Administración.' };
    }

    return result;
  } catch {
    return { status: 'error', message: 'No se pudo conectar con el servidor. Verifica tu conexión e intenta de nuevo.' };
  }
}

async function getEmailUsuario() {
  const user = await currentUser();
  return user?.emailAddresses[0]?.emailAddress ?? '';
}

export async function actualizarStatusLead(idLead: string, nuevoStatus: string) {
  const email = await getEmailUsuario();

  const result = await postToScript({
    action: 'update_lead_status',
    email,
    id_lead: idLead,
    nuevo_status: nuevoStatus,
  });

  if (result.status === 'success') {
    revalidatePath('/ventas/bandeja');
    revalidatePath('/ventas');
  }

  return result;
}

export async function agregarNotaLead(idLead: string, nota: string) {
  const email = await getEmailUsuario();

  const result = await postToScript({
    action: 'update_lead_notes',
    email,
    id_lead: idLead,
    nota,
  });

  if (result.status === 'success') {
    revalidatePath(`/ventas/leads/${idLead}`);
  }

  return result;
}

export async function reasignarLead(idLead: string, nuevoAsesor: string) {
  const email = await getEmailUsuario();

  const result = await postToScript({
    action: 'reassign_lead',
    email,
    id_lead: idLead,
    nuevo_asesor: nuevoAsesor,
  });

  if (result.status === 'success') {
    revalidatePath('/ventas/equipo');
  }

  return result;
}

export type DatosInscripcion = {
  diaClase: string;
  horario: string;
  plan: string;
  modulo: string;
  grupo?: string;
  precioFinal?: string;
  fechaInicio?: string;
  fechaTermino?: string;
};

export async function generarLinkInscripcion(idLead: string, datos?: DatosInscripcion): Promise<LinkInscripcionResult> {
  const email = await getEmailUsuario();

  const result = await postToScript({
    action: 'generar_link_inscripcion',
    email,
    id_lead: idLead,
    datos_inscripcion: datos,
  });

  if (result.status === 'success') {
    revalidatePath(`/ventas/leads/${idLead}`);
  }

  return result as LinkInscripcionResult;
}

export async function enviarLinkPorCorreo(idLead: string) {
  const email = await getEmailUsuario();

  return postToScript({
    action: 'enviar_link_email',
    email,
    id_lead: idLead,
  });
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
}) {
  const email = await getEmailUsuario();

  const result = await postToScript({
    action: 'crear_lead_manual',
    email,
    fuente: datos.fuente,
    nombre: datos.nombre,
    apellido: datos.apellido,
    correo: datos.correo,
    telefono: datos.telefono,
    nivel: datos.nivel,
    interes: datos.curso,
    tipo_envio: datos.tipoEnvio,
    mensaje: datos.notas || '',
  });

  if (result.status === 'success') {
    revalidatePath('/ventas/bandeja');
    revalidatePath('/ventas');
  }

  return result;
}

export async function regenerarBrochure(idAlumno: string) {
  const email = await getEmailUsuario();

  const result = await postToScript({
    action: 'regenerar_brochure',
    email,
    id_alumno: idAlumno,
  });

  if (result.status === 'success') {
    revalidatePath(`/ventas/leads/${idAlumno}`);
  }

  return result;
}

export async function regenerarBooklet(idAlumno: string) {
  const email = await getEmailUsuario();

  const result = await postToScript({
    action: 'regenerar_booklet',
    email,
    id_alumno: idAlumno,
  });

  if (result.status === 'success') {
    revalidatePath(`/ventas/leads/${idAlumno}`);
  }

  return result;
}

export async function regenerarExamen(idAlumno: string) {
  const email = await getEmailUsuario();

  const result = await postToScript({
    action: 'regenerar_examen',
    email,
    id_alumno: idAlumno,
  });

  if (result.status === 'success') {
    revalidatePath(`/ventas/leads/${idAlumno}`);
  }

  return result;
}

export async function reenviarDocumento(idAlumno: string, tipo: 'brochure' | 'booklet' | 'examen') {
  const email = await getEmailUsuario();

  const result = await postToScript({
    action: 'reenviar_documento',
    email,
    id_alumno: idAlumno,
    tipo_documento: tipo,
  });

  if (result.status === 'success') {
    revalidatePath(`/ventas/leads/${idAlumno}`);
  }

  return result;
}
export async function regenerarBrochureLead(idLead: string) {
  const email = await getEmailUsuario();
  const result = await postToScript({
    action: 'regenerar_brochure_lead',
    email,
    id_lead: idLead,
  });
  if (result.status === 'success') revalidatePath(`/ventas/leads/${idLead}`);
  return result;
}

export async function regenerarExamenLead(idLead: string) {
  const email = await getEmailUsuario();
  const result = await postToScript({
    action: 'regenerar_examen_lead',
    email,
    id_lead: idLead,
  });
  if (result.status === 'success') revalidatePath(`/ventas/leads/${idLead}`);
  return result;
}
export async function reenviarDocumentoLead(idLead: string, tipo: 'brochure' | 'examen') {
  const email = await getEmailUsuario();
  const result = await postToScript({
    action: 'reenviar_documento_lead',
    email,
    id_lead: idLead,
    tipo_documento: tipo,
  });
  if (result.status === 'success') revalidatePath(`/ventas/leads/${idLead}`);
  return result;
}