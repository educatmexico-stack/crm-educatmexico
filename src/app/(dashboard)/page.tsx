// src/app/(dashboard)/page.tsx
import { requireAuthenticatedEmployee } from '@/lib/authz';
import { getLeadsByAgentCrm, getLogsActividadCrm } from '@/lib/crmData';
import Link from 'next/link';
import type { CrmLead, CrmLog } from '@/types/crm';

// Diccionarios de rutas y etiquetas según el rol
const RUTA_POR_ROL: Record<string, string> = {
  Administrador: '/admin',
  Gerente_Ventas: '/ventas/equipo',
  Asesor: '/ventas',
  Coordinador_Academico: '/academico/coordinacion',
  Profesor: '/academico',
};

const ROLE_LABELS: Record<string, string> = {
  Administrador: 'Administración',
  Gerente_Ventas: 'Gerencia de Ventas',
  Asesor: ' Ventas',
  Coordinador_Academico: 'Coordinación Académica',
  Profesor: 'Profesor',
};

// Helper para formato de fecha de los logs
function formatearTiempoLog(fechaStr: string) {
  if (!fechaStr) return 'Reciente';
  try {
    const partes = fechaStr.split(',');
    return partes.length > 1 ? partes[0] + ' ' + partes[1].substring(0, 6) : fechaStr;
  } catch {
    return fechaStr;
  }
}

// Helper para colores de logs
function obtenerEstiloLog(descripcion: string) {
  const desc = (descripcion || '').toLowerCase();
  if (desc.includes('inscribir') || desc.includes('inscrito') || desc.includes('completada')) {
    return { icon: 'fa-user-check', color: 'bg-emerald-50 text-emerald-600', badge: 'bg-emerald-50 text-emerald-700', label: 'Inscripción' };
  }
  if (desc.includes('nuevo') || desc.includes('creado')) {
    return { icon: 'fa-user-plus', color: 'bg-blue-50 text-blue-600', badge: 'bg-blue-50 text-blue-700', label: 'Nuevo' };
  }
  if (desc.includes('descartado') || desc.includes('error')) {
    return { icon: 'fa-xmark', color: 'bg-red-50 text-red-600', badge: 'bg-red-50 text-red-700', label: 'Alerta' };
  }
  return { icon: 'fa-file-lines', color: 'bg-amber-50 text-amber-600', badge: 'bg-amber-50 text-amber-700', label: 'Actualización' };
}

