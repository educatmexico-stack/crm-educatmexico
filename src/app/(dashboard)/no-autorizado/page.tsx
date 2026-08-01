// src/app/(dashboard)/no-autorizado/page.tsx
import Link from 'next/link';

export default function NoAutorizadoPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] p-6 text-center bg-[#F8FAFC] w-full rounded-tl-3xl">
      
      <div className="w-24 h-24 bg-red-50 text-red-500 rounded-full flex items-center justify-center text-4xl mb-6 shadow-sm border border-red-100">
        <i className="fa-solid fa-lock"></i>
      </div>
      
      <h1 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
        Acceso Restringido
      </h1>
      
      <p className="text-slate-500 mb-8 max-w-md text-base">
        Tu perfil actual no tiene los permisos necesarios para visualizar esta sección. Si crees que esto es un error, por favor contacta a la administracion.
      </p>
      
      <Link 
        href="/ventas" 
        className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-[0_2px_10px_-3px_rgba(37,99,235,0.5)] hover:shadow-lg hover:-translate-y-0.5"
      >
        Regresar a lugar seguro
      </Link>
      
    </div>
  );
}