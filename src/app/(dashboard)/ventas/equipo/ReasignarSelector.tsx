// src/app/(dashboard)/ventas/equipo/ReasignarSelector.tsx
'use client';

import { useState } from 'react';
import { reasignarLead } from '../actions';

export function ReasignarSelector({
  idLead,
  asesorActual,
  asesores,
}: {
  idLead: string;
  asesorActual: string;
  asesores: { nombre: string; username: string }[];
}) {
  const [valor, setValor] = useState(asesorActual || '');
  const [cargando, setCargando] = useState(false);

  async function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const nuevoAsesor = e.target.value;
    setCargando(true);
    setValor(nuevoAsesor);
    
    try {
      await reasignarLead(idLead, nuevoAsesor);
    } catch (error) {
      console.error('Error al reasignar lead:', error);
      // Si la petición falla, revertimos visualmente al asesor anterior
      setValor(asesorActual); 
    } finally {
      setCargando(false);
    }
  }

  // Estilos dinámicos: Si no hay asesor, resalta en ámbar para llamar la atención del gerente
  const colorClases = valor 
    ? "bg-slate-50 border-slate-200 text-slate-700 focus:ring-blue-500" 
    : "bg-amber-50 border-amber-200 text-amber-700 font-medium focus:ring-amber-500";

  return (
    <div className="relative w-full min-w-[160px]">
      <select
        value={valor}
        onChange={handleChange}
        disabled={cargando}
        className={`appearance-none w-full border text-xs rounded-lg pl-3 pr-8 py-2 focus:outline-none focus:ring-2 focus:border-transparent cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-wait ${colorClases}`}
      >
        <option value="">Sin asignar</option>
        
        {asesores.map((asesor) => (
          <option key={asesor.username} value={asesor.nombre}>
            {asesor.nombre}
          </option>
        ))}
      </select>
      
      {/* Ícono personalizado (Flecha o Spinner de carga) */}
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400">
        {cargando ? (
          <i className="fa-solid fa-circle-notch animate-spin text-blue-500 text-xs"></i>
        ) : (
          <i className="fa-solid fa-chevron-down text-[10px]"></i>
        )}
      </div>
    </div>
  );
}