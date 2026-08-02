// src/app/(dashboard)/ventas/inscritos/loading.tsx
import { LoadingBadge } from "@/components/LoadingBadge";

const MENSAJES = [
  "Cargando alumnos inscritos...",
  "Consultando inscripciones...",
  "Verificando estatus de pago...",
  "Casi listo...",
];

export default function LoadingInscritos() {
  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] p-6 md:p-10 font-sans w-full rounded-tl-3xl relative" aria-busy="true">
      
      <LoadingBadge mensajes={MENSAJES} />

      <div aria-hidden="true" className="animate-pulse">
        {/* Skeleton del Botón de regreso */}
        <div className="flex items-center gap-4 mb-10">
          <div className="h-4 w-32 bg-slate-200 rounded-md"></div>
          <div className="h-4 w-4 bg-slate-200 rounded-md"></div>
          <div className="h-4 w-24 bg-slate-200 rounded-md"></div>
        </div>

        {/* Skeleton del Header */}
        <div className="mb-10 mt-6">
          <div className="h-8 w-64 bg-slate-200 rounded-lg mb-4"></div>
          <div className="h-4 w-96 bg-slate-200 rounded-full"></div>
        </div>

        {/* Skeleton de la Tabla */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse min-w-[1000px]">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <th key={i} className="p-4">
                      <div className="h-3 w-20 bg-slate-200 rounded-full"></div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[1, 2, 3, 4, 5].map((i) => (
                  <tr key={i}>
                    <td className="p-4 align-middle">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex-shrink-0"></div>
                        <div className="min-w-0">
                          <div className="h-4 w-32 bg-slate-200 rounded-md mb-2"></div>
                          <div className="h-3 w-16 bg-slate-100 rounded-md"></div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 align-middle">
                      <div className="h-4 w-24 bg-slate-200 rounded-md mb-2"></div>
                      <div className="h-3 w-12 bg-slate-100 rounded-md"></div>
                    </td>
                    <td className="p-4 align-middle">
                      <div className="h-4 w-28 bg-slate-200 rounded-md"></div>
                    </td>
                    <td className="p-4 align-middle">
                      <div className="h-6 w-20 bg-slate-100 rounded-full"></div>
                    </td>
                    <td className="p-4 align-middle text-right">
                      <div className="flex justify-end">
                        <div className="h-8 w-32 bg-slate-100 rounded-lg"></div>
                      </div>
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