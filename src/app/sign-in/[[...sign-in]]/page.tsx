import { SignIn, ClerkLoading, ClerkLoaded } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen bg-gray-50 font-sans">
      
      {/* =========================================
          LADO IZQUIERDO: Branding y Visual 
          (Se oculta en móviles, visible desde 'lg')
          ========================================= */}
      <div className="hidden lg:flex lg:w-1/2 hero-bg relative items-center justify-center overflow-hidden">
        
        {/* Capa de cristal flotante usando tus clases personalizadas */}
        <div className="glass-card relative z-10 p-12 max-w-lg text-center float-anim-1">
          <h1 className="text-4xl font-extrabold text-white mb-4 tracking-tight">
            EducaT <span className="text-[var(--yellow)]">México</span>
          </h1>
          <div className="section-title-line text-white mb-6">Portal Interno</div>
          <p className="text-gray-200 text-lg leading-relaxed">
            Accede al ecosistema EducaT. Gestiona prospectos, clases y monitorea el éxito de nuestros alumnos en un solo lugar.
          </p>
        </div>
        
        {/* Elementos decorativos abstractos (Luces difuminadas) */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-[var(--yellow)] rounded-full mix-blend-multiply filter blur-3xl opacity-20 float-anim-2"></div>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 float-anim-3"></div>
      </div>

      {/* =========================================
          LADO DERECHO: Formulario de Autenticación
          ========================================= */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8 relative">
        
        {/* Logo responsivo (Solo visible en pantallas pequeñas) */}
        <div className="lg:hidden mb-8 text-center animate-[fadeUp_0.8s_ease-out_both]">
          <h1 className="text-3xl font-extrabold text-[var(--dark)]">
            EducaT <span className="text-[var(--yellow)]">México</span>
          </h1>
          <p className="text-xs text-gray-500 mt-2 uppercase tracking-widest font-semibold">
            Portal Interno
          </p>
        </div>

        {/* Contenedor del componente Clerk con tu animación */}
        <div className="w-full max-w-md animate-[fadeUp_0.8s_ease-out_both]" style={{ animationDelay: '0.2s' }}>
          <SignIn 
            routing="path" 
            path="/sign-in"
            appearance={{ elements: { footerAction: 'hidden' } }}
          />
        </div>
        
        {/* Footer de soporte con estado de carga */}
        <ClerkLoading>
          <div className="mt-12 flex items-center gap-2 text-xs text-gray-400 animate-pulse">
            <span className="w-1.5 h-1.5 bg-[var(--yellow)] rounded-full animate-bounce [animation-delay:-0.3s]"></span>
            <span className="w-1.5 h-1.5 bg-[var(--yellow)] rounded-full animate-bounce [animation-delay:-0.15s]"></span>
            <span className="w-1.5 h-1.5 bg-[var(--yellow)] rounded-full animate-bounce"></span>
            <span className="ml-1">Cargando portal seguro...</span>
          </div>
        </ClerkLoading>

        <ClerkLoaded>
          <p 
            className="mt-12 text-xs text-gray-400 text-center animate-[fadeUp_0.8s_ease-out_both]" 
            style={{ animationDelay: '0.4s' }}
          >
            ¿Problemas para acceder? Contacta a Soporte Técnico. <br/>
            &copy; {new Date().getFullYear()} EducaT México.
          </p>
        </ClerkLoaded>
        
      </div>
    </div>
  );
}