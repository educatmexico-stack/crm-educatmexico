// src/lib/appsScript.ts
import 'server-only';
import type { EmployeeProfile } from '@/types/crm';

let warnedMissingSecret = false;

export function neutralizeSheetFormula(val: string, maxLen = 1000): string {
  const cleaned = String(val ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim()
    .slice(0, maxLen);
  if (/^\+\d{7,15}$/.test(cleaned)) {
    return cleaned;
  }
  return /^(?!')[\s]*[=+\-@\t\r]/.test(cleaned) ? `'${cleaned}` : cleaned;
}

async function postAppsScript<T = unknown>(
  payload: Record<string, unknown>,
  timeoutMs = 15000
): Promise<T | null> {
  const url = process.env.APPS_SCRIPT_URL;
  if (!url) {
    throw new Error('APPS_SCRIPT_URL no configurada');
  }

  const secret = process.env.APPS_SCRIPT_SECRET;
  if (!secret && !warnedMissingSecret) {
    warnedMissingSecret = true;
    console.warn('[appsScript] APPS_SCRIPT_SECRET no configurada; enviando petición sin secreto.');
  }

  const bodyPayload: Record<string, unknown> = { ...payload };
  delete bodyPayload.api_secret;
  if (secret) {
    bodyPayload.api_secret = secret;
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(bodyPayload),
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch (error) {
    console.error('Error conectando con Apps Script:', error instanceof Error ? error.message : 'UNKNOWN');
    return null;
  }
}

export async function getEmployeeProfile(email: string): Promise<EmployeeProfile | null> {
  return postAppsScript<EmployeeProfile>({
    action: 'get_employee_profile',
    email,
  });
}

export async function getLeadsByAgent(email: string) {
  return postAppsScript({
    action: 'get_leads_by_agent',
    email,
  });
}

export async function getLeadById(email: string, idLead: string) {
  return postAppsScript({
    action: 'get_lead_by_id',
    email,
    id_lead: idLead,
  });
}

export async function getAllLeads(email: string) {
  return postAppsScript({
    action: 'get_leads_all',
    email,
  });
}

export async function getAllAsesores(email: string) {
  return postAppsScript({
    action: 'get_all_asesores',
    email,
  });
}

export async function getGruposPorProfesor(email: string) {
  return postAppsScript({
    action: 'get_grupos_by_profesor',
    email,
  });
}

export async function getTodosProfesores(email: string) {
  return postAppsScript({
    action: 'get_todos_profesores',
    email,
  });
}

export async function registrarAsistencia(email: string, grupoId: string, registros: unknown[]) {
  return postAppsScript({
    action: 'registrar_asistencia',
    email,
    grupo_id: grupoId,
    registros: JSON.stringify(registros),
  });
}

export async function getHistorialAsistencia(email: string, grupoId: string) {
  return postAppsScript({
    action: 'historial_asistencia',
    email,
    grupo_id: grupoId,
  });
}

export async function getInscritos(email: string, esAdmin: boolean) {
  return postAppsScript({
    action: esAdmin ? 'get_inscritos_todos' : 'get_inscritos_asesor',
    email,
  });
}

export async function getPlanesPorCurso(curso: string) {
  return postAppsScript({
    action: 'planes_por_curso',
    curso,
  });
}

export async function getLogsActividad(email: string) {
  return postAppsScript({
    action: 'obtener_logs',
    email,
  });
}

export async function getEncuestas(email: string) {
  return postAppsScript({
    action: 'obtener_encuestas',
    email,
  });
}

export async function getHistorialPagos(email: string, idAlumno?: string) {
  return postAppsScript({
    action: 'obtener_pagos',
    email,
    ...(idAlumno ? { id_alumno: idAlumno } : {}),
  });
}

export async function getDirectorioAlumnos(email: string) {
  return postAppsScript({
    action: 'obtener_directorio_alumnos',
    email,
  });
}

export async function fetchAppsScript(payload: Record<string, unknown>) {
  const result = await postAppsScript(payload);
  return result ?? { status: 'error', message: 'No se pudo conectar con el servidor.' };
}
