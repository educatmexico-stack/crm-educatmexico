// src/app/(dashboard)/ventas/metricas/page.tsx
import { requirePageRole } from '@/lib/authz';
import { getAllLeadsByAgentCrm, getAllLeadsCrm, getAllAsesoresCrm } from '@/lib/crmData';
import { BotonAtrasDinamico } from '@/components/BotonAtrasDinamico';
import { MetricasClient } from './MetricasClient';

export default async function MetricasPage() {
  const employee = await requirePageRole(['Administrador', 'Gerente_Ventas', 'Asesor']);
  const esGerencia = employee.role === 'Administrador' || employee.role === 'Gerente_Ventas';

  const [response, asesoresRes] = await Promise.all([
    employee.role === 'Asesor'
      ? getAllLeadsByAgentCrm(employee.name)
      : getAllLeadsCrm(),
    esGerencia ? getAllAsesoresCrm() : Promise.resolve({ data: [] }),
  ]);

  const leads = response?.data ?? [];
  const asesores = asesoresRes?.data ?? [];

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] p-6 md:p-10 font-sans text-slate-800 w-full rounded-tl-3xl">
      <BotonAtrasDinamico
        labelAtras="Regresar al panel"
        rutaAtras="/ventas"
        labelMenu="Menú de Ventas"
        rutaMenu="/ventas"
      />

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">
          Métricas de {employee.name?.split(' ')[0] || 'Ventas'}
        </h1>
        <p className="text-slate-500 font-medium">
          Analiza tu desempeño, tasas de conversión y orígenes de tus prospectos.
        </p>
      </div>

      <MetricasClient leads={leads} asesores={asesores} esGerencia={esGerencia} />
    </div>
  );
}
