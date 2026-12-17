// src/app/(dashboard)/ventas/inscritos/page.tsx
import { requirePageRole } from '@/lib/authz';
import { BotonAtrasDinamico } from '@/components/BotonAtrasDinamico';
import { getInscritosCrm } from '@/lib/crmData';
import { InscritosClient } from './InscritosClient';

export default async function InscritosPage() {
  const employee = await requirePageRole(['Administrador', 'Gerente_Ventas', 'Asesor']);
  const esAdmin = employee.role === 'Administrador' || employee.role === 'Gerente_Ventas';

  const response = await getInscritosCrm(employee.name, esAdmin);
  const inscritos = response?.data ?? [];

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] p-6 md:p-10 font-sans text-slate-800 w-full rounded-tl-3xl">
      <BotonAtrasDinamico
        labelAtras="Regresar al panel"
        rutaAtras="/ventas"
        labelMenu="Menú de Ventas"
        rutaMenu="/ventas"
      />

      <div className="mb-8 mt-6">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Alumnos Inscritos</h1>
        <p className="text-slate-500 font-medium">
          Historial de tus cierres exitosos. Tienes {inscritos.length} {inscritos.length === 1 ? 'alumno activo' : 'alumnos activos'}.
        </p>
      </div>

      <InscritosClient inscritos={inscritos} esAdmin={esAdmin} />
    </div>
  );
}
