// src/app/(dashboard)/academico/page.tsx
import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { getEmployeeProfile, getGruposPorProfesor } from '@/lib/appsScript';
import { hasPermission } from '@/lib/roles';

export default async function AcademicoPage() {
  const user = await currentUser();
  // 1. Obtener el rol de los metadatos de Clerk
  const role = (user?.publicMetadata?.role as string) || '';

  // 2. Verificar permiso (usando un permiso específico de académico o profesor)
  if (!hasPermission(role, "ver_grupos_propios") && !hasPermission(role, "ver_todos_profesores")) {
    redirect('/no-autorizado');
  }
  const email = user?.emailAddresses[0]?.emailAddress ?? '';
  const profile = await getEmployeeProfile(email);
  const response = await getGruposPorProfesor(email);
  const grupos = response?.data ?? [];

  return (
    /* NUEVO: Contenedor maestro oscuro para forzar el SaaS Look y evitar el fondo blanco */
    <div className="animate-in fade-in duration-500 bg-[#0B1220] min-h-[calc(100vh-8rem)] rounded-[2rem] p-6 sm:p-10 lg:p-12 border border-white/10 shadow-2xl relative overflow-hidden text-slate-200">
      
      {/* NUEVO: Acento de luz superior (Estilo Vercel/Linear) */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-[500px] bg-[radial-gradient(ellipse_at_top,rgba(245,179,47,0.08),transparent_70%)] pointer-events-none z-0"></div>

      <div className="relative z-10">
        {/* Header Premium */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 bg-[#F5B32F]/10 border border-[#F5B32F]/20 px-3 py-1 rounded-full mb-4">
              <i className="fa-solid fa-book-open text-[#F5B32F] text-xs"></i>
              <span className="text-xs font-semibold text-[#F5B32F] tracking-wide uppercase">Panel Académico</span>
            </div>
            <h1 className="text-5xl font-bold text-white mb-3 tracking-tight">
              Hola, Teacher {profile?.name?.split(' ')[0] || profile?.name} 👋
            </h1>
            <p className="text-base text-slate-400">
              Aquí tienes el resumen de tus clases, horarios y alumnos activos.
            </p>
          </div>
        </div>

        {/* Grid de Métricas Principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {/* Métrica 1: Grupos Activos */}
          <div className="bg-[#162032] border border-white/10 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_15px_30px_-10px_rgba(0,0,0,0.4)] flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/20 transition-colors duration-500"></div>
            <div className="flex items-center gap-4 mb-4 relative z-10">
              <div className="w-12 h-12 rounded-xl bg-[#0B1220] border border-white/5 flex items-center justify-center shadow-inner">
                <i className="fa-solid fa-chalkboard-user text-blue-400 text-[20px]"></i>
              </div>
              <h3 className="text-base font-semibold text-slate-300">Grupos Activos</h3>
            </div>
            <p className="text-4xl font-bold text-white tracking-tight relative z-10">{grupos.length}</p>
          </div>

          {/* Métrica 2: Alumnos Totales */}
          <div className="bg-[#162032] border border-white/10 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_15px_30px_-10px_rgba(0,0,0,0.4)] flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#F5B32F]/10 rounded-full blur-2xl group-hover:bg-[#F5B32F]/20 transition-colors duration-500"></div>
            <div className="flex items-center gap-4 mb-4 relative z-10">
              <div className="w-12 h-12 rounded-xl bg-[#0B1220] border border-white/5 flex items-center justify-center shadow-inner">
                <i className="fa-solid fa-users text-[#F5B32F] text-[20px]"></i>
              </div>
              <h3 className="text-base font-semibold text-slate-300">Alumnos Totales</h3>
            </div>
            <p className="text-4xl font-bold text-white tracking-tight relative z-10">
              {grupos.reduce((acc: number, g: any) => acc + (g.alumnos?.length ?? 0), 0)}
            </p>
          </div>
        </div>

        {/* Título de Sección */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-white tracking-tight">Tus Clases Programadas</h2>
        </div>

        {/* Grid de Grupos */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {grupos.map((g: any) => (
            <div key={g.Grupo_ID} className="bg-[#162032] border border-white/10 rounded-2xl p-7 flex flex-col justify-between transition-all duration-300 hover:shadow-[0_15px_30px_-10px_rgba(0,0,0,0.3)] hover:-translate-y-1">
              
              {/* Cabecera de la Tarjeta del Grupo */}
              <div>
                <div className="flex justify-between items-start mb-5">
                  <div>
                    <span className="inline-block px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-xs font-bold text-[#F5B32F] mb-3 tracking-wider uppercase">
                      Módulo {g.Modulo}
                    </span>
                    <h3 className="text-2xl font-bold text-white tracking-tight">{g.Idioma}</h3>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#0B1220] border border-white/5 flex items-center justify-center">
                    <i className="fa-solid fa-graduation-cap text-slate-400 text-[14px]"></i>
                  </div>
                </div>

                {/* Información de Horario */}
                <div className="flex flex-wrap gap-4 mb-6">
                  <div className="flex items-center gap-2 text-sm text-slate-300 bg-[#0B1220]/50 px-3 py-1.5 rounded-lg border border-white/5">
                    <i className="fa-solid fa-calendar-day text-slate-500"></i> 
                    <span>{g.Dias_Clase}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-300 bg-[#0B1220]/50 px-3 py-1.5 rounded-lg border border-white/5">
                    <i className="fa-regular fa-clock text-slate-500"></i> 
                    <span>{g.Horario}</span>
                  </div>
                </div>

                {/* Lista de Alumnos */}
                <div className="bg-[#0B1220]/40 border border-white/5 rounded-xl p-5 mb-6">
                  <p className="text-xs font-semibold text-slate-400 mb-4 uppercase tracking-wider flex items-center justify-between">
                    <span>Alumnos Inscritos</span>
                    <span className="bg-white/10 text-white px-2 py-0.5 rounded-full">{g.alumnos?.length ?? 0}</span>
                  </p>
                  
                  <ul className="space-y-3 max-h-40 overflow-y-auto pr-2" style={{ scrollbarWidth: 'thin', scrollbarColor: '#334155 transparent' }}>
                    {g.alumnos.length > 0 ? (
                      g.alumnos.map((a: any) => (
                        <li key={a.ID_Alumno} className="flex items-center gap-3 text-sm text-slate-300 group">
                          <div className="w-7 h-7 rounded-full bg-[#162032] border border-white/5 flex items-center justify-center flex-shrink-0 group-hover:border-[#F5B32F]/50 transition-colors">
                            <i className="fa-solid fa-user text-[10px] text-slate-500 group-hover:text-[#F5B32F] transition-colors"></i>
                          </div>
                          <span className="font-medium group-hover:text-white transition-colors">{a.Nombre} {a.Apellidos}</span>
                        </li>
                      ))
                    ) : (
                      <li className="text-sm text-slate-500 italic text-center py-2">Sin alumnos asignados aún</li>
                    )}
                  </ul>
                </div>
              </div>

              {/* Botón de Acción Principal */}
              <a 
                href={`/academico/asistencia/${g.Grupo_ID}`} 
                className="inline-flex items-center justify-center gap-3 w-full bg-white/5 border border-white/10 hover:bg-[#F5B32F] hover:text-[#0B1220] hover:border-[#F5B32F] text-white font-semibold px-6 py-3.5 rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#F5B32F] group"
              >
                <i className="fa-solid fa-clipboard-user text-[16px] group-hover:scale-110 transition-transform"></i> 
                Pasar lista de asistencia
              </a>
              
            </div>
          ))}
        </div>

        {/* Estado Vacío */}
        {grupos.length === 0 && (
          <div className="bg-[#162032] border border-white/10 rounded-2xl p-12 text-center flex flex-col items-center justify-center mt-6">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <i className="fa-solid fa-inbox text-slate-400 text-2xl"></i>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">No tienes grupos asignados</h3>
            <p className="text-slate-400 max-w-md">
              Actualmente no hay grupos activos vinculados a tu perfil. Contacta a coordinación si crees que esto es un error.
            </p>
          </div>
        )}

      </div>
    </div>
  );
}