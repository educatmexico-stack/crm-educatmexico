// src/app/(dashboard)/ventas/page.tsx
import { requirePageRole } from '@/lib/authz';
import { getAllLeadsByAgentCrm, getLogsActividadCrm } from '@/lib/crmData';
import Link from 'next/link';
import type { CrmLead, CrmLog } from '@/types/crm';

// Función para determinar el color e ícono según las palabras clave de la descripción
function obtenerEstiloLog(descripcion: string) {
  const desc = (descripcion || '').toLowerCase();
  if (desc.includes('inscribir') || desc.includes('inscrito') || desc.includes('inscripción')) {
    return { color: 'bg-emerald-500', icon: 'fa-check', ring: 'ring-emerald-50' };
  }
  if (desc.includes('nuevo') || desc.includes('creado') || desc.includes('manual')) {
    return { color: 'bg-amber-500', icon: 'fa-star', ring: 'ring-amber-50' };
  }
  if (desc.includes('descartado') || desc.includes('error')) {
    return { color: 'bg-red-500', icon: 'fa-xmark', ring: 'ring-red-50' };
  }
  // Por defecto (actualizaciones, seguimientos)
  return { color: 'bg-blue-500', icon: 'fa-pen', ring: 'ring-blue-50' };
}

// Función para limpiar la fecha que viene de la base
function formatearFechaLog(fechaStr: string) {
  if (!fechaStr) return 'Reciente';
  try {
    // Si viene como "dd/mm/yyyy, hh:mm:ss" intentamos extraer solo la hora o fecha corta
    const partes = fechaStr.split(',');
    return partes.length > 1 ? partes[0] + ' ' + partes[1].substring(0, 6) : fechaStr;
  } catch {
    return fechaStr;
  }
}

