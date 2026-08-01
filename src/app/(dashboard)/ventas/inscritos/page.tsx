// src/app/(dashboard)/ventas/inscritos/page.tsx
import { currentUser } from '@clerk/nextjs/server';
import { BotonAtrasDinamico } from '@/components/BotonAtrasDinamico';
import { getInscritos } from '@/lib/appsScript';
import { RegenerarBookletButton } from '@/components/RegenerarBookletButton';

function iniciales(nombre: string, apellido: string) {
  return `${nombre?.[0] || ''}${apellido?.[0] || ''}`.toUpperCase();
}

function formatearFecha(cadenaFecha: string) {
  if (!cadenaFecha) return '—';
  try {
    const fecha = new Date(cadenaFecha);
    if (isNaN(fecha.getTime())) return cadenaFecha; 
    return fecha.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch (error) {
    return cadenaFecha;
  }
}

export default async function InscritosPage() {
  const user = await currentUser();
  const email = user?.emailAddresses[0]?.emailAddress ?? '';
  const rol = (user?.publicMetadata?.rol as string) || 'Asesor';
  const esAdmin = rol === 'Administrador' || rol === 'Gerente_Ventas';

  const response = await getInscritos(email, esAdmin);
  const inscritos = response?.data ?? [];

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] p-6 md:p-10 font-sans text-slate-800 w-full rounded-tl-3xl">
      
      {/* Botón Dinámico Actualizado con ruteo estricto */}
      <BotonAtrasDinamico 
        labelAtras="Regresar al panel" 
        rutaAtras="/ventas" 
        labelMenu="Menú de Ventas"
        rutaMenu="/ventas"
      />

      <div className="mb-10 mt-6">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Alumnos Inscritos</h1>
        <p className="text-slate-500 font-medium">
          Historial de tus cierres exitosos. Tienes {inscritos.length} {inscritos.length === 1 ? 'alumno activo' : 'alumnos activos'}.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {inscritos.length === 0 ? (
          <div className="px-6 py-20 text-center flex flex-col items-center justify-center bg-slate-50">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mb-4 border border-slate-200 shadow-sm">
              <i className="fa-regular fa-folder-open text-4xl text-slate-300"></i>
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-1">Sin inscripciones aún</h3>
            <p className="text-slate-500 text-sm">Aún no tienes alumnos inscritos. ¡Tus próximos cierres aparecerán aquí!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse min-w-[1000px]">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Alumno</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Curso y Módulo</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Fecha de Inscripción</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">{esAdmin ? 'Asesor' : 'Status'}</th>
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inscritos.map((alumno: any, i: number) => {
                  const nombre = alumno.Nombre || '';
                  const apellido = alumno.Apellido || alumno.Apellidos || '';
                  const idAlumno = alumno.ID_Alumno || alumno.IDAlumno;
                  
                  // SOLUCIÓN: Agregamos Idioma y Programa a la cadena de fallbacks
                  const curso = alumno.Interes || alumno.Curso || alumno.Idioma || alumno.Programa || 'Sin especificar';

                  return (
                    <tr key={idAlumno || i} className="hover:bg-slate-50 transition-colors duration-200 group">
                      <td className="p-4 align-middle">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-xs font-bold text-emerald-600 flex-shrink-0 group-hover:bg-emerald-100 transition-colors mt-0.5">
                            {iniciales(nombre, apellido)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-slate-800 font-bold group-hover:text-emerald-600 transition-colors truncate">
                              {nombre} {apellido}
                            </p>
                            <p className="text-slate-400 text-xs font-medium font-mono mt-0.5">ID: {idAlumno}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 align-middle">
                        <p className="text-slate-800 font-bold text-sm mb-1">{curso}</p>
                        {alumno.Modulo ? (
                          <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-100">
                            {alumno.Modulo}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-xs italic">Módulo por definir</span>
                        )}
                      </td>
                      <td className="p-4 align-middle">
                        <p className="text-slate-800 font-semibold text-sm mb-1">
                          <i className="fa-regular fa-calendar text-slate-400 mr-1.5"></i>
                          {formatearFecha(alumno.Fecha_Inscripcion || alumno.FechaInscripcion)}
                        </p>
                      </td>
                      <td className="p-4 align-middle">
                        {esAdmin ? (
                          <div className="flex items-center gap-1.5 text-sm">
                            <i className="fa-regular fa-user text-slate-400"></i>
                            <span className="text-slate-600 font-medium truncate max-w-[180px]" title={alumno.Asesor_Asignado}>
                              {alumno.Asesor_Asignado || 'Sin asignar'}
                            </span>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                            {alumno.Status_Alumno || alumno.StatusAlumno || 'Activo'}
                          </span>
                        )}
                      </td>
                      <td className="p-4 align-middle text-right">
                        <RegenerarBookletButton idAlumno={idAlumno} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}