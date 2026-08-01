// src/components/DashboardFooter.tsx
import Link from 'next/link';

// Enlaces exclusivos para la herramienta interna
const portalLinks: [string, string][] = [
  ['/soporte', 'Soporte Técnico'],
  ['/manual', 'Manual de Usuario'],
  ['/politicas-internas', 'Políticas Internas'],
  ['/actualizaciones', 'Notas de la Versión'],
];

export function DashboardFooter() {
  return (
    <footer className="bg-slate-900 text-gray-400 py-10 border-t footer-divider mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">

          {/* 1. Identidad del Portal */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
                E
              </div>
              <div>
                <p className="text-white font-bold tracking-wider text-sm">EDUCAT MÉXICO</p>
                <p className="text-blue-400 text-xs tracking-widest uppercase">Portal Interno</p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Sistema integral de gestión académica y ventas. Uso exclusivo y confidencial para personal autorizado.
            </p>
          </div>

          {/* 2. Enlaces de Ayuda (Usando tu clase footer-link) */}
          <nav aria-label="Navegación del sistema">
            <h4 className="text-white font-semibold mb-4 text-sm">Centro de Ayuda</h4>
            <ul className="space-y-2">
              {portalLinks.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="footer-link">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* 3. Contacto Técnico y Estado */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm">Soporte TI</h4>
            <div className="space-y-2 text-xs mb-6">
              <p>
                <i className="fa-solid fa-envelope text-blue-400 mr-2" aria-hidden="true" />
                <a href="mailto:sistemas@educatmexico.com" className="footer-link">sistemas@educatmexico.com</a>
              </p>
            </div>
            {/* Indicador de versión del software */}
            <div className="flex items-center gap-2 text-xs bg-slate-800/50 w-max px-3 py-1.5 rounded-md border border-slate-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-slate-300 font-mono">v1.0.0 Operando normal</span>
            </div>
          </div>

        </div>

        {/* Copyright Dinámico */}
        <div className="border-t footer-divider pt-6 text-center text-xs">
          <p>&copy; {new Date().getFullYear()} EducaT México. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
}