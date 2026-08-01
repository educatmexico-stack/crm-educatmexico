// src/app/(dashboard)/ventas/actividad/loading.tsx
export default function LoadingActividad() {
  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] p-6 md:p-10 font-sans w-full rounded-tl-3xl animate-pulse">
      
      <div className="mb-6 flex items-center gap-4">
        <div className="h-4 w-32 bg-slate-200 rounded-md"></div>
        <div className="h-4 w-4 bg-slate-200 rounded-md"></div>
        <div className="h-4 w-24 bg-slate-200 rounded-md"></div>
      </div>

      <div className="mb-10 mt-6">
        <div className="h-8 w-64 bg-slate-200 rounded-lg mb-2"></div>
        <div className="h-4 w-96 bg-slate-200 rounded-full"></div>
      </div>

      <div className="bg-white rounded-2xl p-7 shadow-sm border border-slate-200 max-w-4xl">
        <div className="relative border-l-2 border-slate-100 ml-4 flex flex-col gap-8 pb-2">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div key={i} className="relative pl-6 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
              <div className="absolute -left-[11px] top-1 w-5 h-5 rounded-full bg-slate-200 ring-4 ring-white"></div>
              <div>
                <div className="h-4 w-32 bg-slate-200 rounded-md mb-2"></div>
                <div className="h-3 w-72 bg-slate-100 rounded-md"></div>
              </div>
              <div className="h-6 w-24 bg-slate-100 rounded-md"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}