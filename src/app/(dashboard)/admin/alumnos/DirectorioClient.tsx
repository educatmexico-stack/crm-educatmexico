'use client';

import { useState } from 'react';
import Link from 'next/link';

type TabType = 'Todos' | 'Activos' | 'En Pausa' | 'Inactivos' | 'Graduados';

export function DirectorioClient({ alumnos }: { alumnos: any[] }) {
  const [busqueda, setBusqueda] = useState('');
  const [tabActivo, setTabActivo] = useState<TabType>('Todos');
  
  // Estado para el Slide-over
  const [alumnoSeleccionado, setAlumnoSeleccionado] = useState<any | null>(null);

  // Normalizar el estatus para que coincida con nuestros tabs
  const getEstatusNormalizado = (statusRaw: string) => {
    const s = String(statusRaw || '').trim().toLowerCase();
    if (s.includes('activo')) return 'Activos';
    if (s.includes('pausa') || s.includes('congelado')) return 'En Pausa';
    if (s.includes('graduado')) return 'Graduados';
    return 'Inactivos'; // Bajas u otros
  };

  // Filtrado ultra-rápido en RAM
  const alumnosFiltrados = alumnos.filter(a => {
    // 1. Filtro por Pestaña
    if (tabActivo !== 'Todos' && getEstatusNormalizado(a.Status_Alumno) !== tabActivo) return false;
    
    // 2. Filtro por Búsqueda
    const termino = busqueda.toLowerCase();
    const nombreCompleto = `${a.Nombre || ''} ${a.Apellido || ''}`.toLowerCase();
    const matricula = String(a.ID_Alumno || '').toLowerCase();
    const correo = String(a.Correo || '').toLowerCase();
    
    return nombreCompleto.includes(termino) || matricula.includes(termino) || correo.includes(termino);
  });

  // Funciones de formato y UX
  const getBadgeColor = (tab: TabType) => {
    switch (tab) {
      case 'Activos': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'En Pausa': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'Graduados': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-red-100 text-red-700 border-red-200';
    }
  };

  return (
    <div className="relative">
      
      {/* --- PESTAÑAS (TABS) --- */}
      <div className="flex space-x-2 mb-6 overflow-x-auto pb-2">
        {(['Todos', 'Activos', 'En Pausa', 'Inactivos', 'Graduados'] as TabType[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setTabActivo(tab)}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
              tabActivo === tab 
                ? 'bg-brand-dark text-white shadow-md' 
                : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-50 hover:text-brand-dark'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        
        {/* --- BUSCADOR --- */}
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
          <i className="fa-solid fa-magnifying-glass text-slate-400"></i>
          <input 
            type="text" 
            placeholder="Buscar por nombre, matrícula o correo..." 
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full bg-transparent border-none focus:ring-0 text-sm outline-none text-slate-700 font-medium"
          />
        </div>

        {/* --- TABLA PRINCIPAL --- */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-white border-b border-slate-200 text-slate-500 uppercase text-xs tracking-wider">
              <tr>
                <th className="p-4 font-bold">Matrícula / Alumno</th>
                <th className="p-4 font-bold">Curso y Módulo</th>
                <th className="p-4 font-bold text-center">Estatus</th>
                <th className="p-4 font-bold text-right">Gestión</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {alumnosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-12 text-center text-slate-400">
                    <i className="fa-solid fa-folder-open text-4xl mb-3 text-slate-300"></i>
                    <p>No se encontraron alumnos con estos criterios.</p>
                  </td>
                </tr>
              ) : (
                alumnosFiltrados.map((a, idx) => {
                  const estatus = getEstatusNormalizado(a.Status_Alumno);
                  return (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors group">
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-900">{a.Nombre} {a.Apellido}</span>
                          <span className="text-xs text-slate-500 font-mono mt-0.5">{a.ID_Alumno}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-700">{a.Curso || 'N/A'}</span>
                          <span className="text-xs text-slate-500 mt-0.5">{a.Modulo_Actual || a.Modulo || 'Sin Módulo'}</span>
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getBadgeColor(estatus as TabType)}`}>
                          {estatus}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button 
                          onClick={() => setAlumnoSeleccionado(a)}
                          className="w-10 h-10 rounded-full border border-slate-200 text-slate-400 hover:text-brand-dark hover:border-brand-yellow hover:bg-brand-yellow/10 transition-all flex items-center justify-center ml-auto"
                        >
                          <i className="fa-solid fa-ellipsis-vertical"></i>
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- SLIDE-OVER (PANEL LATERAL DE QUICK ACTIONS) --- */}
      {alumnoSeleccionado && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Fondo oscuro clickeable para cerrar */}
          <div 
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
            onClick={() => setAlumnoSeleccionado(null)}
          ></div>
          
          {/* Panel Lateral */}
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            
            {/* Cabecera del Panel */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-start bg-slate-50">
              <div>
                <span className={`inline-block px-2 py-1 rounded-md text-[10px] font-bold border uppercase tracking-wider mb-2 ${getBadgeColor(getEstatusNormalizado(alumnoSeleccionado.Status_Alumno) as TabType)}`}>
                  {alumnoSeleccionado.Status_Alumno || 'Sin estatus'}
                </span>
                <h2 className="text-xl font-black text-slate-900">{alumnoSeleccionado.Nombre} {alumnoSeleccionado.Apellido}</h2>
                <p className="text-sm text-slate-500 font-mono mt-1">{alumnoSeleccionado.ID_Alumno}</p>
              </div>
              <button 
                onClick={() => setAlumnoSeleccionado(null)} 
                className="w-8 h-8 flex items-center justify-center rounded-full bg-white border border-slate-200 text-slate-400 hover:bg-slate-100 transition-colors"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            {/* Contenido (Scrollable) */}
            <div className="p-6 flex-1 overflow-y-auto space-y-8">
              
              {/* Información Académica */}
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Expediente Académico</h3>
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500">Curso:</span>
                    <span className="text-sm font-bold text-slate-800">{alumnoSeleccionado.Curso}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500">Módulo Actual:</span>
                    <span className="text-sm font-bold text-slate-800">{alumnoSeleccionado.Modulo_Actual || alumnoSeleccionado.Modulo || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center border-t border-slate-200 pt-3 mt-1">
                    <span className="text-sm text-slate-500">Días y Horario:</span>
                    <span className="text-sm font-medium text-slate-700 text-right">{alumnoSeleccionado.Dias_Clase}<br/>{alumnoSeleccionado.Horario}</span>
                  </div>
                </div>
              </div>

              {/* Acciones Rápidas (Quick Actions) */}
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Acciones Rápidas</h3>
                <div className="space-y-2">
                  
                  {/* Botón de Gestión por Excepción */}
                  <button className="w-full flex items-center gap-3 p-3 rounded-xl border border-red-100 bg-red-50 text-red-700 hover:bg-red-100 transition-colors group text-left">
                    <div className="w-8 h-8 rounded-full bg-red-200 flex items-center justify-center text-red-700 flex-shrink-0 group-hover:scale-110 transition-transform">
                      <i className="fa-solid fa-user-xmark"></i>
                    </div>
                    <div>
                      <p className="font-bold text-sm">Reportar Inasistencia Continua</p>
                      <p className="text-xs text-red-600/80">Suma falta y dispara alerta de retención</p>
                    </div>
                  </button>

                  <button className="w-full flex items-center gap-3 p-3 rounded-xl border border-blue-100 bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors group text-left">
                    <div className="w-8 h-8 rounded-full bg-blue-200 flex items-center justify-center text-blue-700 flex-shrink-0 group-hover:scale-110 transition-transform">
                      <i className="fa-solid fa-forward-step"></i>
                    </div>
                    <div>
                      <p className="font-bold text-sm">Avanzar de Módulo</p>
                      <p className="text-xs text-blue-600/80">Actualiza fechas dinámicamente</p>
                    </div>
                  </button>

                  <button className="w-full flex items-center gap-3 p-3 rounded-xl border border-amber-100 bg-amber-50 text-amber-700 hover:bg-amber-100 transition-colors group text-left">
                    <div className="w-8 h-8 rounded-full bg-amber-200 flex items-center justify-center text-amber-800 flex-shrink-0 group-hover:scale-110 transition-transform">
                      <i className="fa-solid fa-pause"></i>
                    </div>
                    <div>
                      <p className="font-bold text-sm">Cambiar Estatus (Pausar / Baja)</p>
                      <p className="text-xs text-amber-700/80">Congela pagos y accesos</p>
                    </div>
                  </button>
                  
                </div>
              </div>

              {/* Contacto rápido */}
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Contacto</h3>
                <div className="flex gap-2">
                  <a href={`mailto:${alumnoSeleccionado.Correo}`} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold py-2.5 rounded-lg text-center transition-colors">
                    <i className="fa-solid fa-envelope mr-2"></i> Correo
                  </a>
                  <a href={`https://wa.me/${String(alumnoSeleccionado.Telefono).replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="flex-1 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 text-sm font-semibold py-2.5 rounded-lg text-center transition-colors">
                    <i className="fa-brands fa-whatsapp mr-2"></i> WhatsApp
                  </a>
                </div>
              </div>

            </div>
            
            {/* Pie del Panel - Enlace al Perfil Completo si es necesario en el futuro */}
            <div className="p-4 border-t border-slate-100 bg-white">
              <Link href={`/admin/alumnos/${alumnoSeleccionado.ID_Alumno}`} className="w-full block text-center py-3 rounded-xl text-sm font-bold text-slate-600 hover:text-brand-dark hover:bg-slate-50 transition-colors">
                Ver expediente completo <i className="fa-solid fa-arrow-right ml-1"></i>
              </Link>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}