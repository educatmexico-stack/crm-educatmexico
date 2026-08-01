// src/lib/appsScript.ts
import { EmployeeProfile } from '@/types/crm';

const SCRIPT_URL = process.env.APPS_SCRIPT_URL;

export async function getEmployeeProfile(email: string): Promise<EmployeeProfile | null> {
  if (!SCRIPT_URL) throw new Error('APPS_SCRIPT_URL no configurada');

  try {
    const response = await fetch(
      `${SCRIPT_URL}?action=get_employee_profile&email=${encodeURIComponent(email)}`,
      { method: 'GET', cache: 'no-store' }
    );
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error('Error conectando con Apps Script:', error);
    return null;
  }
}

export async function getLeadsByAgent(email: string) {
  if (!SCRIPT_URL) throw new Error('APPS_SCRIPT_URL no configurada');

  try {
    const response = await fetch(
      `${SCRIPT_URL}?action=get_leads_by_agent&email=${encodeURIComponent(email)}`,
      { method: 'GET', cache: 'no-store' }
    );
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error('Error obteniendo leads:', error);
    return null;
  }
}

export async function getLeadById(email: string, idLead: string) {
  if (!SCRIPT_URL) throw new Error('APPS_SCRIPT_URL no configurada');

  try {
    const response = await fetch(
      `${SCRIPT_URL}?action=get_lead_by_id&email=${encodeURIComponent(email)}&id_lead=${encodeURIComponent(idLead)}`,
      { method: 'GET', cache: 'no-store' }
    );
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error('Error obteniendo lead:', error);
    return null;
  }
}
// Agregar en src/lib/appsScript.ts
export async function getAllLeads(email: string) {
  if (!SCRIPT_URL) throw new Error('APPS_SCRIPT_URL no configurada');

  try {
    const response = await fetch(
      `${SCRIPT_URL}?action=get_leads_all&email=${encodeURIComponent(email)}`,
      { method: 'GET', cache: 'no-store' }
    );
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error('Error obteniendo todos los leads:', error);
    return null;
  }
}

export async function getAllAsesores(email: string) {
  if (!SCRIPT_URL) throw new Error('APPS_SCRIPT_URL no configurada');

  try {
    const response = await fetch(
      `${SCRIPT_URL}?action=get_all_asesores&email=${encodeURIComponent(email)}`,
      { method: 'GET', cache: 'no-store' }
    );
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error('Error obteniendo asesores:', error);
    return null;
  }
}

// Agregar en src/lib/appsScript.ts
export async function getGruposPorProfesor(email: string) {
  if (!SCRIPT_URL) throw new Error('APPS_SCRIPT_URL no configurada');
  try {
    const response = await fetch(
      `${SCRIPT_URL}?action=get_grupos_by_profesor&email=${encodeURIComponent(email)}`,
      { method: 'GET', cache: 'no-store' }
    );
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error('Error obteniendo grupos del profesor:', error);
    return null;
  }
}

export async function getTodosProfesores(email: string) {
  if (!SCRIPT_URL) throw new Error('APPS_SCRIPT_URL no configurada');
  try {
    const response = await fetch(
      `${SCRIPT_URL}?action=get_todos_profesores&email=${encodeURIComponent(email)}`,
      { method: 'GET', cache: 'no-store' }
    );
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error('Error obteniendo profesores:', error);
    return null;
  }
}

export async function registrarAsistencia(email: string, grupoId: string, registros: unknown[]) {
  if (!SCRIPT_URL) throw new Error('APPS_SCRIPT_URL no configurada');
  try {
    const params = new URLSearchParams({
      action: 'registrar_asistencia',
      email,
      grupo_id: grupoId,
      registros: JSON.stringify(registros),
    });
    const response = await fetch(SCRIPT_URL, { method: 'POST', body: params });
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error('Error registrando asistencia:', error);
    return null;
  }
}

export async function getHistorialAsistencia(email: string, grupoId: string) {
  if (!SCRIPT_URL) throw new Error('APPS_SCRIPT_URL no configurada');
  try {
    const response = await fetch(
      `${SCRIPT_URL}?action=historial_asistencia&email=${encodeURIComponent(email)}&grupo_id=${encodeURIComponent(grupoId)}`,
      { method: 'GET', cache: 'no-store' }
    );
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error('Error obteniendo historial de asistencia:', error);
    return null;
  }
  
}
// Agregar en src/lib/appsScript.ts
export async function getInscritos(email: string, esAdmin: boolean) {
  if (!SCRIPT_URL) throw new Error('APPS_SCRIPT_URL no configurada');

  const action = esAdmin ? 'get_inscritos_todos' : 'get_inscritos_asesor';

  try {
    const response = await fetch(
      `${SCRIPT_URL}?action=${action}&email=${encodeURIComponent(email)}`,
      { method: 'GET', cache: 'no-store' }
    );
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error('Error obteniendo inscritos:', error);
    return null;
  }
}
export async function getPlanesPorCurso(curso: string) {
  if (!SCRIPT_URL) throw new Error('APPS_SCRIPT_URL no configurada');
  try {
    const response = await fetch(
      `${SCRIPT_URL}?action=planes_por_curso&curso=${encodeURIComponent(curso)}`,
      { method: 'GET', cache: 'no-store' }
    );
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error('Error obteniendo planes del curso:', error);
    return null;
  }
}
// Agregar al final de src/lib/appsScript.ts
export async function getLogsActividad(email: string) {
  if (!SCRIPT_URL) throw new Error('APPS_SCRIPT_URL no configurada');

  try {
    const response = await fetch(
      `${SCRIPT_URL}?action=obtener_logs&email=${encodeURIComponent(email)}`,
      { method: 'GET', cache: 'no-store' }
    );
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error('Error obteniendo logs de actividad:', error);
    return null;
  }
}
