// src/app/(dashboard)/ventas/bandeja/loading.tsx
import { LoadingBadge } from "@/components/LoadingBadge";

const MENSAJES = [
  "Cargando bandeja de leads...",
  "Consultando prospectos...",
  "Organizando por prioridad...",
  "Casi listo...",
];

export default function LoadingBandeja() {
  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] p-6 md:p-10 font-sans w-full rounded-tl-3xl relative" aria-busy="true">
      
      <LoadingBadge mensajes={MENSAJES} />

      <div aria-hidden="true" className="animate-pulse">
        {/* Botón de regreso fantasma */}
        <div className="w-48 h-8 bg-slate-200 rounded-lg mb-10"></div>

        {/* Header fantasma */}
        <div className="mb-10">
          <div className="w-64 h-8 bg-slate-300 rounded-lg mb-4"></div>
          <div className="w-96 h-4 bg-slate-200 rounded-lg"></div>
        </div>

        {/* Tabla fantasma */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse min-w-[1000px]">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <th key={i} className="p-4">
                      <div className="w-24 h-4 bg-slate-200 rounded"></div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[1, 2, 3, 4, 5].map((row) => (
                  <tr key={row}>
                    <td className="p-4 flex gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-200 flex-shrink-0"></div>
                      <div className="space-y-2 flex-1">
                        <div className="w-32 h-4 bg-slate-200 rounded"></div>
                        <div className="w-20 h-3 bg-slate-100 rounded"></div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="space-y-2">
                        <div className="w-24 h-4 bg-slate-200 rounded"></div>
                        <div className="w-20 h-3 bg-slate-100 rounded"></div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="w-28 h-4 bg-slate-200 rounded mb-2"></div>
                      <div className="w-16 h-4 bg-slate-100 rounded-md"></div>
                    </td>
                    <td className="p-4">
                      <div className="w-32 h-8 bg-slate-200 rounded-lg mb-2"></div>
                      <div className="w-40 h-3 bg-slate-100 rounded"></div>
                    </td>
                    <td className="p-4">
                      <div className="w-24 h-3 bg-slate-200 rounded mb-2"></div>
                      <div className="w-full h-10 bg-slate-100 rounded-lg"></div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}