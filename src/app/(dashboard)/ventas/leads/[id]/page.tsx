// src/app/(dashboard)/ventas/leads/[id]/page.tsx
import { requirePageRole } from '@/lib/authz';
import { getLeadByIdCrm, getPlanesPorCursoCrm } from '@/lib/crmData';
import { NotaForm } from './NotaForm';
import { BotonAtrasDinamico } from '@/components/BotonAtrasDinamico'; // NUEVO IMPORT
import { LeadStatusPanel } from './LeadStatusPanel';
import { LeadBrochureActions } from '@/components/LeadBrochureActions';
import { ProximaAccionForm } from './ProximaAccionForm';
import type { CrmLeadNote } from '@/types/crm'; 

export default async function LeadDetallePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const employee = await requirePageRole(['Administrador', 'Gerente_Ventas', 'Asesor']);

  const response = await getLeadByIdCrm(id, employee.role, employee.name);
  const lead = response?.data;

  if (!lead) {
    return (
      <div className="flex justify-center mt-20">
        <p className="text-slate-500 bg-white px-6 py-4 rounded-xl shadow-sm border border-slate-200">
          Lead no encontrado o sin acceso.
        </p>
      </div>
    );
  }

  // Obtenemos los planes específicos para el curso del lead
  const planesResponse = await getPlanesPorCursoCrm(lead.Curso);
  const planesDisponibles = planesResponse?.data || [];
  
  const telefonoSeguro = String(lead.Teléfono || lead.Telefono || '');

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 bg-slate-50 min-h-screen">
      <div className="mb-6 flex items-center justify-between">
         {/* NUEVO BOTON DINÁMICO */}
         <BotonAtrasDinamico 
            labelAtras="Volver a la bandeja" 
            rutaAtras="/ventas/bandeja" 
            labelMenu="Menú de Ventas" 
            rutaMenu="/ventas" 
         />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Columna Izquierda: Área de Trabajo (Ocupa 2/3) */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* Cabecera del Lead */}
          <div className="bg-brand-dark rounded-2xl p-6 shadow-sm border border-slate-200 text-center relative overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-1 bg-brand-yellow"></div>
             <p className="text-brand-yellow text-xs font-bold tracking-widest uppercase mb-2">Ventas</p>
             <h1 className="text-3xl font-bold text-white mb-2">
               {lead.Nombre} {lead.Apellido}
             </h1>
             <p className="text-slate-300 text-sm">
               {lead.Correo} <span className="mx-2 text-slate-500">•</span> {telefonoSeguro}
             </p>
          </div>

          {/* Panel Principal */}
          <LeadStatusPanel
            idLead={lead.ID_Lead}
            statusInicial={lead.Status || 'Nuevo'}
            linkInicial={lead.Link_Inscripcion}
            planesDisponibles={planesDisponibles}
            nivelAlumno={lead.Nivel}
            cursoInteres={lead.Curso}
          />

          {/* Próxima Acción */}
          <ProximaAccionForm idLead={lead.ID_Lead} accionInicial={lead.Próxima_Acción || ''} />

          {/* Historial de Notas */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <i className="fa-regular fa-clipboard text-slate-400"></i>
              Historial de notas
            </h3>
            {Array.isArray(lead.notesList) && lead.notesList.length > 0 ? (
              <div className="relative border-l-2 border-slate-100 ml-3 pl-5 space-y-4 max-h-72 overflow-y-auto pr-2">
                {lead.notesList.map((nota: CrmLeadNote) => {
                  const fecha = nota.createdAt
                    ? new Date(nota.createdAt).toLocaleString('es-MX', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '';
                  return (
                    <div key={nota.id} className="relative bg-slate-50 border border-slate-100 rounded-xl p-3.5">
                      <span className="absolute -left-[27px] top-4 w-3 h-3 rounded-full bg-blue-500 ring-4 ring-white"></span>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-bold text-slate-800">
                          {nota.authorName || nota.authorEmail || 'Asesor'}
                        </span>
                        <span className="text-[11px] font-medium text-slate-400">{fecha}</span>
                      </div>
                      <p className="text-sm text-slate-600 whitespace-pre-wrap">{nota.text}</p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 max-h-60 overflow-y-auto">
                <pre className="text-slate-600 text-sm whitespace-pre-wrap font-sans">
                  {lead.Notas || 'Sin notas registradas.'}
                </pre>
              </div>
            )}
          </div>  
          
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Documentos del lead</h3>
            <LeadBrochureActions idLead={lead.ID_Lead} />
          </div>

          {/* Formulario de Notas */}
          <NotaForm idLead={lead.ID_Lead} />

        </div>

        {/* Columna Derecha: Resumen Rápido (Ocupa 1/3) */}
        <div className="flex flex-col gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sticky top-6">
             <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
               <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                 <i className="fa-regular fa-user"></i>
               </div>
               <h3 className="text-lg font-semibold text-slate-800">Resumen del lead</h3>
             </div>

             <div className="space-y-5">
               <div>
                 <p className="text-xs text-slate-400 mb-1">Fuente de origen</p>
                 <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                   <i className="fa-solid fa-bullhorn text-slate-400"></i>
                   {lead.Fuente || 'Desconocida'}
                 </span>
               </div>

               <div>
                 <p className="text-xs text-slate-400 mb-1">Curso</p>
                 <p className="text-sm font-semibold text-slate-800">{lead.Curso}</p>
               </div>
               
               {lead.Nivel && (
                 <div>
                   <p className="text-xs text-slate-400 mb-1">Nivel asignado</p>
                   <span className="inline-block px-3 py-1 rounded-md text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                     {lead.Nivel}
                   </span>
                 </div>
               )}
               
               <div>
                 <p className="text-xs text-slate-400 mb-1">Status actual</p>
                 <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-brand-yellow/10 text-yellow-700 border border-brand-yellow/20">
                   {lead.Status || 'Nuevo'}
                 </span>
               </div>

               <div>
                 <p className="text-xs text-slate-400 mb-1">Contacto</p>
                 <div className="flex items-center gap-2 text-sm text-slate-600 mb-2">
                   <i className="fa-regular fa-envelope text-slate-400 w-4"></i>
                   <a href={`mailto:${lead.Correo}`} className="hover:text-blue-600 truncate">{lead.Correo}</a>
                 </div>
                 <div className="flex items-center gap-2 text-sm text-slate-600">
                   <i className="fa-solid fa-phone text-slate-400 w-4"></i>
                   <a href={`https://wa.me/${telefonoSeguro.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="hover:text-green-600">
                     {telefonoSeguro}
                   </a>
                 </div>
               </div>

               <div className="mt-8 bg-slate-800 rounded-xl p-5 text-white">
                 <div className="flex items-center gap-3 mb-3">
                   <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center">
                     <i className="fa-solid fa-paper-plane text-xs"></i>
                   </div>
                   <p className="font-semibold text-sm">Siguiente paso</p>
                 </div>
                 <p className="text-xs text-slate-300 mb-4">
                   {lead.Status === 'Listo para inscribir' 
                     ? 'Genera el link de inscripción con la información seleccionada y envíaselo al lead.' 
                     : 'Continúa el seguimiento hasta que el alumno esté listo para inscribirse.'}
                 </p>
               </div>
             </div>
          </div>
        </div>

      </div>
    </div>
  );
}