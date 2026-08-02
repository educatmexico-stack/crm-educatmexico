// src/app/(dashboard)/ventas/leads/[id]/loading.tsx
import { LoadingBadge } from "@/components/LoadingBadge";

const MENSAJES = [
  "Cargando información del lead...",
  "Consultando historial...",
  "Recuperando notas y seguimiento...",
  "Casi listo...",
];

export default function LoadingLeadDetalle() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-6 bg-slate-50 min-h-screen relative" aria-busy="true">
      
      <LoadingBadge mensajes={MENSAJES} />

      <div aria-hidden="true" className="animate-pulse">
        {/* Botones de navegación falsos */}
        <div className="mb-6 flex items-center gap-4">
          <div className="h-4 w-32 bg-slate-200 rounded-md"></div>
          <div className="h-4 w-4 bg-slate-200 rounded-md"></div>
          <div className="h-4 w-24 bg-slate-200 rounded-md"></div>
        </div>

        {/* Grid a dos columnas */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Columna Izquierda (Área de Trabajo) */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            
            {/* Skeleton Cabecera del Lead */}
            <div className="bg-slate-200 rounded-2xl p-6 h-36 flex flex-col items-center justify-center border border-slate-200">
               <div className="h-3 w-16 bg-slate-300 rounded-md mb-4"></div>
               <div className="h-8 w-64 bg-slate-300 rounded-md mb-3"></div>
               <div className="h-4 w-48 bg-slate-300 rounded-md"></div>
            </div>

            {/* Skeleton Panel Principal */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 h-64 flex flex-col justify-between">
              <div className="h-6 w-48 bg-slate-100 rounded-md mb-6"></div>
              <div className="grid grid-cols-2 gap-4">
                 <div className="h-10 w-full bg-slate-100 rounded-lg"></div>
                 <div className="h-10 w-full bg-slate-100 rounded-lg"></div>
              </div>
              <div className="h-12 w-full bg-slate-100 rounded-lg mt-4"></div>
            </div>

            {/* Skeleton Historial de Notas */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 h-48">
              <div className="h-6 w-40 bg-slate-100 rounded-md mb-4"></div>
              <div className="h-full w-full bg-slate-50 rounded-xl border border-slate-100"></div>
            </div>  

          </div>

          {/* Columna Derecha (Resumen Rápido) */}
          <div className="flex flex-col gap-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 h-[500px]">
               {/* Cabecera resumen */}
               <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                 <div className="w-10 h-10 rounded-full bg-slate-100"></div>
                 <div className="h-5 w-32 bg-slate-100 rounded-md"></div>
               </div>

               {/* Items de resumen */}
               <div className="space-y-6">
                 {[1, 2, 3, 4, 5].map((i) => (
                   <div key={i}>
                     <div className="h-3 w-20 bg-slate-100 rounded-md mb-2"></div>
                     <div className="h-5 w-full bg-slate-100 rounded-md max-w-[80%]"></div>
                   </div>
                 ))}
               </div>
               
               {/* Caja oscura inferior */}
               <div className="mt-8 bg-slate-200 rounded-xl p-5 h-32"></div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}