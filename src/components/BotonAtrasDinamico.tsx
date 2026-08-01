// src/components/BotonAtrasDinamico.tsx
'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface BotonNavegacionProps {
  labelAtras?: string;
  rutaAtras: string; // Hacemos la ruta explícita obligatoria para evitar bucles
  labelMenu?: string;
  rutaMenu?: string;
}

export function BotonAtrasDinamico({ 
  labelAtras = "Volver", 
  rutaAtras,
  labelMenu = "Menú Principal",
  rutaMenu = "/ventas" 
}: BotonNavegacionProps) {
  const router = useRouter();

  const handleNavegacionSegura = () => {
    // router.push() rompe el ciclo de caché al crear una nueva entrada en el historial
    router.push(rutaAtras);
    router.refresh(); // Opcional: Fuerza a Next.js a re-obtener datos frescos del servidor
  };

  return (
    <div className="flex items-center gap-4 mb-6">
      {/* Botón 1: Paso anterior (Forzando nueva ruta, sin usar router.back()) */}
      <button 
        onClick={handleNavegacionSegura} 
        type="button"
        className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors cursor-pointer"
      >
        <i className="fa-solid fa-arrow-left"></i> {labelAtras}
      </button>

      <span className="text-slate-300">|</span>

      {/* Botón 2: Al menú principal (Usando Link estándar igual que en tu BackButton) */}
      <Link
        href={rutaMenu}
        className="inline-flex items-center gap-2 text-sm text-brand-gray hover:text-brand-yellow transition-colors"
      >
        <i className="fa-solid fa-house"></i> {labelMenu}
      </Link>
    </div>
  );
}