export default async function DashboardHome() {
  const { employee } = await requireAuthenticatedEmployee();
  if (!employee) return null;

  const email = employee.email;
  const profile = { name: employee.name, email: employee.email, role: employee.role };
  const rolCrudo = employee.role;
  const rutaModulo = RUTA_POR_ROL[rolCrudo] ?? '/no-autorizado';
  const nombreRol = ROLE_LABELS[rolCrudo] ?? 'Usuario';

  // Consultas en paralelo directo a Firestore
  const [leadsRes, logsRes] = await Promise.all([
    rolCrudo === 'Asesor' || rolCrudo === 'Gerente_Ventas'
      ? getLeadsByAgentCrm(employee.name)
      : Promise.resolve({ data: [] }),
    getLogsActividadCrm(email, employee.role, 3),
  ]);

  const leadsActivos = (leadsRes?.data || []).filter(
    (l: CrmLead) => l.Status !== 'Inscrito' && l.Status !== 'Descartado'
  ).length;
  const logs: CrmLog[] = (logsRes?.data || []).slice(0, 3);

  // Obtener fecha y hora formateada para el Estado del Sistema
  const dateOptions: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const rawDate = new Date().toLocaleDateString('es-MX', dateOptions);
  const capitalizedDate = rawDate.charAt(0).toUpperCase() + rawDate.slice(1);
  const horaActual = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="animate-in fade-in duration-500 max-w-7xl mx-auto px-4 py-8 font-sans">
      
      {/* Header Modo Claro */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900 mb-2 tracking-tight flex items-center gap-2">
            Buenos días, {profile?.name?.split(' ')[0] || 'Equipo'} 👋
          </h1>
          <p className="text-base text-slate-500">
            Bienvenido nuevamente al portal de EducaT.
          </p>
        </div>
        <div className="hidden md:block text-right">
          <div className="inline-flex items-center gap-2 bg-white border border-slate-200 shadow-sm px-4 py-2 rounded-xl">
            <i className="fa-regular fa-calendar text-slate-500 text-sm"></i>
            <p className="text-sm font-semibold text-slate-700">{capitalizedDate}</p>
          </div>
        </div>
      </div>

      {/* Grid Superior */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        
        {/* Tarjeta Principal (Hero Card Azul Suave) */}
        <div className="xl:col-span-2 bg-blue-50/60 border border-blue-100 rounded-2xl p-8 flex flex-col justify-between relative overflow-hidden shadow-sm">
          <div className="relative z-10 mb-6">
            <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-4">
              <i className="fa-solid fa-desktop text-xl"></i>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Continuar trabajando</h2>
            
            {/* Mensaje dinámico según el rol */}
            {rolCrudo === 'Asesor' || rolCrudo === 'Gerente_Ventas' ? (
               <p className="text-sm text-slate-600 max-w-md leading-relaxed">
                 Tienes <strong className="text-blue-700">{leadsActivos} prospectos</strong> activos en seguimiento. Accede a tu módulo para gestionar tus tareas y cierres del día.
               </p>
            ) : (
              <p className="text-sm text-slate-600 max-w-md leading-relaxed">
                Accede a tu módulo de <span className="text-blue-700 font-bold">{nombreRol}</span> para gestionar tus tareas, pendientes y métricas del día.
              </p>
            )}

          </div>
          <div className="relative z-10">
            <Link href={rutaModulo} className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md w-max">
              Entrar al panel <i className="fa-solid fa-arrow-right text-xs"></i>
            </Link>
          </div>
        </div>

        {/* Tarjeta Secundaria: Estado del sistema */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <i className="fa-solid fa-cloud text-lg"></i>
            </div>
            <h3 className="text-sm font-bold text-slate-800">Estado del sistema</h3>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
              <p className="text-xl font-bold text-slate-900">En línea</p>
            </div>
            <p className="text-xs text-slate-500 mb-3">Última sincronización: {horaActual}</p>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">
              <i className="fa-solid fa-check text-[10px]"></i> Conexión con servidor estable
            </span>
          </div>
        </div>

        {/* Tarjeta Secundaria: Tu rol actual */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <i className="fa-solid fa-id-badge text-lg"></i>
            </div>
            <h3 className="text-sm font-bold text-slate-800">Tu cuenta</h3>
          </div>
          <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">
              {profile?.name?.charAt(0) || 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-base font-bold text-slate-900 truncate">{nombreRol}</p>
              <p className="text-xs text-slate-500 truncate">{profile?.email}</p>
            </div>
          </div>
        </div>

      </div>

      {/* Grid Inferior: Actividad y Acciones */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sección: Actividad Reciente */}
        <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-900">Actividad reciente</h3>
            <button className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors">
              <i className="fa-regular fa-bell text-sm"></i>
            </button>
          </div>
          
          <div className="flex flex-col gap-4">
            {logs.length === 0 ? (
               <div className="text-center p-6 text-slate-500 text-sm border border-slate-100 rounded-xl bg-slate-50">
                 Todo tranquilo. No hay actividad reciente.
               </div>
            ) : (
              logs.map((log: CrmLog, index: number) => {
                const estilo = obtenerEstiloLog(log.Descripcion);
                return (
                  <div key={index} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl border border-slate-50 hover:bg-slate-50 transition-colors gap-3">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full ${estilo.color} flex items-center justify-center font-bold flex-shrink-0`}>
                        <i className={`fa-solid ${estilo.icon} text-sm`}></i>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{log.Modulo || log.Area || 'Sistema'}</p>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-1" title={log.Descripcion}>
                          {log.Descripcion}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5 block sm:hidden">
                          {formatearTiempoLog(log.Fecha_Hora)} por {log.Nombre_Usuario}
                        </p>
                      </div>
                    </div>
                    <div className="hidden sm:flex flex-col items-end gap-1 flex-shrink-0">
                      <span className={`px-2.5 py-1 text-[10px] font-semibold rounded-md ${estilo.badge}`}>
                        {estilo.label}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {formatearTiempoLog(log.Fecha_Hora)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            {rolCrudo === 'Asesor' || rolCrudo === 'Gerente_Ventas' || rolCrudo === 'Administrador' ? (
              <Link href="/ventas/actividad" className="text-xs font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1">
                Ver toda la actividad <i className="fa-solid fa-arrow-right text-[10px]"></i>
              </Link>
            ) : (
              <Link href={rutaModulo} className="text-xs font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1">
                Ir a mi panel <i className="fa-solid fa-arrow-right text-[10px]"></i>
              </Link>
            )}
          </div>
        </div>

        {/* Sección: Acciones Rápidas */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-900">Acciones rápidas <span className="text-amber-500">⚡</span></h3>
          </div>
          
          <div className="flex flex-col gap-3">
            {rolCrudo === 'Asesor' || rolCrudo === 'Gerente_Ventas' ? (
              // Acciones para Ventas
              <>
                <Link href="/ventas/leads/nuevo" className="flex items-center justify-between w-full p-3.5 rounded-xl border border-slate-100 bg-white hover:bg-slate-50 hover:border-blue-200 transition-all shadow-sm group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-sm group-hover:bg-blue-100 transition-colors">
                      <i className="fa-solid fa-user-plus"></i>
                    </div>
                    <span className="text-sm font-semibold text-slate-700 group-hover:text-blue-700 transition-colors">Registrar lead</span>
                  </div>
                  <i className="fa-solid fa-chevron-right text-xs text-slate-300 group-hover:text-blue-500 transition-colors"></i>
                </Link>
                
                <Link href="/ventas/bandeja" className="flex items-center justify-between w-full p-3.5 rounded-xl border border-slate-100 bg-white hover:bg-slate-50 hover:border-blue-200 transition-all shadow-sm group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-sm group-hover:bg-blue-100 transition-colors">
                      <i className="fa-solid fa-users"></i>
                    </div>
                    <span className="text-sm font-semibold text-slate-700 group-hover:text-blue-700 transition-colors">Bandeja de prospectos</span>
                  </div>
                  <i className="fa-solid fa-chevron-right text-xs text-slate-300 group-hover:text-blue-500 transition-colors"></i>
                </Link>

                <Link href="/ventas/metricas" className="flex items-center justify-between w-full p-3.5 rounded-xl border border-slate-100 bg-white hover:bg-slate-50 hover:border-blue-200 transition-all shadow-sm group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-sm group-hover:bg-blue-100 transition-colors">
                      <i className="fa-solid fa-chart-column"></i>
                    </div>
                    <span className="text-sm font-semibold text-slate-700 group-hover:text-blue-700 transition-colors">Mis métricas</span>
                  </div>
                  <i className="fa-solid fa-chevron-right text-xs text-slate-300 group-hover:text-blue-500 transition-colors"></i>
                </Link>
              </>
            ) : rolCrudo === 'Administrador' ? (
              <>
                <Link href="/admin/finanzas" className="flex items-center justify-between w-full p-3.5 rounded-xl border border-slate-100 bg-white hover:bg-slate-50 hover:border-blue-200 transition-all shadow-sm group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm group-hover:bg-emerald-100 transition-colors">
                      <i className="fa-solid fa-hand-holding-dollar"></i>
                    </div>
                    <span className="text-sm font-semibold text-slate-700 group-hover:text-blue-700 transition-colors">Control de cobranza</span>
                  </div>
                  <i className="fa-solid fa-chevron-right text-xs text-slate-300 group-hover:text-blue-500 transition-colors"></i>
                </Link>

                <Link href="/admin/alumnos" className="flex items-center justify-between w-full p-3.5 rounded-xl border border-slate-100 bg-white hover:bg-slate-50 hover:border-blue-200 transition-all shadow-sm group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-sm group-hover:bg-blue-100 transition-colors">
                      <i className="fa-solid fa-address-book"></i>
                    </div>
                    <span className="text-sm font-semibold text-slate-700 group-hover:text-blue-700 transition-colors">Directorio estudiantil</span>
                  </div>
                  <i className="fa-solid fa-chevron-right text-xs text-slate-300 group-hover:text-blue-500 transition-colors"></i>
                </Link>

                <Link href="/admin/encuestas" className="flex items-center justify-between w-full p-3.5 rounded-xl border border-slate-100 bg-white hover:bg-slate-50 hover:border-blue-200 transition-all shadow-sm group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center text-sm group-hover:bg-amber-100 transition-colors">
                      <i className="fa-solid fa-star-half-stroke"></i>
                    </div>
                    <span className="text-sm font-semibold text-slate-700 group-hover:text-blue-700 transition-colors">Resultados de encuestas</span>
                  </div>
                  <i className="fa-solid fa-chevron-right text-xs text-slate-300 group-hover:text-blue-500 transition-colors"></i>
                </Link>
              </>
            ) : rolCrudo === 'Coordinador_Academico' ? (
              <>
                <Link href="/academico/coordinacion" className="flex items-center justify-between w-full p-3.5 rounded-xl border border-slate-100 bg-white hover:bg-slate-50 hover:border-blue-200 transition-all shadow-sm group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center text-sm group-hover:bg-amber-100 transition-colors">
                      <i className="fa-solid fa-sitemap"></i>
                    </div>
                    <span className="text-sm font-semibold text-slate-700 group-hover:text-blue-700 transition-colors">Coordinación académica</span>
                  </div>
                  <i className="fa-solid fa-chevron-right text-xs text-slate-300 group-hover:text-blue-500 transition-colors"></i>
                </Link>

                <Link href="/admin/alumnos" className="flex items-center justify-between w-full p-3.5 rounded-xl border border-slate-100 bg-white hover:bg-slate-50 hover:border-blue-200 transition-all shadow-sm group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-sm group-hover:bg-blue-100 transition-colors">
                      <i className="fa-solid fa-address-book"></i>
                    </div>
                    <span className="text-sm font-semibold text-slate-700 group-hover:text-blue-700 transition-colors">Directorio estudiantil</span>
                  </div>
                  <i className="fa-solid fa-chevron-right text-xs text-slate-300 group-hover:text-blue-500 transition-colors"></i>
                </Link>

                <Link href="/academico" className="flex items-center justify-between w-full p-3.5 rounded-xl border border-slate-100 bg-white hover:bg-slate-50 hover:border-blue-200 transition-all shadow-sm group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm group-hover:bg-emerald-100 transition-colors">
                      <i className="fa-solid fa-chalkboard-user"></i>
                    </div>
                    <span className="text-sm font-semibold text-slate-700 group-hover:text-blue-700 transition-colors">Ver clases</span>
                  </div>
                  <i className="fa-solid fa-chevron-right text-xs text-slate-300 group-hover:text-blue-500 transition-colors"></i>
                </Link>
              </>
            ) : (
              <>
                <Link href="/academico" className="flex items-center justify-between w-full p-3.5 rounded-xl border border-slate-100 bg-white hover:bg-slate-50 hover:border-blue-200 transition-all shadow-sm group">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center text-sm group-hover:bg-amber-100 transition-colors">
                      <i className="fa-solid fa-users-rectangle"></i>
                    </div>
                    <span className="text-sm font-semibold text-slate-700 group-hover:text-blue-700 transition-colors">Ver mis grupos</span>
                  </div>
                  <i className="fa-solid fa-chevron-right text-xs text-slate-300 group-hover:text-blue-500 transition-colors"></i>
                </Link>
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}