import { requirePageRole } from '@/lib/authz';
import { getAdminMetricsCrm, getDirectorioAlumnosCrm, getEncuestasCrm } from '@/lib/crmData';
import Link from 'next/link';
import { BotonAtrasDinamico } from '@/components/BotonAtrasDinamico';
import type { CrmStudent, CrmSurvey } from '@/types/crm';

export default async function AdminDashboard() {
  await requirePageRole(['Administrador']);

  const [metricasRes, alumnosRes, encuestasRes] = await Promise.all([
    getAdminMetricsCrm(),
    getDirectorioAlumnosCrm(),
    getEncuestasCrm(),
  ]);

  const metrics = metricasRes?.status === 'success' ? metricasRes.data : {
    ingresosMes: '$0.00 MXN',
    matriculaActiva: 0,
    empleados: 0,
    npsPromedio: 'N/D',
  };

  const alumnos: CrmStudent[] = alumnosRes?.status === 'success' ? alumnosRes.data : [];
  const encuestas: CrmSurvey[] = encuestasRes?.status === 'success' ? encuestasRes.data : [];

  const alumnosEnRiesgo = alumnos.filter(
    (a: CrmStudent) =>
      String(a.Status_Alumno || '').toLowerCase() === 'activo' &&
      Number(a.Asistencias_Consecutivas_Faltas || 0) >= 2
  );

  const detractoresRecientes = encuestas
    .filter((e: CrmSurvey) => e.H1 !== undefined && e.H1 !== '' && Number(e.H1) <= 6)
    .slice(0, 4);

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] p-6 md:p-10 font-sans text-slate-800 w-full rounded-tl-3xl">
      <BotonAtrasDinamico
        labelAtras="Regresar al Portal"
        rutaAtras="/"
        labelMenu="Menú Principal"
        rutaMenu="/"
      />

      <header className="mb-10 mt-4">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Menu Principal - Administración</h1>
        <p className="text-slate-500 font-medium">Control total del ecosistema, finanzas y calidad de EducaT</p>
      </header>

      {/* Grid de Métricas Principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Link href="/admin/finanzas" className="block group">
          <div className="bg-brand-dark p-6 rounded-2xl shadow-sm border border-brand-dark hover:-translate-y-1 hover:shadow-md transition-all cursor-pointer h-full flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -top-4 -right-4 p-4 opacity-10 transform rotate-12">
              <i className="fa-solid fa-money-bill-trend-up text-8xl text-white"></i>
            </div>
            <div className="flex justify-between items-start relative z-10">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                  <i className="fa-solid fa-wallet text-white text-sm"></i>
                </div>
                <h3 className="text-sm font-bold text-slate-300">Ingresos (Mes)</h3>
              </div>
              <i className="fa-solid fa-arrow-right text-slate-400 group-hover:text-brand-yellow transition-colors"></i>
            </div>
            <div className="relative z-10 mt-4">
              <p className="text-3xl font-black text-white">{metrics.ingresosMes}</p>
              <p className="text-xs text-slate-400 mt-1 font-medium group-hover:text-brand-yellow transition-colors">Ir a Control de Cobranza</p>
            </div>
          </div>
        </Link>

        <Link href="/admin/alumnos" className="block group">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-brand-yellow hover:shadow-md transition-all cursor-pointer h-full flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center group-hover:bg-brand-yellow/10 transition-colors">
                  <i className="fa-solid fa-users text-blue-600 group-hover:text-brand-dark transition-colors text-sm"></i>
                </div>
                <h3 className="text-sm font-bold text-slate-500">Matrícula Activa</h3>
              </div>
              <i className="fa-solid fa-arrow-right text-slate-300 group-hover:text-brand-yellow transition-colors"></i>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-black text-slate-900">{metrics.matriculaActiva}</p>
              <p className="text-xs text-slate-400 mt-1 font-medium group-hover:text-blue-600 transition-colors">Ver directorio completo</p>
            </div>
          </div>
        </Link>

        <Link href="/admin/encuestas" className="block group">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-brand-yellow hover:shadow-md transition-all cursor-pointer h-full flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center">
                  <i className="fa-solid fa-star text-amber-500 text-sm"></i>
                </div>
                <h3 className="text-sm font-bold text-slate-500">Satisfacción (NPS)</h3>
              </div>
              <i className="fa-solid fa-arrow-right text-slate-300 group-hover:text-brand-yellow transition-colors"></i>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-black text-slate-900">{metrics.npsPromedio}</p>
              <p className="text-xs text-slate-400 mt-1 font-medium group-hover:text-amber-600 transition-colors">Ver panel de encuestas</p>
            </div>
          </div>
        </Link>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-brand-yellow transition-colors h-full flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center">
                <i className="fa-solid fa-user-tie text-emerald-600 text-sm"></i>
              </div>
              <h3 className="text-sm font-bold text-slate-500">Empleados Activos</h3>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-black text-slate-900">{metrics.empleados}</p>
            <p className="text-xs text-slate-400 mt-1 font-medium">Personal en el sistema</p>
          </div>
        </div>
      </div>

      {/* Acciones Rápidas y Alertas Operativas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-800 mb-5 flex items-center gap-2">
            <i className="fa-solid fa-bolt text-brand-yellow"></i> Acciones rápidas
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link href="/admin/finanzas" className="flex items-center justify-between p-4 rounded-xl border border-slate-100 bg-slate-50 hover:bg-white hover:border-brand-yellow hover:shadow-sm transition-all group">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                  <i className="fa-solid fa-hand-holding-dollar"></i>
                </div>
                <div>
                  <span className="font-bold text-slate-800 block text-sm">Registrar un cobro</span>
                  <span className="text-xs text-slate-500 font-medium">Añadir pago e historial</span>
                </div>
              </div>
              <i className="fa-solid fa-chevron-right text-slate-300 group-hover:text-brand-yellow transition-colors"></i>
            </Link>

            <Link href="/admin/alumnos" className="flex items-center justify-between p-4 rounded-xl border border-slate-100 bg-slate-50 hover:bg-white hover:border-brand-yellow hover:shadow-sm transition-all group">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                  <i className="fa-solid fa-address-book"></i>
                </div>
                <div>
                  <span className="font-bold text-slate-800 block text-sm">Directorio Estudiantil</span>
                  <span className="text-xs text-slate-500 font-medium">Expedientes y estatus</span>
                </div>
              </div>
              <i className="fa-solid fa-chevron-right text-slate-300 group-hover:text-brand-yellow transition-colors"></i>
            </Link>

            <Link href="/admin/encuestas" className="flex items-center justify-between p-4 rounded-xl border border-slate-100 bg-slate-50 hover:bg-white hover:border-brand-yellow hover:shadow-sm transition-all group">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 group-hover:scale-110 transition-transform">
                  <i className="fa-solid fa-chart-pie"></i>
                </div>
                <div>
                  <span className="font-bold text-slate-800 block text-sm">Analizar encuestas</span>
                  <span className="text-xs text-slate-500 font-medium">Ver métricas de calidad</span>
                </div>
              </div>
              <i className="fa-solid fa-chevron-right text-slate-300 group-hover:text-brand-yellow transition-colors"></i>
            </Link>

            <Link href="/ventas/equipo" className="flex items-center justify-between p-4 rounded-xl border border-slate-100 bg-slate-50 hover:bg-white hover:border-brand-yellow hover:shadow-sm transition-all group">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform">
                  <i className="fa-solid fa-users-gear"></i>
                </div>
                <div>
                  <span className="font-bold text-slate-800 block text-sm">Panel de Equipo</span>
                  <span className="text-xs text-slate-500 font-medium">Supervisar leads y asesores</span>
                </div>
              </div>
              <i className="fa-solid fa-chevron-right text-slate-300 group-hover:text-brand-yellow transition-colors"></i>
            </Link>
          </div>
        </div>

        {/* Alertas Operativas */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <i className="fa-solid fa-triangle-exclamation text-red-500"></i> Alertas operativas
          </h2>

          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-100">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-red-800 uppercase">Riesgo de deserción</span>
                <span className="text-xs font-black bg-white text-red-700 px-2 py-0.5 rounded-full border border-red-200">
                  {alumnosEnRiesgo.length}
                </span>
              </div>
              <p className="text-xs text-red-700">
                {alumnosEnRiesgo.length === 0
                  ? 'Sin alumnos con 2+ faltas consecutivas.'
                  : `${alumnosEnRiesgo.length} alumno(s) con 2+ inasistencias consecutivas.`}
              </p>
              {alumnosEnRiesgo.length > 0 && (
                <Link href="/admin/alumnos" className="inline-block mt-2 text-xs font-bold text-red-800 underline">
                  Revisar en Directorio
                </Link>
              )}
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-100">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-amber-800 uppercase">Detractores (NPS ≤ 6)</span>
                <span className="text-xs font-black bg-white text-amber-700 px-2 py-0.5 rounded-full border border-amber-200">
                  {detractoresRecientes.length}
                </span>
              </div>
              <p className="text-xs text-amber-700">
                {detractoresRecientes.length === 0
                  ? 'Sin encuestas detractoras recientes.'
                  : 'Encuestas recientes con calificación baja por revisar.'}
              </p>
              {detractoresRecientes.length > 0 && (
                <Link href="/admin/encuestas" className="inline-block mt-2 text-xs font-bold text-amber-800 underline">
                  Ir a Encuestas
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
