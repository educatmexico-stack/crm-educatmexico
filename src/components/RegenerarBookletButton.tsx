'use client';
import { useState, useEffect, useMemo } from 'react';
import { regenerarBooklet, reenviarDocumento, type ScriptResult } from '@/app/(dashboard)/ventas/actions';

type ModalState = ScriptResult & { pdfBase64?: string; nombreAlumno?: string };

export function RegenerarBookletButton({ idAlumno }: { idAlumno: string }) {
  const [cargando, setCargando] = useState<'regenerar' | 'reenviar' | null>(null);
  const [modal, setModal] = useState<ModalState | null>(null);
  const [toast, setToast] = useState<{ tipo: 'success' | 'error'; mensaje: string } | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  async function handleRegenerar() {
    setCargando('regenerar');
    try {
      const res = await regenerarBooklet(idAlumno);
      if (res.status === 'success') setModal(res as ModalState);
      else setToast({ tipo: 'error', mensaje: res.message ?? 'No se pudo generar el booklet.' });
    } finally {
      setCargando(null);
    }
  }

  async function handleReenviar() {
    setCargando('reenviar');
    try {
      const res = await reenviarDocumento(idAlumno, 'booklet');
      setToast({ tipo: res.status === 'success' ? 'success' : 'error', mensaje: res.message ?? 'Documento reenviado.' });
      if (res.status === 'success') setModal(null);
    } finally {
      setCargando(null);
    }
  }

  function handleDescargar() {
    // Ahora React sí recibirá nombreAlumno desde Apps Script
    const nombreLimpio = modal?.nombreAlumno?.trim().replace(/\s+/g, '_') || idAlumno;
    const nombreArchivo = `${nombreLimpio}_WelcomeBooklet.pdf`;

    if (modal?.pdfBase64) {
      const link = document.createElement('a');
      link.href = `data:application/pdf;base64,${modal.pdfBase64}`;
      link.download = nombreArchivo;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else if (modal?.fileId) {
      const linkDescargaDirecta = `https://drive.google.com/uc?export=download&id=${modal.fileId}`;
      window.open(linkDescargaDirecta, '_blank', 'noopener,noreferrer');
    }
  }

  useEffect(() => {
    if (!modal?.pdfBase64) {
      setBlobUrl(null);
      return;
    }
    try {
      const binStr = atob(modal.pdfBase64);
      const bytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setBlobUrl(url);
      return () => URL.revokeObjectURL(url);
    } catch {
      setBlobUrl(null);
    }
  }, [modal?.pdfBase64]);

  const urlPrevisualizacion = useMemo(() => {
    if (blobUrl) return blobUrl;
    if (modal?.fileId) return `https://drive.google.com/file/d/${modal.fileId}/preview`;
    return null;
  }, [blobUrl, modal?.fileId]);

  return (
    <>
      {/* BOTÓN PRINCIPAL (Ya no es texto plano) */}
      <button 
        onClick={handleRegenerar} 
        disabled={cargando !== null}
        className="text-sm px-4 py-2 bg-blue-50 text-blue-600 font-medium rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-50"
      >
        {cargando === 'regenerar' ? 'Generando...' : 'Regenerar Booklet'}
      </button>

      {/* MODAL CORREGIDO: Flotante, centrado y con fondo oscuro */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl flex flex-col overflow-hidden">
            
            {/* Encabezado del Modal */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-200 bg-slate-50">
              <h2 className="text-lg font-bold text-slate-800">Booklet Generado</h2>
              <button 
                onClick={() => setModal(null)} 
                className="text-slate-400 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-red-50"
                title="Cerrar"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Contenedor del PDF (Iframe) */}
            <div className="w-full bg-slate-100 p-4">
              {urlPrevisualizacion ? (
                <iframe 
                  src={urlPrevisualizacion} 
                  className="w-full h-[65vh] rounded shadow-sm border border-slate-300" 
                />
              ) : (
                <div className="h-[65vh] flex items-center justify-center text-slate-500">
                  <p>{modal.message ?? 'Documento generado correctamente.'}</p>
                </div>
              )}
            </div>

            {/* Acciones (Botones inferiores) */}
            <div className="px-6 py-4 border-t border-slate-200 flex justify-end gap-3 bg-white">
              <button 
                onClick={handleDescargar}
                className="px-5 py-2.5 bg-slate-800 text-white text-sm font-medium rounded-lg hover:bg-slate-700 transition-colors shadow-sm"
              >
                📥 Descargar PDF
              </button>
              <button 
                onClick={handleReenviar} 
                disabled={cargando !== null}
                className="px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50"
              >
                {cargando === 'reenviar' ? 'Enviando...' : '✉️ Enviar por correo'}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className={`fixed bottom-5 right-5 px-6 py-3 rounded-lg shadow-lg text-white font-medium z-50 ${toast.tipo === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>
          {toast.mensaje}
        </div>
      )}
    </>
  );
}