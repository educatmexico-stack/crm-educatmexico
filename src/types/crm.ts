export type Rol = 'Administrador' | 'Gerente_Ventas' | 'Asesor' | 'Coordinador_Academico' | 'Profesor';

export interface EmployeeProfile {
  status: 'success' | 'error';
  role?: Rol | 'No Registrado';
  name?: string;
  username?: string;
  email?: string;
  message?: string;
}

export interface CrmLeadNote {
  id: string;
  text: string;
  authorEmail: string;
  authorName: string;
  createdAt: string;
}

export interface CrmLead {
  ID_Lead: string;
  Fuente: string;
  Fecha: string;
  Nombre: string;
  Apellido: string;
  Correo: string;
  Teléfono: string;
  Telefono: string;
  Curso: string;
  Nivel: string;
  Mensaje: string;
  Status: string;
  Asesor_Asignado: string;
  Último_Contacto: string;
  Próxima_Acción: string;
  Notas: string;
  ID_Alumno: string;
  Plan: string;
  Modalidad: string;
  Dias_Clase: string;
  Horario: string;
  Modulo: string;
  Grupo: string;
  Precio_Final: string | number;
  Precio_Renovacion: string | number;
  Fecha_Inicio: string;
  Fecha_Termino: string;
  Link_Inscripcion: string;
  notesList?: CrmLeadNote[];
}

export interface CrmStudent {
  ID_Alumno: string;
  IDAlumno?: string;
  ID_Lead: string;
  Nombre: string;
  Apellido: string;
  Apellidos: string;
  Correo: string;
  Telefono: string;
  Nivel: string;
  Genero: string;
  Ocupacion: string;
  Modulo: string;
  Modulo_Actual: string;
  Edad: number | string;
  Curso: string;
  Idioma: string;
  Interes?: string;
  Programa?: string;
  Plan: string;
  Modalidad: string;
  Dias_Clase: string;
  Horario: string;
  Fin_De_Modulo: string;
  Fecha_Inscripcion: string;
  FechaInscripcion?: string;
  Fecha_Inicio: string;
  Status_Alumno: string;
  StatusAlumno?: string;
  Proxima_Accion: string;
  Asistencias_Consecutivas_Faltas: number;
  Notas: string;
  Grupo_ID: string;
  Asesor_Asignado: string;
  Precio_Final: number;
  Precio_Renovacion: number;
}

export interface CrmPayment {
  ID_Pago: string;
  Fecha_Pago: string;
  ID_Alumno: string;
  Nombre_Alumno: string;
  Concepto: string;
  Monto: number;
  Metodo_Pago: string;
  Referencia: string;
  Registrado_Por: string;
}

export interface CrmSurvey {
  Fecha: string;
  Rol: string;
  ID_Alumno: string;
  Nombre: string;
  Modalidad: string;
  H1: number | string;
  A1: number | string;
  I1: string;
  [key: string]: unknown;
}

export interface CrmLog {
  Fecha_Hora: string;
  Email_Usuario: string;
  Nombre_Usuario: string;
  Rol_Usuario: string;
  Area: string;
  Modulo: string;
  Descripcion: string;
}

export interface CrmGroup {
  Grupo_ID: string;
  Idioma: string;
  Modulo: string;
  Profesor_Asignado: string;
  Dias_Clase: string;
  Horario: string;
  Modalidad: string;
  alumnos: CrmStudent[];
}
