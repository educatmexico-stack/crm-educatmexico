// src/types/firestore.ts
import type { Rol } from '@/types/crm';

export interface UserDoc {
  email: string;
  name: string;
  username: string;
  role: Rol;
  active: boolean;
  isAssignableAdvisor: boolean;
  activeLeadsCount: number;
  updatedAt: string;
}

export interface LeadExamResult {
  language: string;
  globalLevel: string;
  weightedScore: number;
  uoe: number;
  reading: number;
  listening: number;
  writing: number;
  viaAdvisor: boolean;
}

export interface LeadEnrollmentAgreement {
  plan: string;
  modality: string;
  classDays: string;
  schedule: string;
  module: string;
  group: string;
  finalPrice: number | string;
  renewalPrice: number | string;
  startDate: string;
  endDate: string;
  enrollToken?: string;
  enrollTokenExpiresAt?: string;
  enrollLink?: string;
}

export interface LeadDoc {
  id: string; // ID_Lead como string (ej. "1045")
  folio: number;
  source: string;
  createdAt: string; // ISO string
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  course: string;
  level: string;
  message: string;
  status: string;
  assignedAdvisorName: string;
  assignedAdvisorEmail?: string;
  lastContactAt: string;
  nextAction: string;
  notesPreview: string; // Resumen / compatibilidad con notas legacy
  studentId?: string;
  examResult?: LeadExamResult;
  agreement?: LeadEnrollmentAgreement;
  updatedAt: string;
}

export interface LeadNoteDoc {
  id: string;
  text: string;
  authorEmail: string;
  authorName: string;
  createdAt: string;
}

export interface StudentAddress {
  street?: string;
  neighborhood?: string;
  municipality?: string;
  state?: string;
  country?: string;
}

export interface StudentDoc {
  id: string; // ID_Alumno (ej. "EM-1045")
  leadId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  birthDate?: string;
  age?: number | string;
  gender?: string;
  occupation?: string;
  address?: StudentAddress;
  course: string;
  level: string;
  module: string;
  currentModule: string;
  plan: string;
  modality: string;
  classDays: string;
  schedule: string;
  groupId: string;
  startDate: string;
  moduleEndDate: string;
  enrolledAt: string;
  status: string; // Activo | En Pausa | Inactivo | Graduado
  nextAction: string;
  consecutiveAbsences: number;
  notes: string;
  advisorName: string;
  finalPrice: number;
  renewalPrice: number;
  surveyToken?: string;
  updatedAt: string;
}

export interface GroupDoc {
  id: string; // Grupo_ID
  language: string;
  module: string;
  teacherName: string;
  teacherEmail?: string;
  classDays: string;
  schedule: string;
  modality?: string;
  active: boolean;
  updatedAt: string;
}

export interface AttendanceDoc {
  id: string;
  groupId: string;
  studentId: string;
  firstName: string;
  lastName: string;
  classDate: string; // YYYY-MM-DD
  attended: boolean;
  recordedBy: string;
  notes: string;
  createdAt: string;
}

export interface PaymentDoc {
  id: string; // PAY-...
  studentId: string;
  studentName: string;
  concept: string;
  amount: number;
  method: string;
  reference: string;
  recordedBy: string;
  paidAt: string;
}

export interface SurveyDoc {
  id: string;
  date: string;
  role: string;
  studentId: string;
  name: string;
  modality: string;
  nps: number | null; // H1
  satisfaction: number | null; // A1
  comment: string; // I1
  rawAnswers: Record<string, unknown>;
}

export interface ActivityLogDoc {
  id: string;
  createdAt: string;
  userEmail: string;
  userName: string;
  userRole: string;
  area: string;
  description: string;
  entityId?: string;
}

export interface CoursePlan {
  nombre: string;
  duracion: string;
  precioRegular: number | string;
  precioOferta: number | string;
}

export interface CourseCatalogDoc {
  courses: Record<string, { name: string; plans: CoursePlan[] }>;
  updatedAt: string;
}

export interface SettingsCatalogDoc {
  inactivityThresholdDays: number;
  raw: Record<string, string | number | boolean>;
  updatedAt: string;
}

export interface SummaryStatsDoc {
  totalLeads: number;
  leadsByStatus: Record<string, number>;
  activeStudents: number;
  activeEmployees: number;
  npsSum: number;
  npsCount: number;
  updatedAt: string;
}
