import { requirePageRole } from '@/lib/authz';
import { getHistorialPagosCrm, getInscritosCrm } from '@/lib/crmData';
import { TablaCobranza } from './TablaCobranza';
import { BotonAtrasDinamico } from '@/components/BotonAtrasDinamico';
import type { CrmStudent } from '@/types/crm';

export default async function FinanzasPage() {
  const employee = await requirePageRole(['Administrador']);

  const [inscritosRes, pagosRes] = await Promise.all([
    getInscritosCrm(employee.name, true),
    getHistorialPagosCrm(),
  ]);

  const alumnosRaw: CrmStudent[] = inscritosRes?.status === 'success' ? inscritosRes.data : [];
  const alumnosActivos = alumnosRaw.filter(
    (a: CrmStudent) => String(a.Status_Alumno).trim().toLowerCase() === 'activo'
  );
  const pagos = pagosRes?.status === 'success' ? pagosRes.data : [];

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      <BotonAtrasDinamico
        labelAtras="Regresar a Administración"
        rutaAtras="/admin"
        labelMenu="Menu Principal"
        rutaMenu="/admin"
      />

      <header className="mb-8 mt-4">
        <h1 className="text-3xl font-bold text-slate-900">Control de Cobranza</h1>
        <p className="text-slate-500 font-medium">
          Registra pagos de alumnos activos y consulta el historial de transacciones.
        </p>
      </header>

      <TablaCobranza alumnos={alumnosActivos} pagos={pagos} />
    </div>
  );
}
