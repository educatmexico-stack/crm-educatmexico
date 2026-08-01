// src/components/ConfirmModal.tsx
'use client';

export function ConfirmModal({
  abierto,
  titulo,
  mensaje,
  onConfirmar,
  onCancelar,
}: {
  abierto: boolean;
  titulo: string;
  mensaje: string;
  onConfirmar: () => void;
  onCancelar: () => void;
}) {
  if (!abierto) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-sm w-full mx-4 p-6 animate-in zoom-in-95 duration-200">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center flex-shrink-0">
            <i className="fa-solid fa-triangle-exclamation text-amber-500"></i>
          </div>
          <h3 className="text-slate-900 font-bold text-base">{titulo}</h3>
        </div>
        <p className="text-slate-500 text-sm mb-6 leading-relaxed">{mensaje}</p>
        <div className="flex gap-3">
          <button
            onClick={onCancelar}
            className="flex-1 bg-slate-100 border border-slate-200 text-slate-600 text-sm font-bold py-2.5 rounded-xl hover:bg-slate-200 transition-all duration-300"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirmar}
            className="flex-1 bg-[#FDBA3C] text-slate-900 text-sm font-bold py-2.5 rounded-xl hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(253,186,60,0.5)] transition-all duration-300"
          >
            Sí, continuar
          </button>
        </div>
      </div>
    </div>
  );
}