// src/app/(dashboard)/loading.tsx
import { LoadingBadge } from "@/components/LoadingBadge";

const MENSAJES = [
  "Cargando tu panel...",
  "Consultando tu perfil...",
  "Sincronizando actividad reciente...",
  "Casi listo...",
];

export default function LoadingDashboardHome() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 font-sans relative" aria-busy="true">
      
      <LoadingBadge mensajes={MENSAJES} />

      <div aria-hidden="true" className="animate-pulse">
        {/* Skeleton Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <div className="h-9 w-72 bg-slate-200 rounded-lg mb-3"></div>
            <div className="h-4 w-56 bg-slate-100 rounded-full"></div>
          </div>
          <div className="hidden md:block">
            <div className="h-10 w-48 bg-white border border-slate-200 rounded-xl"></div>
          </div>
        </div>

        {/* Grid Superior */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
          
          {/* Skeleton Hero Card */}
          <div className="xl:col-span-2 bg-slate-100 border border-slate-200 rounded-2xl p-8 h-64 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-slate-200 mb-4"></div>
              <div className="h-7 w-52 bg-slate-200 rounded-lg mb-3"></div>
              <div className="h-4 w-full max-w-md bg-slate-200 rounded-full mb-2"></div>
              <div className="h-4 w-3/4 max-w-md bg-slate-200 rounded-full"></div>
            </div>
            <div className="h-11 w-40 bg-slate-200 rounded-xl"></div>
          </div>

          {/* Skeleton Estado del Sistema */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm h-64 flex flex-col justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100"></div>
              <div className="h-4 w-32 bg-slate-100 rounded-md"></div>
            </div>
            <div>
              <div className="h-6 w-24 bg-slate-200 rounded-md mb-2"></div>
              <div className="h-3 w-40 bg-slate-100 rounded-md mb-3"></div>
              <div className="h-6 w-48 bg-slate-100 rounded-md"></div>
            </div>
          </div>

          {/* Skeleton Tu Cuenta */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm h-64 flex flex-col justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100"></div>
              <div className="h-4 w-24 bg-slate-100 rounded-md"></div>
            </div>
            <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
              <div className="w-10 h-10 rounded-full bg-slate-200"></div>
              <div className="flex-1">
                <div className="h-4 w-24 bg-slate-200 rounded-md mb-2"></div>
                <div className="h-3 w-32 bg-slate-100 rounded-md"></div>
              </div>
            </div>
          </div>

        </div>

        {/* Grid Inferior */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Skeleton Actividad Reciente */}
          <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="h-5 w-40 bg-slate-200 rounded-md"></div>
              <div className="w-8 h-8 rounded-full bg-slate-100"></div>
            </div>
            <div className="flex flex-col gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl border border-slate-50 gap-3">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex-shrink-0"></div>
                    <div>
                      <div className="h-4 w-32 bg-slate-200 rounded-md mb-2"></div>
                      <div className="h-3 w-48 bg-slate-100 rounded-md"></div>
                    </div>
                  </div>
                  <div className="h-5 w-16 bg-slate-100 rounded-md hidden sm:block"></div>
                </div>
              ))}
            </div>
          </div>

          {/* Skeleton Acciones Rápidas */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <div className="h-5 w-40 bg-slate-200 rounded-md mb-6"></div>
            <div className="flex flex-col gap-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 w-full bg-slate-50 border border-slate-100 rounded-xl"></div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}