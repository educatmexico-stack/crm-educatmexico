// src/app/(dashboard)/layout.tsx
import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { UserButton, SignOutButton } from '@clerk/nextjs';
import { getEmployeeProfile } from '@/lib/appsScript';
import Image from 'next/image'; // 1. Importamos el componente Image de Next.js

const ROLE_LABELS: Record<string, string> = {
  Administrador: 'Administración',
  Gerente_Ventas: 'Gerencia de Ventas',
  Asesor: 'Ventas',
  Coordinador_Academico: 'Coordinación Académica',
  Profesor: 'Profesor',
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  if (!user) redirect('/sign-in');

  const email = user.emailAddresses[0]?.emailAddress ?? '';
  const profile = await getEmployeeProfile(email);

  // Pantalla de acceso denegado (Modo Claro)
  if (!profile || profile.role === 'No Registrado') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 font-sans">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md text-center p-8 transition-all duration-300">
          <div className="inline-block bg-red-50 border border-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-semibold tracking-wide mb-6">
            Acceso restringido
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-3">Sin permisos asignados</h1>
          <p className="text-slate-600 text-base mb-6 leading-relaxed">
            Tu cuenta <span className="text-blue-600 font-medium">{email}</span> no está registrada en el sistema o no tiene un rol asignado. Por favor, contacta a administración para obtener acceso.
          </p>
          <p className="text-sm text-slate-500">Contacta a administración para que te asignen un rol.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 selection:bg-blue-100">
      
      {/* Navbar Diurno (Claro) */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200">
        <div className="container mx-auto max-w-7xl px-6 flex justify-between items-center py-3">
          
          {/* Logo - AQUÍ ESTÁ EL CAMBIO */}
          <div className="flex items-center gap-3 select-none">
            {/* Asegúrate de tener logo.png en tu carpeta /public */}
            <Image 
              src="/assets/img/logo.png" 
              alt="EducaT Logo" 
              width={120} 
              height={32} 
              className="object-contain"
              priority // Esto ayuda a que el logo cargue más rápido
            />
            <span className="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-md tracking-wide">
              Portal
            </span>
          </div>
          
          {/* Menú de Usuario */}
          <div className="flex items-center gap-4">
            
            {/* Componente Clerk nativo como avatar principal */}
<div className="border border-slate-200 rounded-full p-0.5 shadow-sm bg-white">
  <UserButton 
    appearance={{ elements: { userButtonAvatarBox: "w-8 h-8 rounded-full" } }} 
  />
</div>            {/* Dropdown CSS Customizado (SaaS Look en Claro) */}
            <div className="relative group cursor-pointer hidden sm:block">
              <div className="flex items-center gap-3 px-3 py-1.5 rounded-xl hover:bg-slate-50 transition-colors duration-300">
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-900 leading-tight">{profile.name}</p>
                  <p className="text-xs text-slate-500 font-medium">{ROLE_LABELS[profile.role ?? ''] ?? profile.role}</p>
                </div>
                <i className="fa-solid fa-chevron-down text-slate-400 text-[10px] transition-transform duration-300 group-hover:rotate-180"></i>
              </div>

              {/* Menú desplegable claro */}
              <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-100 rounded-2xl shadow-[0_15px_40px_-15px_rgba(0,0,0,0.15)] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform origin-top-right translate-y-2 group-hover:translate-y-0 z-50">
                <div className="p-2 space-y-1">
                  <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:text-blue-700 hover:bg-blue-50 transition-all">
                    <i className="fa-solid fa-user-circle text-slate-400 text-[16px] w-5 text-center"></i> 
                    Perfil
                  </a>
                  <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:text-blue-700 hover:bg-blue-50 transition-all">
                    <i className="fa-solid fa-cog text-slate-400 text-[16px] w-5 text-center"></i> 
                    Configuración
                  </a>
                  <div className="h-px w-full bg-slate-100 my-1"></div>
                  <SignOutButton redirectUrl="/sign-in">
                    <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 transition-all text-left">
                      <i className="fa-solid fa-sign-out-alt text-red-400 text-[16px] w-5 text-center"></i> 
                      Cerrar sesión
                    </button>
                  </SignOutButton>
                </div>
              </div>
            </div>

          </div>
        </div>
      </header>

      {/* Contenedor Principal */}
      <main className="container mx-auto max-w-7xl px-6 py-10">
        {children}
      </main>
      
    </div>
  );
}