export default async function VentasPage() {
  const employee = await requirePageRole(['Administrador', 'Gerente_Ventas', 'Asesor']);
  const email = employee.email;
  const profile = { name: employee.name };
  
  const [response, logsResponse] = await Promise.all([
    getAllLeadsByAgentCrm(employee.name),
    getLogsActividadCrm(email, employee.role, 5),
  ]);
  const todosLosLeads: CrmLead[] = response?.data ?? [];
  const leads = todosLosLeads.filter((l: CrmLead) => l.Status !== 'Inscrito');

  const pendientes = leads.filter((l: CrmLead) => l.Status !== 'Inscrito' && l.Status !== 'Descartado');
  const inscritosEsteMes = todosLosLeads.filter((l: CrmLead) => {
    if (l.Status !== 'Inscrito') return false;
    const fecha = new Date(l['Último_Contacto'] || l['Fecha']);
    const ahora = new Date();
    return fecha.getMonth() === ahora.getMonth() && fecha.getFullYear() === ahora.getFullYear();
  });

  // Tomamos solo los primeros 5 para el dashboard principal
  const logs = (logsResponse?.data || []).slice(0, 5);

  const fechaActual = new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] p-6 md:p-10 font-sans text-slate-800 w-full rounded-tl-3xl">
      
      {/* Botón de Retroceso */}
      <div className="mb-6">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors">
          <i className="fa-solid fa-arrow-left"></i> Volver al panel principal
        </Link>
      </div>

      {/* Header Premium */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-1 flex items-center gap-2">
            Hola, Asesor {profile?.name?.split(' ')[0] || profile?.name} 👋
          </h1>
          <p className="text-slate-500 font-medium">Este es el resumen de tu gestión de ventas.</p>
        </div>
        
        <div className="flex items-center gap-3 bg-white border border-slate-200 px-4 py-2.5 rounded-xl shadow-sm text-sm font-semibold text-slate-700">
          <span>{fechaActual}</span>
          <i className="fa-regular fa-calendar text-slate-400 text-lg"></i>
        </div>
      </div>

      {/* Grid de Tarjetas Superiores */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Tarjeta 1: Leads Activos */}
        <div className="bg-gradient-to-br from-[#4A72FF] to-[#3458E3] rounded-2xl p-6 text-white shadow-lg shadow-blue-500/20 flex flex-col justify-between">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0 backdrop-blur-sm border border-white/10">
              <i className="fa-solid fa-users text-2xl"></i>
            </div>
            <div>
              <h3 className="text-sm font-bold text-blue-100">Leads Activos</h3>
              <p className="text-4xl font-bold mt-1 tracking-tight">{leads.length}</p>
            </div>
          </div>
          <div>
            <p className="text-sm text-blue-100 mb-4 font-medium">Prospectos listos para contactar</p>
            <Link href="/ventas/bandeja" className="text-sm font-bold text-white hover:underline flex items-center gap-2 transition-all w-max">
              Ver bandeja <i className="fa-solid fa-arrow-right text-xs"></i>
            </Link>
          </div>
        </div>

        {/* Tarjeta 2: Pendientes */}
        <div className="bg-gradient-to-br from-[#FFF5DA] to-[#FFE6B3] rounded-2xl p-6 text-slate-800 shadow-lg shadow-amber-500/10 flex flex-col justify-between border border-amber-100/50">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 rounded-2xl bg-[#FDBA3C] text-white flex items-center justify-center flex-shrink-0 shadow-md">
              <i className="fa-solid fa-phone-volume text-xl"></i>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-700">Pendientes de contacto</h3>
              <p className="text-4xl font-bold mt-1 tracking-tight">{pendientes.length}</p>
            </div>
          </div>
          <div>
            <p className="text-sm text-slate-600 mb-4 font-medium">Leads que requieren tu atención</p>
            <Link href="/ventas/bandeja" className="text-sm font-bold text-blue-600 hover:underline flex items-center gap-2 transition-all w-max">
              Ver pendientes <i className="fa-solid fa-arrow-right text-xs"></i>
            </Link>
          </div>
        </div>

        {/* Tarjeta 3: Inscritos */}
        <div className="bg-gradient-to-br from-[#38A175] to-[#257A55] rounded-2xl p-6 text-white shadow-lg shadow-emerald-500/20 flex flex-col justify-between">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0 backdrop-blur-sm border border-white/10">
              <i className="fa-solid fa-graduation-cap text-2xl"></i>
            </div>
            <div>
              <h3 className="text-sm font-bold text-emerald-100">Inscritos este mes</h3>
              <p className="text-4xl font-bold mt-1 tracking-tight">{inscritosEsteMes.length}</p>
            </div>
          </div>
          <div>
            <p className="text-sm text-emerald-100 mb-4 font-medium">Cierres exitosos logrados</p>
            <Link href="/ventas/inscritos" className="text-sm font-bold text-white hover:underline flex items-center gap-2 transition-all w-max">
              Ver métricas <i className="fa-solid fa-arrow-right text-xs"></i>
            </Link>
          </div>
        </div>
      </div>

      {/* Grid Inferior: Timeline y Acciones Rápidas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Actividad Reciente Dinámica */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-7 shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold text-slate-800 mb-8">Actividad reciente</h2>
          
          <div className="relative border-l-2 border-slate-100 ml-4 flex flex-col gap-8 pb-2">
            
            {logs.length === 0 ? (
               <div className="pl-6 text-slate-500 text-sm">
                 No hay actividad reciente registrada en tu bitácora.
               </div>
            ) : (
              logs.map((log: CrmLog, index: number) => {
                const estilo = obtenerEstiloLog(log.Descripcion);
                return (
                  <div key={index} className="relative pl-6">
                    <div className={`absolute -left-[11px] top-1 w-5 h-5 rounded-full ${estilo.color} ring-4 ${estilo.ring} flex items-center justify-center`}>
                      <i className={`fa-solid ${estilo.icon} text-white text-[8px]`}></i>
                    </div>
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        {/* Como la base de datos es dinámica, usamos el Módulo (ahora Area) como título principal y la descripción abajo */}
                        <h4 className="text-sm font-bold text-slate-800">{log.Area || log.Modulo || 'Actualización de sistema'}</h4>
                        <p className="text-sm text-slate-600 mt-1">{log.Descripcion}</p>
                      </div>
                      <span className="text-xs font-medium text-slate-400 whitespace-nowrap text-right min-w-[70px]">
                        {formatearFechaLog(log.Fecha_Hora)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}

          </div>

          <Link href="/ventas/actividad" className="inline-flex items-center gap-2 mt-8 text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors">
            Ver bitácora completa <i className="fa-solid fa-arrow-right text-xs"></i>
          </Link>
        </div>

        {/* Acciones Rápidas */}
        <div className="bg-white rounded-2xl p-7 shadow-sm border border-slate-100">
          <h2 className="text-lg font-bold text-slate-800 mb-6">Acciones rápidas</h2>
          
          <div className="grid grid-cols-2 gap-4">
            <Link 
              href="/ventas/bandeja" 
              className="flex flex-col items-center justify-center p-5 bg-white border border-slate-100 rounded-xl shadow-[0_2px_10px_-4px_rgba(0,0,0,0.1)] hover:shadow-md hover:border-blue-100 hover:-translate-y-0.5 transition-all group text-center gap-3"
            >
              <div className="text-blue-600 text-2xl group-hover:scale-110 transition-transform">
                <i className="fa-solid fa-user-group"></i>
              </div>
              <span className="text-xs font-bold text-slate-700">Bandeja de Leads</span>
            </Link>

            <Link 
              href="/ventas/leads/nuevo" 
              className="flex flex-col items-center justify-center p-5 bg-white border border-slate-100 rounded-xl shadow-[0_2px_10px_-4px_rgba(0,0,0,0.1)] hover:shadow-md hover:border-blue-100 hover:-translate-y-0.5 transition-all group text-center gap-3"
            >
              <div className="text-blue-600 text-2xl group-hover:scale-110 transition-transform">
                <i className="fa-solid fa-user-plus"></i>
              </div>
              <span className="text-xs font-bold text-slate-700">Registrar lead</span>
            </Link>

            <Link 
              href="/ventas/metricas" 
              className="flex flex-col items-center justify-center p-5 bg-white border border-slate-100 rounded-xl shadow-[0_2px_10px_-4px_rgba(0,0,0,0.1)] hover:shadow-md hover:border-blue-100 hover:-translate-y-0.5 transition-all group text-center gap-3"
            >
              <div className="text-blue-600 text-2xl group-hover:scale-110 transition-transform">
                <i className="fa-solid fa-chart-column"></i>
              </div>
              <span className="text-xs font-bold text-slate-700">Mis métricas</span>
            </Link>
          </div>
        </div>
        
      </div>
    </div>
  );
}