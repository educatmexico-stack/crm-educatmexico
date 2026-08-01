export const ROLE_PERMISSIONS = {
  Administrador: ["*"],
  Gerente_Ventas: ["ver_todos_leads", "ver_metricas_ventas", "reasignar_leads"],
  Asesor: ["ver_leads_propios", "editar_leads_propios"],
  Coordinador_Academico: ["ver_todos_profesores", "ver_asistencias", "evaluar_profesores"],
  Profesor: ["ver_grupos_propios", "registrar_asistencia"],
} as const;

export function hasPermission(role: string, permission: string) {
  const permisos = ROLE_PERMISSIONS[role as keyof typeof ROLE_PERMISSIONS] as
    | readonly string[]
    | undefined;
  return permisos?.includes("*") || permisos?.includes(permission);
}