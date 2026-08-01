// src/components/Toast.tsx
'use client';
export function Toast({ tipo, mensaje, onClose }: { tipo: 'error' | 'success'; mensaje: string; onClose: () => void }) {
  return (
    <div className={`fixed bottom-6 right-6 max-w-sm rounded-xl shadow-lg p-4 text-sm font-medium text-white ${tipo === 'error' ? 'bg-rose-600' : 'bg-emerald-600'}`}>
      <p>{mensaje}</p>
      <button onClick={onClose} className="mt-2 text-xs underline opacity-80">Cerrar</button>
    </div>
  );
}