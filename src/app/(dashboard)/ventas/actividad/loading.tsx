// src/app/(dashboard)/ventas/actividad/loading.tsx
"use client";

import { useEffect, useState } from "react";

const MENSAJES = [
  "Cargando bitácora...",
  "Consultando registros...",
  "Ordenando actividad reciente...",
  "Casi listo...",
];

export default function LoadingActividad() {
  const [mensajeIndex, setMensajeIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMensajeIndex((prev) => Math.min(prev + 1, MENSAJES.length - 1));
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] p-6 md:p-10 font-sans w-full rounded-tl-3xl relative"
      aria-busy="true"
    >
      {/* Live region accesible, oculto visualmente */}
      <div role="status" aria-live="polite" className="sr-only">
        {MENSAJES[mensajeIndex]}
      </div>

      {/* Badge flotante visible */}
      <div className="fixed bottom-6 right-6 z-50 bg-white shadow-lg border border-slate-200 rounded-full px-4 py-2 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></span>
        <span className="text-sm text-slate-600 font-medium">
          {MENSAJES[mensajeIndex]}
        </span>
      </div>

      <div aria-hidden="true" className="animate-pulse">
        {/* Skeleton del Botón Dinámico */}
        <div className="mb-6 flex items-center gap-4">
          <div className="h-4 w-32 bg-slate-200 rounded"></div>
          <div className="h-4 w-1 bg-slate-200 rounded"></div>
          <div className="h-4 w-28 bg-slate-200 rounded"></div>
        </div>

        {/* Skeleton del Título */}
        <div className="mb-10 mt-6">
          <div className="h-8 w-72 bg-slate-200 rounded-lg mb-2"></div>
          <div className="h-4 w-96 bg-slate-100 rounded-full"></div>
        </div>

        {/* Skeleton de la Bitácora (Timeline) */}
        <div className="bg-white rounded-2xl p-7 shadow-sm border border-slate-200 max-w-4xl">
          <div className="relative border-l-2 border-slate-100 ml-4 flex flex-col gap-8 pb-2">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="relative pl-6 -ml-2">
                <div className="absolute -left-[19px] top-3 w-5 h-5 rounded-full bg-slate-200 ring-4 ring-white"></div>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                  <div>
                    <div className="h-4 w-32 bg-slate-200 rounded-md mb-2"></div>
                    <div className="h-3 w-64 bg-slate-100 rounded-md"></div>
                  </div>
                  <div className="h-5 w-24 bg-slate-100 rounded-md"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}