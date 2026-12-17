import { requirePageRole } from '@/lib/authz';
import { getAdminMetricsCrm } from '@/lib/crmData';
import Link from 'next/link';
import { BotonAtrasDinamico } from '@/components/BotonAtrasDinamico';

export default async function AdminDashboard() {
  await requirePageRole(['Administrador']);

  const metricasRes = await getAdminMetricsCrm();

  const metrics = metricasRes?.status === 'success' ? metricasRes.data : {
    ingresosMes: '$0.00 MXN',
    matriculaActiva: 0,
    empleados: 0,
    npsPromedio: 'N/D'
  };

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] p-6 md:p-10 font-sans text-slate-800 w-full rounded-tl-3xl">
      
      {/* --- NAVEGACIÓN --- */}
      <BotonAtrasDinamico 
        labelAtras="Regresar al Portal" 
        rutaAtras="/" 
        labelMenu="Menú Principal"
        rutaMenu="/"
      />

      {/* --- HEADER --- */}
      <header className="mb-10 mt-4">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Menu Principal - Administración</h1>
        <p className="text-slate-500 font-medium">Control total del ecosistema, finanzas y calidad de EducaT</p>
      </header>

      {/* --- GRID DE MÉTRICAS PRINCIPALES --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        
        {/* Tarjeta 1: Ingresos -> Finanzas */}
        <Link href="/admin/finanzas" className="block group">
          <div className="bg-brand-dark p-6 rounded-2xl shadow-sm border border-brand-dark hover:-translate-y-1 hover:shadow-md transition-all cursor-pointer h-full flex flex-col justify-between relative overflow-hidden">
            {/* Ícono de fondo marca de agua */}
            <div className="absolute -top-4 -right-4 p-4 opacity-10 transform rotate-12">
              <i className="fa-solid fa-money-bill-trend-up text-8xl text-white"></i>
            </div>
            
            <div className="flex justify-between items-start relative z-10">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                  <i className="fa-solid fa-wallet text-white text-sm"></i>
                </div>
                <h3 className="text-sm font-bold text-gray-300">Ingresos (Mes)</h3>
              </div>
              <i className="fa-solid fa-arrow-right text-gray-400 group-hover:text-brand-yellow transition-colors"></i>
            </div>
            <div className="relative z-10 mt-4">
              <p className="text-3xl font-black text-white">{metrics.ingresosMes}</p>
              <p className="text-xs text-gray-400 mt-1 font-medium group-hover:text-brand-yellow transition-colors">Ir a Control de Cobranza</p>
            </div>
          </div>
        </Link>

{/* Tarjeta 2: Matrícula -> Directorio */}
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

        {/* Tarjeta 3: Satisfacción -> Encuestas */}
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

        {/* Tarjeta 4: Empleados */}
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

      {/* --- ACCIONES RÁPIDAS (Inspirado en el diseño provisto) --- */}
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
                  <span className="text-xs text-slate-500 font-medium">Añadir pago de colegiatura</span>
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

          </div>
        </div>
      </div>

    </div>
  );
}