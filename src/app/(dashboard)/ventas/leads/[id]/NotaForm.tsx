// src/app/(dashboard)/ventas/leads/[id]/NotaForm.tsx
'use client';
import { useState } from 'react';
import { agregarNotaLead } from '../../actions';

export function NotaForm({ idLead }: { idLead: string }) {
  const [nota, setNota] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nota.trim()) return;
    setEnviando(true);
    await agregarNotaLead(idLead, nota);
    setNota('');
    setEnviando(false);
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
      <label className="text-slate-800 text-lg font-semibold mb-4 flex items-center gap-2">
        <i className="fa-regular fa-comment-dots text-slate-400"></i>
        Agregar nota de seguimiento
      </label>
      <textarea
        value={nota}
        onChange={(e) => setNota(e.target.value)}
        rows={3}
        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-slate-800 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-400"
        placeholder="Ej: Llamé al cliente, pidió info de horarios vespertinos..."
      />
      <button type="submit" disabled={enviando} 
        className="w-full md:w-auto px-6 py-2.5 bg-slate-800 text-white font-semibold rounded-lg hover:bg-slate-900 transition-colors disabled:opacity-50">
        {enviando ? 'Guardando...' : 'Guardar nota'}
      </button>
    </form>
  );
}