// src/app/(dashboard)/ventas/leads/nuevo/page.tsx
import { requirePageRole } from '@/lib/authz';
import { NuevoLeadForm } from './NuevoLeadForm';
import { BotonAtrasDinamico } from '@/components/BotonAtrasDinamico';

export default async function NuevoLeadPage() {
  await requirePageRole(['Administrador', 'Gerente_Ventas', 'Asesor']);
  return (
    <div className="max-w-3xl mx-auto py-6">
      
      {/* Botón de Retroceso Dinámico Actualizado */}
      <div className="mb-6">
        <BotonAtrasDinamico 
          labelAtras="Volver a la bandeja" 
          rutaAtras="/ventas/bandeja" 
          labelMenu="Menú de Ventas"
          rutaMenu="/ventas"
        />
      </div>

      {/* Encabezado de la sección */}
      <div className="text-center mb-8">
        <p className="text-blue-600 font-bold tracking-widest uppercase text-xs mb-3">Ventas</p>
        <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Registrar lead manual</h1>
        <p className="text-slate-500">
          Úsalo para prospectos captados presencialmente, por teléfono o fuera del formulario web.
        </p>
      </div>
      
      {/* Formulario principal */}
      <NuevoLeadForm />
    </div>
  );
}