// src/app/(dashboard)/ventas/bandeja/page.tsx
import { currentUser } from '@clerk/nextjs/server';
import { getLeadsByAgent } from '@/lib/appsScript';
import { StatusSelector } from '../StatusSelector';
import Link from 'next/link';
import { BotonAtrasDinamico } from '@/components/BotonAtrasDinamico';

// Función para obtener iniciales
function iniciales(nombre: string, apellido: string) {
  return `${nombre?.[0] || ''}${apellido?.[0] || ''}`.toUpperCase();
}

// Función para formatear fechas de manera elegante
function formatearFecha(cadenaFecha: string) {
  if (!cadenaFecha) return '—';
  try {
    const fecha = new Date(cadenaFecha);
    // Si la fecha es inválida, retorna la cadena original
    if (isNaN(fecha.getTime())) return cadenaFecha; 
    return fecha.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch (error) {
    return cadenaFecha;
  }
}

export default async function BandejaPage() {
  const user = await currentUser();
  const email = user?.emailAddresses[0]?.emailAddress ?? '';
  const response = await getLeadsByAgent(email);
  const leadsBrutos = response?.data ?? [];

  // NUEVO: Filtro de seguridad en el frontend para excluir a los inscritos
  const leads = leadsBrutos.filter((l: any) => l.Status !== 'Inscrito');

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
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Bandeja de Leads</h1>
        <p className="text-slate-500 font-medium">
          Gestiona los {leads.length} {leads.length === 1 ? 'prospecto activo' : 'prospectos activos'} en tu embudo.
        </p>
      </div>

      {/* Contenedor Principal (Tarjeta Azul Cielo) */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {leads.length === 0 ? (
          <div className="px-6 py-20 text-center flex flex-col items-center justify-center bg-slate-50">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mb-4 border border-slate-200 shadow-sm">
              <i className="fa-regular fa-folder-open text-4xl text-slate-300"></i>
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-1">Bandeja vacía</h3>
            <p className="text-slate-500 text-sm">No tienes leads pendientes en este momento. ¡Buen trabajo!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse min-w-[1000px]">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Prospecto</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Registro y Origen</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Interés</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Gestión</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider max-w-[250px]">Seguimiento</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads.map((lead: any) => (
                  <tr key={lead.ID_Lead} className="hover:bg-slate-50 transition-colors duration-200 group">
                    
                    {/* Columna 1: Prospecto (Nombre, Apellido, ID) */}
                    <td className="p-4 align-top">
                      <Link href={`/ventas/leads/${lead.ID_Lead}`} className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-xs font-bold text-blue-600 flex-shrink-0 group-hover:bg-blue-100 transition-colors mt-0.5">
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

                    {/* Columna 2: Registro (Fecha, Fuente) */}
                    <td className="p-4 align-top">
                      <p className="text-slate-800 font-semibold text-sm mb-1">
                        <i className="fa-regular fa-calendar text-slate-400 mr-1.5"></i>
                        {formatearFecha(lead.Fecha)}
                      </p>
                      <p className="text-slate-500 text-xs font-medium">
                        <i className="fa-solid fa-bullhorn text-slate-400 mr-1.5"></i>
                        {lead.Fuente || 'Desconocida'}
                      </p>
                    </td>

                    {/* Columna 3: Interés (Curso, Nivel) */}
                    <td className="p-4 align-top">
                      <p className="text-slate-800 font-bold text-sm mb-1">{lead.Curso || 'Sin especificar'}</p>
                      {lead.Nivel ? (
                        <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-100">
                          Nivel {lead.Nivel}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs italic">Nivel por definir</span>
                      )}
                    </td>

                    {/* Columna 4: Gestión (Status, Próxima Acción) */}
                    <td className="p-4 align-top">
                      <div className="mb-2">
                        <StatusSelector idLead={lead.ID_Lead} statusActual={lead.Status} />
                      </div>
                      <div className="flex items-center gap-1.5 text-xs">
                        <i className="fa-solid fa-bolt text-amber-500"></i>
                        <span className="text-slate-600 font-medium truncate max-w-[180px]" title={lead.Próxima_Acción}>
                          {lead.Próxima_Acción || 'Sin acción planificada'}
                        </span>
                      </div>
                    </td>

                    {/* Columna 5: Seguimiento (Último Contacto, Notas) */}
                    <td className="p-4 align-top max-w-[250px]">
                      <p className="text-slate-500 text-xs font-semibold mb-1">
                        Último cont: <span className="text-slate-800">{formatearFecha(lead.Último_Contacto)}</span>
                      </p>
                      <div className="text-slate-500 text-xs leading-relaxed bg-slate-50 border border-slate-100 rounded-lg p-2 line-clamp-2" title={lead.Notas}>
                        {lead.Notas || 'Sin notas registradas aún.'}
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