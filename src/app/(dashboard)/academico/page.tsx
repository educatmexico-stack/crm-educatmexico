// src/app/(dashboard)/academico/page.tsx
import { requirePageRole } from '@/lib/authz';
import { getGruposPorProfesorCrm } from '@/lib/crmData';
import Link from 'next/link';
import { BotonAtrasDinamico } from '@/components/BotonAtrasDinamico';
import type { CrmGroup, CrmStudent } from '@/types/crm';

export default async function AcademicoPage() {
  const employee = await requirePageRole(['Administrador', 'Coordinador_Academico', 'Profesor']);
  const profile = { name: employee.name };
  const response = await getGruposPorProfesorCrm(employee.name);
  const grupos: CrmGroup[] = response?.data ?? [];
  const totalAlumnos = grupos.reduce((acc: number, g: CrmGroup) => acc + (g.alumnos?.length ?? 0), 0);

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] p-6 md:p-10 font-sans text-slate-800 w-full rounded-tl-3xl">
      <BotonAtrasDinamico
        labelAtras="Regresar al Portal"
        rutaAtras="/"
        labelMenu="Menú Principal"
        rutaMenu="/"
      />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 mt-4">
        <div>
          <div className="inline-flex items-center gap-2 bg-brand-yellow/15 border border-brand-yellow/30 px-3 py-1 rounded-full mb-3">
            <i className="fa-solid fa-book-open text-amber-600 text-xs"></i>
            <span className="text-xs font-bold text-amber-700 tracking-wide uppercase">Panel Académico</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2 tracking-tight">
            Hola, Teacher {profile?.name?.split(' ')[0] || profile?.name} 👋
          </h1>
          <p className="text-base text-slate-500 font-medium">
            Aquí tienes el resumen de tus clases, horarios y alumnos activos.
          </p>
        </div>
      </div>

      {/* Grid de Métricas Principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        {/* Métrica 1: Grupos Activos */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:border-brand-yellow hover:shadow-md transition-all flex flex-col justify-between">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
              <i className="fa-solid fa-chalkboard-user text-blue-600 text-xl"></i>
            </div>
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Grupos Activos</h3>
          </div>
          <p className="text-4xl font-black text-slate-900 tracking-tight">{grupos.length}</p>
        </div>

        {/* Métrica 2: Alumnos Totales */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:border-brand-yellow hover:shadow-md transition-all flex flex-col justify-between">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center">
              <i className="fa-solid fa-users text-amber-600 text-xl"></i>
            </div>
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Alumnos Totales</h3>
          </div>
          <p className="text-4xl font-black text-slate-900 tracking-tight">{totalAlumnos}</p>
        </div>
      </div>

      {/* Título de Sección */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Tus Clases Programadas</h2>
      </div>

      {/* Grid de Grupos */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {grupos.map((g: CrmGroup) => (
          <div
            key={g.Grupo_ID}
            className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between shadow-sm hover:shadow-md hover:border-slate-300 transition-all"
          >
            <div>
              {/* Cabecera de la Tarjeta del Grupo */}
              <div className="flex justify-between items-start mb-5">
                <div>
                  <span className="inline-block px-3 py-1 bg-amber-50 border border-amber-200 rounded-lg text-xs font-bold text-amber-700 mb-2 tracking-wider uppercase">
                    Módulo {g.Modulo}
                  </span>
                  <h3 className="text-2xl font-bold text-slate-900 tracking-tight">{g.Idioma}</h3>
                </div>
                <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center">
                  <i className="fa-solid fa-graduation-cap text-slate-500 text-sm"></i>
                </div>
              </div>

              {/* Información de Horario */}
              <div className="flex flex-wrap gap-3 mb-6">
                <div className="flex items-center gap-2 text-sm text-slate-700 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 font-medium">
                  <i className="fa-solid fa-calendar-day text-slate-400"></i>
                  <span>{g.Dias_Clase}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-700 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 font-medium">
                  <i className="fa-regular fa-clock text-slate-400"></i>
                  <span>{g.Horario}</span>
                </div>
              </div>

              {/* Lista de Alumnos */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-6">
                <p className="text-xs font-bold text-slate-500 mb-3 uppercase tracking-wider flex items-center justify-between">
                  <span>Alumnos Inscritos</span>
                  <span className="bg-white border border-slate-200 text-slate-700 px-2 py-0.5 rounded-full">
                    {g.alumnos?.length ?? 0}
                  </span>
                </p>

                <ul className="space-y-2.5 max-h-40 overflow-y-auto pr-2">
                  {g.alumnos.length > 0 ? (
                    g.alumnos.map((a: CrmStudent) => (
                      <li key={a.ID_Alumno} className="flex items-center gap-3 text-sm text-slate-700 group">
                        <div className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center flex-shrink-0 group-hover:border-brand-yellow transition-colors">
                          <i className="fa-solid fa-user text-[10px] text-slate-400 group-hover:text-amber-600 transition-colors"></i>
                        </div>
                        <span className="font-medium group-hover:text-slate-900 transition-colors">
                          {a.Nombre} {a.Apellidos}
                        </span>
                      </li>
                    ))
                  ) : (
                    <li className="text-sm text-slate-400 italic text-center py-2">Sin alumnos asignados aún</li>
                  )}
                </ul>
              </div>
            </div>

            {/* Botón de Acción Principal */}
            <Link
              href={`/academico/asistencia/${g.Grupo_ID}`}
              className="inline-flex items-center justify-center gap-3 w-full bg-brand-dark text-white hover:bg-brand-yellow hover:text-brand-dark font-bold px-6 py-3.5 rounded-xl transition-all shadow-sm group"
            >
              <i className="fa-solid fa-clipboard-user text-base group-hover:scale-110 transition-transform"></i>
              Pasar lista de asistencia
            </Link>
          </div>
        ))}
      </div>

      {/* Estado Vacío */}
      {grupos.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center flex flex-col items-center justify-center mt-6 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
            <i className="fa-solid fa-inbox text-slate-400 text-2xl"></i>
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">No tienes grupos asignados</h3>
          <p className="text-slate-500 max-w-md text-sm">
            Actualmente no hay grupos activos vinculados a tu perfil. Contacta a coordinación si crees que esto es un error.
          </p>
        </div>
      )}
    </div>
  );
}
