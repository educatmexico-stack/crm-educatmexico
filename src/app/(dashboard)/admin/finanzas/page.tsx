import { requirePageRole } from '@/lib/authz';
import { getInscritosCrm } from '@/lib/crmData';
import { TablaCobranza } from './TablaCobranza';
import { BotonAtrasDinamico } from '@/components/BotonAtrasDinamico';

export default async function FinanzasPage() {
  const employee = await requirePageRole(['Administrador']);

  const inscritosRes = await getInscritosCrm(employee.name, true);
  const alumnosRaw = inscritosRes?.status === 'success' ? inscritosRes.data : [];
  const alumnosActivos = alumnosRaw.filter((a: any) => 
    String(a.Status_Alumno).trim().toLowerCase() === 'activo'
  );

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* --- BOTÓN DE NAVEGACIÓN --- */}
      <BotonAtrasDinamico 
        labelAtras="Regresar a Administración" 
        rutaAtras="/admin" 
        labelMenu="Menu Principal"
        rutaMenu="/admin"
      />

      <header className="mb-8 mt-4">
        <h1 className="text-3xl font-bold text-gray-900">Control de Cobranza</h1>
        <p className="text-gray-500">Encuentra al alumno rápidamente y registra su pago en segundos.</p>
      </header>

      <TablaCobranza alumnos={alumnosActivos} />
    </div>
  );
}