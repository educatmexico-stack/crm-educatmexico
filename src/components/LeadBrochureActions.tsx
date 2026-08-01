// components/LeadBrochureActions.tsx
'use client';
import { useState } from 'react';
import { regenerarBrochureLead, regenerarExamenLead, reenviarDocumentoLead, type ScriptResult } from '@/app/(dashboard)/ventas/actions';

type Tipo = 'brochure' | 'examen';

const LABELS: Record<Tipo, string> = { brochure: 'Brochure', examen: 'Examen' };

// Extendemos temporalmente el tipo para asegurarnos de que TypeScript acepte pdfBase64
type ModalState = {
  tipo: Tipo;
  resultado: ScriptResult & { pdfBase64?: string };
};

export function LeadBrochureActions({ idLead }: { idLead: string }) {
  const [cargando, setCargando] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalState | null>(null);
  const [reenviando, setReenviando] = useState(false);
  const [toast, setToast] = useState<{ tipo: 'success' | 'error'; mensaje: string } | null>(null);

  async function handleRegenerar(tipo: Tipo) {
    setCargando(`regenerar-${tipo}`);
    try {
      const res = tipo === 'brochure' ? await regenerarBrochureLead(idLead) : await regenerarExamenLead(idLead);
      if (res.status === 'success') {
        setModal({ tipo, resultado: res });
      } else {
        setToast({ tipo: 'error', mensaje: res.message ?? 'No se pudo generar el documento.' });
      }
    } catch {
      setToast({ tipo: 'error', mensaje: 'Ocurrió un problema. Contacta a Administración.' });
    } finally {
      setCargando(null);
    }
  }

  async function handleReenviar() {
    if (!modal) return;
    setReenviando(true);
    try {
      const res = await reenviarDocumentoLead(idLead, modal.tipo);
      setToast({
        tipo: res.status === 'success' ? 'success' : 'error',
        mensaje: res.message ?? (res.status === 'success' ? 'Documento reenviado correctamente.' : 'No se pudo reenviar.'),
      });
      if (res.status === 'success') setModal(null);
    } finally {
      setReenviando(false);
    }
  }

  // --- NUEVA LÓGICA DE DESCARGA DIRECTA (SIN DRIVE) ---
  function handleDescargar() {
    if (modal?.resultado.pdfBase64) {
      // Descargamos el archivo reconstruyéndolo localmente a partir del Base64
      const link = document.createElement('a');
      link.href = `data:application/pdf;base64,${modal.resultado.pdfBase64}`;
      link.download = `${LABELS[modal.tipo]}_${idLead}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else if (modal?.resultado.fileId) {
      // Fallback por si la respuesta no trae Base64
      const linkDescargaDirecta = `https://drive.google.com/uc?export=download&id=${modal.resultado.fileId}`;
      window.open(linkDescargaDirecta, '_blank', 'noopener,noreferrer');
    }
  }

  // --- CREACIÓN DE URL SEGURA PARA EL IFRAME (BASE 64) ---
  const urlPrevisualizacion = modal?.resultado.pdfBase64
    ? `data:application/pdf;base64,${modal.resultado.pdfBase64}`
    : modal?.resultado.fileId 
      ? `https://drive.google.com/file/d/${modal.resultado.fileId}/preview` 
      : null;

  return (
    <div className="flex flex-col gap-3">
      {(['brochure', 'examen'] as Tipo[]).map((tipo) => (
        <div key={tipo} className="flex gap-2 items-center">
          <span className="text-sm text-slate-500 w-20">{LABELS[tipo]}</span>
          <button
            onClick={() => handleRegenerar(tipo)}
            disabled={cargando !== null}
            className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium disabled:opacity-50"
          >
            {cargando === `regenerar-${tipo}` ? 'Generando...' : 'Volver a crear'}
          </button>
        </div>
      ))}

      {/* Modal de preview en tamaño completo */}
      {modal && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-lg w-full max-w-4xl h-[90vh] flex flex-col p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-base font-semibold text-slate-800">
                {LABELS[modal.tipo]} regenerado
              </h4>
              <button onClick={() => setModal(null)} className="text-slate-400 hover:text-slate-600 text-sm">
                Cerrar ✕
              </button>
            </div>

            {/* --- SECCIÓN DEL IFRAME (CON PARCHE DE SCROLL) --- */}
            {urlPrevisualizacion ? (
              <div className="flex-1 overflow-hidden rounded-lg border border-slate-200 bg-[#323232] relative min-h-[50vh]">
                <iframe
                  src={urlPrevisualizacion}
                  className="absolute inset-0 w-full h-full"
                  style={{ border: 'none' }}
                  title="PDF Preview"
                />
              </div>
            ) : (
              <p className="text-sm text-slate-500 flex-1">{modal.resultado.message ?? 'Documento generado correctamente.'}</p>
            )}

            <div className="flex flex-wrap gap-2 mt-4">
              <button
                onClick={handleDescargar}
                className="flex-1 px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-sm font-medium hover:bg-slate-200 transition"
              >
                Descargar PDF
              </button>
              <button
                onClick={handleReenviar}
                disabled={reenviando}
                className="flex-1 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium disabled:opacity-50 transition"
              >
                {reenviando ? 'Enviando...' : 'Reenviar por correo'}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className={`fixed bottom-6 right-6 max-w-sm rounded-xl shadow-lg p-4 text-sm font-medium text-white z-50 ${toast.tipo === 'error' ? 'bg-rose-600' : 'bg-emerald-600'}`}>
          <p>{toast.mensaje}</p>
          <button onClick={() => setToast(null)} className="mt-2 text-xs underline opacity-80">Cerrar</button>
        </div>
      )}
    </div>
  );
}