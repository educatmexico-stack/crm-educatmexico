// src/app/(dashboard)/academico/coordinacion/page.tsx
import { currentUser } from '@clerk/nextjs/server';
import { getTodosProfesores } from "@/lib/appsScript";

interface ProfesorConGrupos {
  profesor: string;
  username: string;
  grupos: { Grupo_ID: string; Idioma: string; Modulo: number }[];
}

export default async function CoordinatorDashboard() {
  // 1. Obtenemos el usuario de Clerk en lugar de recibirlo por props
  const user = await currentUser();
  const email = user?.emailAddresses[0]?.emailAddress ?? '';

  // 2. Ejecutamos la petición
  const response = await getTodosProfesores(email);
  const profesores: ProfesorConGrupos[] = response?.data ?? [];
  const gruposSinProfesor = 0; // pendiente: calcular cuando exista endpoint de grupos totales

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Coordinación Académica</h1>
        <p className="text-gray-500">Gestión de profesores y grupos</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Profesores Activos</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">{profesores.length}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Grupos Sin Profesor</h3>
          <p className="text-3xl font-bold text-red-600 mt-2">{gruposSinProfesor}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Evaluaciones Mensuales</h3>
          <p className="text-3xl font-bold text-orange-600 mt-2">Pendiente</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
            <tr>
              <th className="p-4">Profesor</th>
              <th className="p-4">Grupos asignados</th>
            </tr>
          </thead>
          <tbody>
            {profesores.map((p) => (
              <tr key={p.username} className="border-t border-gray-100">
                <td className="p-4 text-gray-900">{p.profesor}</td>
                <td className="p-4 text-gray-500">
                  {p.grupos.map((g) => `${g.Idioma} M${g.Modulo}`).join(", ") || "Sin grupos"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}