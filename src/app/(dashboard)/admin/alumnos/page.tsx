import { requirePageRole } from '@/lib/authz';
import { obtenerDirectorioAlumnos } from '../actions';
import { BotonAtrasDinamico } from '@/components/BotonAtrasDinamico';
import { DirectorioClient } from './DirectorioClient';

export default async function DirectorioAlumnosPage() {
  await requirePageRole(['Administrador', 'Coordinador_Academico']);

  // 2. Extraer toda la base de datos de alumnos
  const res = await obtenerDirectorioAlumnos();
  const alumnos = res?.status === 'success' ? res.data : [];

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] p-6 md:p-10 font-sans text-slate-800 w-full rounded-tl-3xl">
      <BotonAtrasDinamico 
        labelAtras="Regresar a Administración" 
        rutaAtras="/admin" 
        labelMenu="Menu Principal"
        rutaMenu="/admin"
      />

      <header className="mb-8 mt-4">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Directorio Estudiantil</h1>
        <p className="text-slate-500 font-medium">Control operativo, excepciones y estatus de toda la matrícula.</p>
      </header>

      {/* El componente interactivo hace la magia de UX */}
      <DirectorioClient alumnos={alumnos} />
    </div>
  );
}