export type Rol = 'Administrador' | 'Gerente_Ventas' | 'Asesor' | 'Coordinador_Academico' | 'Profesor';

export interface EmployeeProfile {
  status: 'success' | 'error';
  role?: Rol | 'No Registrado';
  name?: string;
  username?: string;
  email?: string;
  message?: string;
}