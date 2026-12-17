// src/app/(dashboard)/ventas/actividad/page.tsx
import { requirePageRole } from '@/lib/authz';
import { getLogsActividadCrm } from '@/lib/crmData';
import { BotonAtrasDinamico } from '@/components/BotonAtrasDinamico';
import type { CrmLog } from '@/types/crm';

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
  return { color: 'bg-blue-500', icon: 'fa-pen', ring: 'ring-blue-50' };
}

function formatearFechaLog(fechaStr: string) {
  if (!fechaStr) return 'Reciente';
  try {
    const partes = fechaStr.split(',');
    return partes.length > 1 ? partes[0] + ' ' + partes[1].substring(0, 6) : fechaStr;
  } catch {
    return fechaStr;
  }
}

export default async function ActividadPage() {
  const employee = await requirePageRole(['Administrador', 'Gerente_Ventas', 'Asesor']);

  const logsResponse = await getLogsActividadCrm(employee.email, employee.role, 50);
  // Aquí sí mostramos todos los logs, no solo los primeros 5
  const logs = logsResponse?.data || [];

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] p-6 md:p-10 font-sans text-slate-800 w-full rounded-tl-3xl">
      
      {/* Nuestro Botón Dinámico Confiable */}
      <BotonAtrasDinamico 
        labelAtras="Regresar al panel" 
        rutaAtras="/ventas" 
        labelMenu="Menú de Ventas"
        rutaMenu="/ventas"
      />

      <div className="mb-10 mt-6">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Bitácora de Actividad</h1>
        <p className="text-slate-500 font-medium">
          Historial completo de todas las acciones, actualizaciones y seguimientos registrados.
        </p>
      </div>

      <div className="bg-white rounded-2xl p-7 shadow-sm border border-slate-200 max-w-4xl">
        <div className="relative border-l-2 border-slate-100 ml-4 flex flex-col gap-8 pb-2">
          
          {logs.length === 0 ? (
            <div className="pl-6 text-slate-500 text-sm py-10 flex flex-col items-center justify-center text-center">
              <i className="fa-regular fa-clipboard text-4xl text-slate-300 mb-3"></i>
              <p>No hay actividad registrada en tu bitácora.</p>
            </div>
          ) : (
            logs.map((log: CrmLog, index: number) => {
              const estilo = obtenerEstiloLog(log.Descripcion);
              return (
                <div key={index} className="relative pl-6 hover:bg-slate-50 p-2 rounded-lg transition-colors -ml-2">
                  <div className={`absolute -left-[19px] top-3 w-5 h-5 rounded-full ${estilo.color} ring-4 ${estilo.ring} flex items-center justify-center`}>
                    <i className={`fa-solid ${estilo.icon} text-white text-[8px]`}></i>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">{log.Area || log.Modulo || 'Actualización'}</h4>
                      <p className="text-sm text-slate-600 mt-0.5">{log.Descripcion}</p>
                    </div>
                    <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-md whitespace-nowrap w-max">
                      <i className="fa-regular fa-clock mr-1"></i>
                      {formatearFechaLog(log.Fecha_Hora)}
                    </span>
                  </div>
                </div>
              );
            })
          )}

        </div>
      </div>
    </div>
  );
}