// src/app/(dashboard)/ventas/equipo/page.tsx
import { requirePageRole } from '@/lib/authz';
import { getAllLeadsCrm, getAllAsesoresCrm } from '@/lib/crmData';
import { BotonAtrasDinamico } from '@/components/BotonAtrasDinamico';
import { EquipoClient } from './EquipoClient';

export default async function EquipoPage() {
  await requirePageRole(['Administrador', 'Gerente_Ventas']);

  const [leadsResponse, asesoresResponse] = await Promise.all([
    getAllLeadsCrm(),
    getAllAsesoresCrm(),
  ]);

  const leads = leadsResponse?.data ?? [];
  const asesores = asesoresResponse?.data ?? [];

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] p-6 md:p-10 font-sans text-slate-800 w-full rounded-tl-3xl">
      <BotonAtrasDinamico
        labelAtras="Regresar al panel"
        rutaAtras="/ventas"
        labelMenu="Menú de Ventas"
        rutaMenu="/ventas"
      />

      <div className="mb-8 mt-2">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Panel del Equipo</h1>
        <p className="text-slate-500 font-medium">
          Gerencia de Ventas. Monitorea y reasigna los prospectos de tu equipo.
        </p>
      </div>

      <EquipoClient leads={leads} asesores={asesores} />
    </div>
  );
}
