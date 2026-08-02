// src/app/(dashboard)/ventas/leads/nuevo/loading.tsx
import { LoadingBadge } from "@/components/LoadingBadge";

const MENSAJES = [
  "Preparando formulario...",
  "Cargando catálogos y opciones...",
  "Casi listo...",
];

export default function LoadingNuevoLead() {
  return (
    <div className="max-w-3xl mx-auto py-6 relative" aria-busy="true">
      
      <LoadingBadge mensajes={MENSAJES} />

      <div aria-hidden="true" className="animate-pulse">
        {/* Skeleton Botones de navegación */}
        <div className="mb-6 flex items-center gap-4">
          <div className="h-4 w-32 bg-slate-200 rounded-md"></div>
          <div className="h-4 w-4 bg-slate-200 rounded-md"></div>
          <div className="h-4 w-24 bg-slate-200 rounded-md"></div>
        </div>

        {/* Skeleton Encabezado de la sección */}
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="h-3 w-16 bg-blue-200 rounded-md mb-4"></div>
          <div className="h-8 w-64 bg-slate-200 rounded-lg mb-3"></div>
          <div className="h-4 w-96 bg-slate-100 rounded-full"></div>
        </div>
        
        {/* Skeleton Formulario principal */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
          {/* Simulación de campos en Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="h-12 bg-slate-50 border border-slate-100 rounded-xl"></div>
            <div className="h-12 bg-slate-50 border border-slate-100 rounded-xl"></div>
            <div className="h-12 bg-slate-50 border border-slate-100 rounded-xl"></div>
            <div className="h-12 bg-slate-50 border border-slate-100 rounded-xl"></div>
          </div>
          
          {/* Campo de notas (más alto) */}
          <div className="h-24 bg-slate-50 border border-slate-100 rounded-xl mb-6"></div>
          
          {/* Botón de envío */}
          <div className="h-12 w-full bg-slate-200 rounded-xl mt-4"></div>
        </div>

      </div>
    </div>
  );
}