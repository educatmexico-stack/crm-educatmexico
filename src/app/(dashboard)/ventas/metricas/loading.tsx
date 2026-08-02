// src/app/(dashboard)/ventas/metricas/loading.tsx
import { LoadingBadge } from "@/components/LoadingBadge";

const MENSAJES = [
  "Cargando métricas de ventas...",
  "Calculando embudo de conversión...",
  "Procesando desglose por fuente...",
  "Casi listo...",
];

export default function MetricasLoading() {
  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] p-6 md:p-10 font-sans w-full rounded-tl-3xl relative" aria-busy="true">
      
      <LoadingBadge mensajes={MENSAJES} />

      <div aria-hidden="true" className="animate-pulse">
        {/* Skeleton del Botón de regreso */}
        <div className="flex items-center gap-2 mb-10">
          <div className="h-4 w-4 bg-slate-200 rounded"></div>
          <div className="h-4 w-40 bg-slate-200 rounded"></div>
        </div>

        {/* Skeleton del Header Premium */}
        <div className="mb-10">
          <div className="h-8 w-64 bg-slate-200 rounded-lg mb-4"></div>
          <div className="h-4 w-96 bg-slate-200 rounded-full"></div>
        </div>

        {/* 1. Skeletons de KPIs Principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-4">
                <div className="h-4 w-24 bg-slate-100 rounded-md"></div>
                <div className="w-8 h-8 rounded-full bg-slate-100"></div>
              </div>
              <div className="h-8 w-16 bg-slate-200 rounded-lg mb-2"></div>
              <div className="h-3 w-32 bg-slate-100 rounded-full"></div>
            </div>
          ))}
        </div>

        {/* Grid Inferior a dos columnas */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* 2. Skeleton Embudo de Ventas */}
          <div className="bg-white rounded-2xl p-7 shadow-sm border border-slate-100">
            <div className="flex items-center gap-3 mb-8">
              <div className="h-5 w-5 bg-slate-200 rounded"></div>
              <div className="h-6 w-48 bg-slate-200 rounded-md"></div>
            </div>
            <div className="space-y-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i}>
                  <div className="flex justify-between mb-2">
                    <div className="h-4 w-24 bg-slate-100 rounded-md"></div>
                    <div className="h-4 w-12 bg-slate-100 rounded-md"></div>
                  </div>
                  <div className="w-full bg-slate-50 rounded-full h-2.5">
                    <div className="bg-slate-200 h-2.5 rounded-full" style={{ width: `${100 - (i * 15)}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Skeletons de Desglose por Fuente y Curso */}
          <div className="flex flex-col gap-6">
            
            {/* Skeleton Top Fuentes */}
            <div className="bg-white rounded-2xl p-7 shadow-sm border border-slate-100 flex-1">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-5 w-5 bg-slate-200 rounded"></div>
                <div className="h-6 w-48 bg-slate-200 rounded-md"></div>
              </div>
              <div className="space-y-5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3 w-1/2">
                      <div className="w-2 h-2 rounded-full bg-slate-200"></div>
                      <div className="h-4 w-20 bg-slate-100 rounded-md"></div>
                    </div>
                    <div className="flex-1 px-4">
                      <div className="w-full bg-slate-50 rounded-full h-1.5"></div>
                    </div>
                    <div className="h-4 w-6 bg-slate-100 rounded-md"></div>
                  </div>
                ))}
              </div>
            </div>

            {/* Skeleton Interés por Cursos */}
            <div className="bg-white rounded-2xl p-7 shadow-sm border border-slate-100 flex-1">
               <div className="flex items-center gap-3 mb-6">
                <div className="h-5 w-5 bg-slate-200 rounded"></div>
                <div className="h-6 w-40 bg-slate-200 rounded-md"></div>
              </div>
              <div className="flex flex-wrap gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-8 w-24 bg-slate-100 rounded-lg"></div>
                ))}
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}