// src/app/(dashboard)/ventas/equipo/page.tsx
import { currentUser } from '@clerk/nextjs/server';
import { getAllLeads, getAllAsesores } from '@/lib/appsScript';
import { ReasignarSelector } from './ReasignarSelector';
import Link from 'next/link';
import { BotonAtrasDinamico } from '@/components/BotonAtrasDinamico';

// Función para obtener iniciales para los avatares
function iniciales(nombre: string, apellido: string) {
  return `${nombre?.[0] || ''}${apellido?.[0] || ''}`.toUpperCase();
}

export default async function EquipoPage() {
  const user = await currentUser();
  const email = user?.emailAddresses[0]?.emailAddress ?? '';

  const [leadsResponse, asesoresResponse] = await Promise.all([
    getAllLeads(email),
    getAllAsesores(email),
  ]);

  const leads = leadsResponse?.data ?? [];
  const asesores = asesoresResponse?.data ?? [];

  const sinAsignar = leads.filter((l: any) => !l.Asesor_Asignado).length;
  const inscritos = leads.filter((l: any) => l.Status === 'Inscrito').length;
const leadsParaTabla = leads.filter((l: any) => l.Status !== 'Inscrito');

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] p-6 md:p-10 font-sans text-slate-800 w-full rounded-tl-3xl">
      
{/* Botón Dinámico de Navegación Actualizado */}
      <BotonAtrasDinamico 
        labelAtras="Regresar al panel" 
        rutaAtras="/ventas" 
        labelMenu="Menú de Ventas"
        rutaMenu="/ventas"
      />

      {/* Header Premium */}
      <div className="mb-8 mt-2">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Panel del Equipo</h1>
        <p className="text-slate-500 font-medium">
          Gerencia de Ventas. Monitorea y reasigna los prospectos de tu equipo.
        </p>
      </div>

      {/* Tarjetas de Métricas (KPIs) adaptadas al nuevo diseño */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col justify-center">
          <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider mb-1">Total de Leads</p>
          <p className="text-4xl font-bold text-blue-600">{leads.length}</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col justify-center relative overflow-hidden">
          {/* Indicador visual de color para elementos sin asignar */}
          <div className="absolute top-0 right-0 w-2 h-full bg-amber-400"></div>
          <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider mb-1">Sin Asignar</p>
          <p className="text-4xl font-bold text-amber-500">{sinAsignar}</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col justify-center relative overflow-hidden">
           {/* Indicador visual de color para éxitos */}
          <div className="absolute top-0 right-0 w-2 h-full bg-emerald-500"></div>
          <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider mb-1">Inscritos Totales</p>
          <p className="text-4xl font-bold text-emerald-600">{inscritos}</p>
        </div>
      </div>

      {/* Contenedor Principal (Tabla) */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {leads.length === 0 ? (
          <div className="px-6 py-20 text-center flex flex-col items-center justify-center bg-slate-50">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mb-4 border border-slate-200 shadow-sm">
              <i className="fa-regular fa-folder-open text-4xl text-slate-300"></i>
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-1">Sin leads en el sistema</h3>
            <p className="text-slate-500 text-sm">No hay prospectos registrados actualmente en la base de datos general.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse min-w-[900px]">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Prospecto</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Interés</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider max-w-[250px]">Asesor Asignado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leadsParaTabla.map((lead: any) => (
                  <tr key={lead.ID_Lead} className="hover:bg-slate-50 transition-colors duration-200 group">
                    
                    {/* Columna 1: Prospecto (Avatar + Nombre linkeado) */}
                    <td className="p-4 align-middle">
                      <Link href={`/ventas/leads/${lead.ID_Lead}`} className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-xs font-bold text-blue-600 flex-shrink-0 group-hover:bg-blue-100 transition-colors">
                          {iniciales(lead.Nombre, lead.Apellido)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-slate-800 font-bold group-hover:text-blue-600 transition-colors truncate">
                            {lead.Nombre} {lead.Apellido}
                          </p>
                          <p className="text-slate-400 text-xs font-medium font-mono mt-0.5">ID: {lead.ID_Lead}</p>
                        </div>
                      </Link>
                    </td>

                    {/* Columna 2: Interés (Curso y Nivel) */}
                    <td className="p-4 align-middle">
                      <p className="text-slate-800 font-bold text-sm mb-1">{lead.Curso || 'Sin especificar'}</p>
                      {lead.Nivel ? (
                        <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-100">
                          Nivel {lead.Nivel}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs italic">Nivel por definir</span>
                      )}
                    </td>

                    {/* Columna 3: Status con etiqueta visual dinámica */}
                    <td className="p-4 align-middle">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                        lead.Status === 'Inscrito' 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                          : lead.Status === 'Perdido'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${
                          lead.Status === 'Inscrito' ? 'bg-emerald-500' : lead.Status === 'Perdido' ? 'bg-rose-500' : 'bg-slate-400'
                        }`}></div>
                        {lead.Status || 'Nuevo'}
                      </span>
                    </td>

                    {/* Columna 4: Asignación de Asesor */}
                    <td className="p-4 align-middle max-w-[250px]">
                      <div className="min-w-[200px]">
                        <ReasignarSelector idLead={lead.ID_Lead} asesorActual={lead.Asesor_Asignado || ''} asesores={asesores} />
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}