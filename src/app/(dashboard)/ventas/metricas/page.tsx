// src/app/(dashboard)/ventas/metricas/page.tsx
import { requirePageRole } from '@/lib/authz';
import { getAllLeadsByAgentCrm, getAllLeadsCrm } from '@/lib/crmData';
import { BotonAtrasDinamico } from '@/components/BotonAtrasDinamico';

export default async function MetricasPage() {
  const employee = await requirePageRole(['Administrador', 'Gerente_Ventas', 'Asesor']);
  const profile = { name: employee.name };

  // 1. Obtenemos todos los leads (incluyendo inscritos para calcular conversión real)
  const response =
    employee.role === 'Asesor'
      ? await getAllLeadsByAgentCrm(employee.name)
      : await getAllLeadsCrm();
  const leads = response?.data ?? [];

  // ============================================================================
  // LÓGICA DE MÉTRICAS (Procesamiento de datos)
  // ============================================================================
  
  const totalLeads = leads.length;
  
  // Conteo por Status
  const statusCount = leads.reduce((acc: any, lead: any) => {
    const status = lead.Status || 'Nuevo';
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {});

  const inscritos = statusCount['Inscrito'] || 0;
  const descartados = statusCount['Descartado'] || 0;
  const activos = totalLeads - inscritos - descartados;
  
  // Tasa de conversión (Inscritos / Total que no están descartados ni son completamente nuevos, o sobre el total general)
  const conversionRate = totalLeads > 0 ? Math.round((inscritos / totalLeads) * 100) : 0;

  // Conteo por Fuente
  const fuentesCount = leads.reduce((acc: any, lead: any) => {
    // Limpiamos la fuente por si viene con texto extra como "(Manual)"
    const fuenteBase = (lead.Fuente || 'Desconocida').split(' (')[0];
    acc[fuenteBase] = (acc[fuenteBase] || 0) + 1;
    return acc;
  }, {});

  // Ordenamos las fuentes de mayor a menor
  const topFuentes = Object.entries(fuentesCount)
    .sort(([, a], [, b]) => (b as number) - (a as number))
    .slice(0, 5); // Tomamos el top 5

  // Conteo por Curso
  const cursosCount = leads.reduce((acc: any, lead: any) => {
    const curso = lead.Curso || 'Sin especificar';
    acc[curso] = (acc[curso] || 0) + 1;
    return acc;
  }, {});

  const topCursos = Object.entries(cursosCount)
    .sort(([, a], [, b]) => (b as number) - (a as number));

  // ============================================================================
  // RENDERIZADO DE LA INTERFAZ
  // ============================================================================
  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] p-6 md:p-10 font-sans text-slate-800 w-full rounded-tl-3xl">
      
   {/* NUEVO BOTÓN DINÁMICO */}
<BotonAtrasDinamico 
  labelAtras="Regresar al panel" 
  rutaAtras="/ventas" 
  labelMenu="Menú de Ventas" 
  rutaMenu="/ventas" 
/>

      {/* Header Premium */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">
  Métricas de {profile?.name?.split(' ')[0] || 'Ventas'}
</h1>
        <p className="text-slate-500 font-medium">
          Analiza tu desempeño, tasas de conversión y orígenes de tus prospectos.
        </p>
      </div>

      {/* 1. KPIs Principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-500">Total de Leads</h3>
            <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center"><i className="fa-solid fa-users"></i></div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{totalLeads}</p>
          <p className="text-xs text-slate-400 mt-2">Histórico completo</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-500">Conversión Global</h3>
            <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center"><i className="fa-solid fa-chart-line"></i></div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{conversionRate}%</p>
          <p className="text-xs text-emerald-600 font-medium mt-2"><i className="fa-solid fa-arrow-trend-up"></i> {inscritos} cierres exitosos</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-500">Gestión Activa</h3>
            <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center"><i className="fa-solid fa-fire"></i></div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{activos}</p>
          <p className="text-xs text-slate-400 mt-2">En tu bandeja actual</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-500">Descartados</h3>
            <div className="w-8 h-8 rounded-full bg-red-50 text-red-600 flex items-center justify-center"><i className="fa-solid fa-xmark"></i></div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{descartados}</p>
          <p className="text-xs text-slate-400 mt-2">No mostraron interés</p>
        </div>
      </div>

      {/* Grid Inferior a dos columnas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* 2. Embudo de Ventas (Status) */}
        <div className="bg-white rounded-2xl p-7 shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <i className="fa-solid fa-filter text-slate-400"></i> Embudo de Ventas
          </h2>
          <div className="space-y-5">
            {[
              { label: 'Nuevos', value: statusCount['Nuevo'] || 0, color: 'bg-blue-500' },
              // Reemplaza la línea de 'En seguimiento' por esta:
{ 
  label: 'En seguimiento (Todos)', 
  value: (statusCount['Seguimiento1'] || 0) + (statusCount['Seguimiento2'] || 0) + (statusCount['Seguimiento3'] || 0), 
  color: 'bg-amber-500' 
},
              { label: 'Listos para inscribir', value: statusCount['Listo para inscribir'] || 0, color: 'bg-indigo-500' },
              { label: 'Inscritos (Ganados)', value: inscritos, color: 'bg-emerald-500' },
            ].map((item, idx) => {
              const porcentaje = totalLeads > 0 ? Math.round((item.value / totalLeads) * 100) : 0;
              return (
                <div key={idx}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-semibold text-slate-700">{item.label}</span>
                    <span className="text-slate-500">{item.value} ({porcentaje}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5">
                    <div className={`${item.color} h-2.5 rounded-full transition-all duration-1000`} style={{ width: `${porcentaje}%` }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Desglose por Fuente y Curso */}
        <div className="flex flex-col gap-6">
          
          {/* Top Fuentes */}
          <div className="bg-white rounded-2xl p-7 shadow-sm border border-slate-200 flex-1">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <i className="fa-solid fa-bullhorn text-slate-400"></i> Origen de Prospectos
            </h2>
            <div className="space-y-4">
              {topFuentes.map(([fuente, count], idx) => {
                const porcentaje = totalLeads > 0 ? Math.round(((count as number) / totalLeads) * 100) : 0;
                return (
                  <div key={idx} className="flex items-center justify-between">
                    <div className="flex items-center gap-3 w-1/2">
                      <div className="w-2 h-2 rounded-full bg-blue-400"></div>
                      <span className="text-sm font-medium text-slate-700 truncate">{fuente}</span>
                    </div>
                    <div className="flex-1 px-4">
                      <div className="w-full bg-slate-100 rounded-full h-1.5">
                        <div className="bg-slate-400 h-1.5 rounded-full" style={{ width: `${porcentaje}%` }}></div>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-slate-600 w-8 text-right">{count as number}</span>
                  </div>
                );
              })}
              {topFuentes.length === 0 && <p className="text-sm text-slate-500">No hay datos suficientes.</p>}
            </div>
          </div>

          {/* Interés por Curso */}
          <div className="bg-white rounded-2xl p-7 shadow-sm border border-slate-200 flex-1">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <i className="fa-solid fa-book-open text-slate-400"></i> Interés por Cursos
            </h2>
            <div className="flex flex-wrap gap-2">
              {topCursos.map(([curso, count], idx) => (
                <div key={idx} className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-700">{curso}</span>
                  <span className="text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-500 font-bold">{count as number}</span>
                </div>
              ))}
              {topCursos.length === 0 && <p className="text-sm text-slate-500">No hay datos suficientes.</p>}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}