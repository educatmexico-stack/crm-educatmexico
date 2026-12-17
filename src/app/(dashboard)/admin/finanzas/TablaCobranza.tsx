'use client';

import { useMemo, useState } from 'react';
import { registrarPago } from '../actions';
import { useRouter } from 'next/navigation';
import type { CrmPayment, CrmStudent } from '@/types/crm';

type TabFinanzas = 'cobrar' | 'historial';

function formatFecha(iso?: string) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function TablaCobranza({ alumnos, pagos }: { alumnos: CrmStudent[]; pagos: CrmPayment[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabFinanzas>('cobrar');
  const [busqueda, setBusqueda] = useState('');

  // Estados para el Modal de Registro de Pago
  const [modalAbierto, setModalAbierto] = useState(false);
  const [alumnoSel, setAlumnoSel] = useState<CrmStudent | null>(null);
  const [monto, setMonto] = useState('');
  const [concepto, setConcepto] = useState('Mensualidad / Renovación');
  const [metodo, setMetodo] = useState('Transferencia');
  const [referencia, setReferencia] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState(false);

  // Modal de Comprobante Imprimible
  const [comprobante, setComprobante] = useState<CrmPayment | null>(null);

  const kpis = useMemo(() => {
    const ahora = new Date();
    const hoyStr = ahora.toISOString().split('T')[0];
    let recaudadoHoy = 0;
    let recaudadoMes = 0;

    pagos.forEach((p) => {
      const m = Number(p.Monto) || 0;
      const d = p.Fecha_Pago ? new Date(p.Fecha_Pago) : null;
      if (!d || Number.isNaN(d.getTime())) return;
      if (d.toISOString().split('T')[0] === hoyStr) recaudadoHoy += m;
      if (d.getMonth() === ahora.getMonth() && d.getFullYear() === ahora.getFullYear()) {
        recaudadoMes += m;
      }
    });

    return { recaudadoHoy, recaudadoMes, totalPagos: pagos.length };
  }, [pagos]);

  const alumnosFiltrados = useMemo(() => {
    const termino = busqueda.toLowerCase();
    return alumnos.filter((a) => {
      const nombreCompleto = `${a.Nombre || ''} ${a.Apellidos || ''}`.toLowerCase();
      return (
        nombreCompleto.includes(termino) ||
        String(a.ID_Alumno || '').toLowerCase().includes(termino)
      );
    });
  }, [alumnos, busqueda]);

  const pagosFiltrados = useMemo(() => {
    const termino = busqueda.toLowerCase();
    return pagos.filter((p) => {
      if (!termino) return true;
      return (
        String(p.Nombre_Alumno || '').toLowerCase().includes(termino) ||
        String(p.ID_Alumno || '').toLowerCase().includes(termino) ||
        String(p.Referencia || '').toLowerCase().includes(termino) ||
        String(p.Concepto || '').toLowerCase().includes(termino)
      );
    });
  }, [pagos, busqueda]);

  const abrirModal = (alumno: CrmStudent) => {
    setAlumnoSel(alumno);
    setMonto(alumno.Precio_Renovacion ? String(alumno.Precio_Renovacion) : '');
    setReferencia('');
    setError(null);
    setExito(false);
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    if (cargando) return;
    setModalAbierto(false);
    setAlumnoSel(null);
  };

  const procesarPago = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!monto || Number(monto) <= 0) {
      setError('Por favor ingresa un monto válido.');
      return;
    }

    setCargando(true);
    setError(null);

    if (!alumnoSel) return;
    const result = await registrarPago({
      idAlumno: alumnoSel.ID_Alumno,
      monto,
      concepto,
      metodoPago: metodo,
      referencia,
    });

    if (result.status === 'success') {
      setExito(true);
      setTimeout(() => {
        cerrarModal();
        router.refresh();
      }, 1200);
    } else {
      setError(result.message || 'Error al registrar el pago');
    }
    setCargando(false);
  };

  return (
    <div className="space-y-6">
      {/* KPIs de Cobranza */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Recaudado Hoy</p>
          <p className="text-3xl font-black text-emerald-600">
            ${kpis.recaudadoHoy.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Recaudado este Mes</p>
          <p className="text-3xl font-black text-slate-900">
            ${kpis.recaudadoMes.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Pagos Registrados</p>
          <p className="text-3xl font-black text-blue-600">{kpis.totalPagos}</p>
        </div>
      </div>

      {/* Pestañas */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('cobrar')}
          className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
            tab === 'cobrar'
              ? 'bg-brand-dark text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          Cobrar a Alumnos ({alumnos.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('historial')}
          className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
            tab === 'historial'
              ? 'bg-brand-dark text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          Historial de Pagos ({pagos.length})
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
          <i className="fa-solid fa-magnifying-glass text-slate-400"></i>
          <input
            type="text"
            placeholder={
              tab === 'cobrar'
                ? 'Buscar por nombre o Matrícula (ej. EM-1020)...'
                : 'Buscar por alumno, matrícula, concepto o referencia...'
            }
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full bg-transparent border-none focus:ring-0 text-sm outline-none text-slate-700"
          />
        </div>

        {tab === 'cobrar' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-white border-b border-slate-200 text-slate-500 uppercase text-xs tracking-wider">
                <tr>
                  <th className="p-4 font-semibold">Alumno</th>
                  <th className="p-4 font-semibold">Matrícula</th>
                  <th className="p-4 font-semibold">Curso</th>
                  <th className="p-4 font-semibold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {alumnosFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-slate-400">
                      No se encontraron alumnos activos con esa búsqueda.
                    </td>
                  </tr>
                ) : (
                  alumnosFiltrados.map((a, idx) => {
                    const tel = String(a.Telefono || '').replace(/\D/g, '');
                    const waText = encodeURIComponent(
                      `Hola ${a.Nombre}, te recordamos tu próximo pago de colegiatura en EducaT México.`
                    );
                    return (
                      <tr key={a.ID_Alumno || idx} className="hover:bg-slate-50 transition">
                        <td className="p-4 font-medium text-slate-900">
                          {a.Nombre} {a.Apellidos}
                        </td>
                        <td className="p-4 text-slate-500 font-mono text-xs">{a.ID_Alumno}</td>
                        <td className="p-4 text-slate-600">
                          <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-md text-xs font-semibold">
                            {a.Curso}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            {tel && (
                              <a
                                href={`https://wa.me/${tel}?text=${waText}`}
                                target="_blank"
                                rel="noreferrer"
                                title="Enviar recordatorio por WhatsApp"
                                className="px-3 py-2 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold transition"
                              >
                                <i className="fa-brands fa-whatsapp"></i>
                              </a>
                            )}
                            <button
                              onClick={() => abrirModal(a)}
                              className="bg-brand-dark text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-brand-yellow hover:text-brand-dark transition shadow-sm"
                            >
                              Registrar Pago
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-white border-b border-slate-200 text-slate-500 uppercase text-xs tracking-wider">
                <tr>
                  <th className="p-4 font-semibold">Fecha</th>
                  <th className="p-4 font-semibold">Alumno</th>
                  <th className="p-4 font-semibold">Concepto</th>
                  <th className="p-4 font-semibold">Método / Ref</th>
                  <th className="p-4 font-semibold text-right">Monto</th>
                  <th className="p-4 font-semibold text-right">Comprobante</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pagosFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">
                      No hay pagos registrados que coincidan con la búsqueda.
                    </td>
                  </tr>
                ) : (
                  pagosFiltrados.map((p) => (
                    <tr key={p.ID_Pago} className="hover:bg-slate-50 transition">
                      <td className="p-4 text-slate-500 whitespace-nowrap">{formatFecha(p.Fecha_Pago)}</td>
                      <td className="p-4">
                        <p className="font-bold text-slate-900">{p.Nombre_Alumno}</p>
                        <p className="text-xs text-slate-400 font-mono">{p.ID_Alumno}</p>
                      </td>
                      <td className="p-4 font-medium text-slate-700">{p.Concepto}</td>
                      <td className="p-4 text-slate-600 text-xs">
                        <span className="font-semibold">{p.Metodo_Pago}</span>
                        {p.Referencia && <span className="block text-slate-400 font-mono">Ref: {p.Referencia}</span>}
                      </td>
                      <td className="p-4 text-right font-bold text-emerald-700">
                        ${Number(p.Monto || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="p-4 text-right">
                        <button
                          type="button"
                          onClick={() => setComprobante(p)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold transition"
                        >
                          <i className="fa-solid fa-print mr-1.5"></i> Recibo
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Registrar Pago */}
      {modalAbierto && alumnoSel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-darker/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col relative animate-in fade-in zoom-in duration-200">
            <div className="p-5 border-b border-slate-100 flex justify-between items-start bg-slate-50">
              <div>
                <h2 className="text-lg font-bold text-brand-dark">Registrar Pago</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Cobrando a: <span className="font-bold text-slate-700">{alumnoSel.Nombre} {alumnoSel.Apellidos}</span>
                </p>
              </div>
              <button onClick={cerrarModal} disabled={cargando} className="text-slate-400 hover:bg-slate-200 rounded-full w-8 h-8 flex items-center justify-center transition disabled:opacity-50">
                <i className="fa-solid fa-xmark text-lg"></i>
              </button>
            </div>

            <form onSubmit={procesarPago} className="p-6 space-y-4">
              {exito ? (
                <div className="text-center py-6">
                  <i className="fa-solid fa-circle-check text-5xl text-green-500 mb-4 animate-bounce"></i>
                  <h3 className="text-xl font-bold text-slate-800">¡Pago Registrado!</h3>
                  <p className="text-sm text-slate-500">El historial ha sido actualizado.</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Monto ($)</label>
                      <input
                        type="number" required min="1" step="0.01"
                        value={monto} onChange={(e) => setMonto(e.target.value)}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-yellow focus:border-brand-yellow outline-none"
                        placeholder="Ej. 1500"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Método</label>
                      <select
                        value={metodo} onChange={(e) => setMetodo(e.target.value)}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-yellow focus:border-brand-yellow outline-none"
                      >
                        <option value="Transferencia">Transferencia</option>
                        <option value="Efectivo">Efectivo</option>
                        <option value="Tarjeta">Tarjeta / Terminal</option>
                        <option value="Depósito">Depósito en Oxxo</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Concepto</label>
                    <select
                      value={concepto} onChange={(e) => setConcepto(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-yellow focus:border-brand-yellow outline-none"
                    >
                      <option value="Inscripción (Módulo 1)">Inscripción (Módulo 1)</option>
                      <option value="Mensualidad / Renovación">Mensualidad / Renovación</option>
                      <option value="Material / Libro">Material / Libro</option>
                      <option value="Certificación">Certificación</option>
                      <option value="Otro">Otro</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Referencia (Opcional)</label>
                    <input
                      type="text"
                      value={referencia} onChange={(e) => setReferencia(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-yellow focus:border-brand-yellow outline-none"
                      placeholder="Folio, últimos 4 dígitos..."
                    />
                  </div>

                  {error && (
                    <div className="bg-red-50 text-red-600 p-3 rounded-lg text-xs font-medium flex items-center gap-2">
                      <i className="fa-solid fa-triangle-exclamation"></i>
                      {error}
                    </div>
                  )}

                  <button
                    type="submit" disabled={cargando}
                    className="w-full mt-2 flex items-center justify-center gap-2 bg-brand-yellow text-brand-dark font-bold py-3 rounded-xl hover:bg-yellow-400 transition disabled:opacity-70"
                  >
                    {cargando ? (
                      <><i className="fa-solid fa-spinner fa-spin"></i> Procesando...</>
                    ) : (
                      <><i className="fa-solid fa-check"></i> Guardar Pago</>
                    )}
                  </button>
                </>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Modal Comprobante */}
      {comprobante && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-darker/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Comprobante de Pago</h2>
                <p className="text-xs text-slate-400 font-mono">{comprobante.ID_Pago}</p>
              </div>
              <button
                onClick={() => setComprobante(null)}
                className="text-slate-400 hover:bg-slate-100 rounded-full w-8 h-8 flex items-center justify-center"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            <div className="p-6 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Alumno:</span>
                <span className="font-bold text-slate-900">{comprobante.Nombre_Alumno}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Matrícula:</span>
                <span className="font-mono text-slate-700">{comprobante.ID_Alumno}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Fecha:</span>
                <span className="font-semibold text-slate-700">{formatFecha(comprobante.Fecha_Pago)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Concepto:</span>
                <span className="font-semibold text-slate-700">{comprobante.Concepto}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Método:</span>
                <span className="font-semibold text-slate-700">{comprobante.Metodo_Pago}</span>
              </div>
              {comprobante.Referencia && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Referencia:</span>
                  <span className="font-mono text-slate-700">{comprobante.Referencia}</span>
                </div>
              )}
              <div className="flex justify-between pt-3 border-t border-slate-200 text-base">
                <span className="font-bold text-slate-900">Total Pagado:</span>
                <span className="font-black text-emerald-700">
                  ${Number(comprobante.Monto || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN
                </span>
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 bg-brand-dark text-white font-bold py-2.5 rounded-xl text-xs hover:bg-brand-yellow hover:text-brand-dark transition-colors"
              >
                <i className="fa-solid fa-print mr-1.5"></i> Imprimir
              </button>
              <button
                type="button"
                onClick={() => setComprobante(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-bold text-xs hover:bg-slate-100"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
