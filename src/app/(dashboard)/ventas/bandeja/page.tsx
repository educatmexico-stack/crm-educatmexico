// src/app/(dashboard)/ventas/bandeja/page.tsx
import { requirePageRole } from '@/lib/authz';
import { getLeadsByAgentCrm } from '@/lib/crmData';
import { BotonAtrasDinamico } from '@/components/BotonAtrasDinamico';
import { BandejaClient } from './BandejaClient';
import Link from 'next/link';
import type { CrmLead } from '@/types/crm';

export default async function BandejaPage() {
  const employee = await requirePageRole(['Administrador', 'Gerente_Ventas', 'Asesor']);
  const response = await getLeadsByAgentCrm(employee.name);
  const leadsBrutos = response?.data ?? [];

  const leads = leadsBrutos.filter((l: CrmLead) => l.Status !== 'Inscrito');

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] p-6 md:p-10 font-sans text-slate-800 w-full rounded-tl-3xl">
      <BotonAtrasDinamico
        labelAtras="Regresar al panel"
        rutaAtras="/ventas"
        labelMenu="Menú de Ventas"
        rutaMenu="/ventas"
      />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Bandeja de Leads</h1>
          <p className="text-slate-500 font-medium">
            Gestiona los {leads.length} {leads.length === 1 ? 'prospecto activo' : 'prospectos activos'} en tu embudo.
          </p>
        </div>

        <Link
          href="/ventas/leads/nuevo"
          className="inline-flex items-center gap-2 bg-brand-dark text-white hover:bg-brand-yellow hover:text-brand-dark font-bold px-5 py-2.5 rounded-xl text-sm transition-all shadow-sm w-max"
        >
          <i className="fa-solid fa-user-plus"></i> Nuevo Lead
        </Link>
      </div>

      <BandejaClient leads={leads} />
    </div>
  );
}
