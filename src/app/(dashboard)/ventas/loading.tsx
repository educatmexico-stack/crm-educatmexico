"use client";

import { useEffect, useState } from "react";

const MENSAJES = [
  "Cargando panel de ventas...",
  "Conectando con la base de datos...",
  "Sincronizando información...",
  "Casi listo...",
];

export default function LoadingVentasDashboard() {
  const [mensajeIndex, setMensajeIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMensajeIndex((prev) => Math.min(prev + 1, MENSAJES.length - 1));
    }, 2500);
    return () => clearInterval(interval);
  }, []);


  return (
     <div
      className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] p-6 md:p-10 font-sans w-full rounded-tl-3xl animate-pulse relative"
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

      <div aria-hidden="true">

      {/* Skeleton del Botón de Retroceso */}
      <div className="mb-6">
        <div className="h-4 w-40 bg-slate-200 rounded"></div>
      </div>

      {/* Skeleton del Header Premium */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <div className="h-8 w-64 bg-slate-200 rounded-lg mb-2"></div>
          <div className="h-4 w-80 bg-slate-200 rounded-full"></div>
        </div>
        <div className="h-10 w-40 bg-white border border-slate-200 rounded-xl"></div>
      </div>

      {/* Grid de Tarjetas Superiores */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-slate-200 rounded-2xl p-6 h-40 flex flex-col justify-between">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-2xl bg-slate-300"></div>
              <div>
                <div className="h-4 w-24 bg-slate-300 rounded-md mb-2"></div>
                <div className="h-8 w-12 bg-slate-300 rounded-lg"></div>
              </div>
            </div>
            <div className="h-3 w-48 bg-slate-300 rounded-full"></div>
          </div>
        ))}
      </div>

      {/* Grid Inferior: Timeline y Acciones Rápidas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Skeleton Actividad Reciente */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-7 shadow-sm border border-slate-100 h-96">
          <div className="h-6 w-40 bg-slate-200 rounded-md mb-8"></div>
          <div className="relative border-l-2 border-slate-100 ml-4 flex flex-col gap-8 pb-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="relative pl-6 flex justify-between">
                <div className="absolute -left-[11px] top-1 w-5 h-5 rounded-full bg-slate-200 ring-4 ring-white"></div>
                <div>
                  <div className="h-4 w-32 bg-slate-200 rounded-md mb-2"></div>
                  <div className="h-3 w-64 bg-slate-100 rounded-md"></div>
                </div>
                <div className="h-3 w-20 bg-slate-100 rounded-md"></div>
              </div>
            ))}
          </div>
        </div>

        {/* Skeleton Acciones Rápidas */}
        <div className="bg-white rounded-2xl p-7 shadow-sm border border-slate-100 h-96">
          <div className="h-6 w-40 bg-slate-200 rounded-md mb-6"></div>
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-slate-50 border border-slate-100 rounded-xl"></div>
            ))}
          </div>
        </div>
        
      </div>
    </div>
    </div>
  );
}