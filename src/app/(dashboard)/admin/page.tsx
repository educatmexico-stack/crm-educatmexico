import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { hasPermission } from '@/lib/roles';

// CORRECCIÓN 1: Agregar 'async' aquí
export default async function AdminDashboard() { 
  const user = await currentUser();
  
  const role = (user?.publicMetadata?.role as string) || '';

  // CORRECCIÓN 2: Verificar permiso de Administrador ("*")
  if (!hasPermission(role, "*")) {
    redirect('/no-autorizado');
  }
  
  return (
    <div className="p-8 max-w-7xl mx-auto">
      <header className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">God Mode - Administración</h1>
          <p className="text-gray-500">Control total del ecosistema EducaT</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-gray-900 p-6 rounded-xl text-white shadow-sm">
          <h3 className="text-sm font-medium text-gray-400">Ingresos (Mes)</h3>
          <p className="text-2xl font-bold mt-2">$142,500 MXN</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Matrícula Activa</h3>
          <p className="text-2xl font-bold text-gray-900 mt-2">340 Alumnos</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Empleados Sistema</h3>
          <p className="text-2xl font-bold text-gray-900 mt-2">25</p>
        </div>
        <div className="bg-green-50 p-6 rounded-xl border border-green-200">
          <h3 className="text-sm font-medium text-green-800">God Mode Sync</h3>
          <p className="text-green-600 font-medium mt-2">Online</p>
        </div>
      </div>
    </div>
  );
}