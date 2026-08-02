'use client';

import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { actualizarStatusLead } from './actions';
import { ConfirmModal } from '@/components/ConfirmModal';

const OPCIONES_STATUS = [
  'Nuevo',
  'Brochure Enviado',
  'Seguimiento1',
  'Seguimiento2',
  'Seguimiento3',
  'Listo para inscribir',
  'Inscrito',
  'Congelado',
  'Descartado',
  'Prueba enviada'
];

const ESTADOS_AUTOMATICOS = ['Brochure Enviado', 'Seguimiento1', 'Seguimiento2', 'Seguimiento3'];

const ESTILOS_STATUS: Record<string, string> = {
  'Nuevo': 'bg-blue-50 border-blue-200 text-blue-700',
  'Brochure Enviado': 'bg-sky-50 border-sky-200 text-sky-700',
  'Seguimiento1': 'bg-amber-50 border-amber-200 text-amber-700',
  'Seguimiento2': 'bg-amber-100 border-amber-300 text-amber-800',
  'Seguimiento3': 'bg-orange-100 border-orange-300 text-orange-800',
  'Listo para inscribir': 'bg-[#FDBA3C]/15 border-[#FDBA3C]/50 text-[#B87F0C] font-bold',
  'Inscrito': 'bg-green-50 border-green-200 text-green-700 font-bold',
  'Congelado': 'bg-slate-100 border-slate-300 text-slate-500',
  'Descartado': 'bg-red-50 border-red-200 text-red-700',
  'Prueba enviada': 'bg-pink-50 border-blue-200 text-blue-700'
};

export function StatusSelector({ idLead, statusActual }: { idLead: string; statusActual: string }) {
  const [status, setStatus] = useState(statusActual || 'Nuevo');
  const [cargando, setCargando] = useState(false);
  const [modalPendiente, setModalPendiente] = useState<string | null>(null);
  
  // Estados para el Portal y el menú
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownStyles, setDropdownStyles] = useState<React.CSSProperties>({});
  const [mounted, setMounted] = useState(false); // Para evitar errores de hidratación en Next.js
  
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Asegurarnos de que estamos en el cliente antes de usar el Portal
  useEffect(() => {
    setMounted(true);
  }, []);

  // Calcular la posición exacta del menú flotante
  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownStyles({
        position: 'fixed',
        top: `${rect.bottom + 6}px`, // 6px por debajo del botón
        left: `${rect.left}px`,
        width: `${Math.max(rect.width, 192)}px`, // Al menos el ancho del botón o 12rem (192px)
        zIndex: 9999, // Asegura que esté por encima de todo
      });
    }
  }, [isOpen]);

  // Manejar clics fuera del menú y cerrar al hacer scroll (para que no se quede flotando)
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        buttonRef.current && !buttonRef.current.contains(event.target as Node) &&
        dropdownRef.current && !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    
    function handleScroll() {
      setIsOpen(false);
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      // 'true' para la fase de captura, atrapa cualquier scroll en la página o contenedor
      window.addEventListener('scroll', handleScroll, true); 
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [isOpen]);

  async function aplicarCambio(nuevoStatus: string) {
    setCargando(true);
    setStatus(nuevoStatus);
    setIsOpen(false); 
    await actualizarStatusLead(idLead, nuevoStatus);
    setCargando(false);
  }

  function handleChange(nuevoStatus: string) {
    if (ESTADOS_AUTOMATICOS.includes(nuevoStatus) && nuevoStatus !== status) {
      setIsOpen(false);
      setModalPendiente(nuevoStatus);
      return;
    }
    aplicarCambio(nuevoStatus);
  }

  const estiloActual = ESTILOS_STATUS[status] || ESTILOS_STATUS['Nuevo'];

  return (
    <>
      <ConfirmModal
        abierto={!!modalPendiente}
        titulo="Cambio de estatus automático"
        mensaje={`"${modalPendiente}" normalmente se actualiza automáticamente por el sistema. ¿Estás seguro de que quieres forzar este cambio manualmente?`}
        onConfirmar={() => {
          if (modalPendiente) aplicarCambio(modalPendiente);
          setModalPendiente(null);
        }}
        onCancelar={() => setModalPendiente(null)}
      />

      <div className="relative inline-block text-left">
        {/* Nuestro botón activador con su referencia */}
        <button
          ref={buttonRef}
          onClick={() => setIsOpen(!isOpen)}
          disabled={cargando}
          className={`flex items-center justify-between gap-3 border text-xs px-4 py-2 rounded-full cursor-pointer font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-wait min-w-[170px] ${estiloActual}`}
        >
          <span className="truncate">{status}</span>
          <i className={`fa-solid fa-chevron-down text-[9px] opacity-60 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}></i>
        </button>

        {cargando && (
          <span className="absolute -right-6 top-1/2 -translate-y-1/2">
            <i className="fa-solid fa-circle-notch fa-spin text-[#FDBA3C] text-xs"></i>
          </span>
        )}

        {/* El Portal: Renderiza el menú directamente en el <body> del documento */}
        {mounted && isOpen && createPortal(
          <div
            ref={dropdownRef}
            style={dropdownStyles}
            className="rounded-xl bg-white shadow-[0_10px_40px_rgb(0,0,0,0.15)] border border-slate-100 py-1.5 overflow-hidden animate-in fade-in slide-in-from-top-1"
          >
            {OPCIONES_STATUS.map((opcion) => {
              const isSelected = opcion === status;
              return (
                <div
                  key={opcion}
                  onClick={() => handleChange(opcion)}
                  className={`px-4 py-2.5 text-xs cursor-pointer flex items-center justify-between transition-colors ${
                    isSelected 
                      ? 'bg-blue-50/60 font-bold text-blue-700' 
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span>{opcion}</span>
                  {ESTADOS_AUTOMATICOS.includes(opcion) ? (
                    <i className="fa-solid fa-gear text-slate-300 text-[10px]" title="Automático"></i>
                  ) : isSelected ? (
                    <i className="fa-solid fa-check text-blue-500 text-[10px]"></i>
                  ) : null}
                </div>
              );
            })}
          </div>,
          document.body // ¡El destino del teletransporte!
        )}
      </div>
    </>
  );
}