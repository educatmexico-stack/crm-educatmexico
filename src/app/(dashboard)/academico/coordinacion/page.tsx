// src/app/(dashboard)/academico/coordinacion/page.tsx
import { requirePageRole } from '@/lib/authz';
import { getAllGroupsWithStudentsFromDb } from '@/lib/db';
import { BotonAtrasDinamico } from '@/components/BotonAtrasDinamico';
import { CoordinacionClient } from './CoordinacionClient';

export default async function CoordinatorDashboard() {
  await requirePageRole(['Administrador', 'Coordinador_Academico']);

  const { groups, teachers } = await getAllGroupsWithStudentsFromDb();

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] p-6 md:p-10 font-sans text-slate-800 w-full rounded-tl-3xl">
      <BotonAtrasDinamico
        labelAtras="Regresar al Portal"
        rutaAtras="/"
        labelMenu="Menú Principal"
        rutaMenu="/"
      />

      <header className="mb-8 mt-4">
        <h1 className="text-3xl font-bold text-slate-900">Coordinación Académica</h1>
        <p className="text-slate-500 font-medium">
          Gestión de grupos, asignación de profesores y seguimiento de asistencia
        </p>
      </header>

      <CoordinacionClient
        groups={groups.map((g) => ({
          id: g.id,
          language: g.language,
          module: g.module,
          teacherName: g.teacherName,
          classDays: g.classDays,
          schedule: g.schedule,
          modality: g.modality,
          students: g.students.map((s) => ({
            id: s.id,
            firstName: s.firstName,
            lastName: s.lastName,
          })),
        }))}
        teachers={teachers}
      />
    </div>
  );
}
