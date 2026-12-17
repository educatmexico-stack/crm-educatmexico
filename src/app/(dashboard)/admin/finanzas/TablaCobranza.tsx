'use client';

import { useState } from 'react';
import { registrarPago } from '../actions';
import { useRouter } from 'next/navigation';

export function TablaCobranza({ alumnos }: { alumnos: any[] }) {
  const router = useRouter();
  const [busqueda, setBusqueda] = useState('');
  
  // Estados para el Modal
  const [modalAbierto, setModalAbierto] = useState(false);
  const [alumnoSel, setAlumnoSel] = useState<any>(null);
  
  // Estados del Formulario
  const [monto, setMonto] = useState('');
  const [concepto, setConcepto] = useState('Mensualidad');
  const [metodo, setMetodo] = useState('Transferencia');
  const [referencia, setReferencia] = useState('');
  
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState(false);

  // Filtrado rápido
  const alumnosFiltrados = alumnos.filter(a => {
    const termino = busqueda.toLowerCase();
    const nombreCompleto = `${a.Nombre || ''} ${a.Apellidos || ''}`.toLowerCase();
    return nombreCompleto.includes(termino) || String(a.ID_Alumno).toLowerCase().includes(termino);
  });

  const abrirModal = (alumno: any) => {
    setAlumnoSel(alumno);
    setMonto('');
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

    const result = await registrarPago({
      idAlumno: alumnoSel.ID_Alumno,
      monto: monto,
      concepto: concepto,
      metodoPago: metodo,
      referencia: referencia
    });

    if (result.status === 'success') {
      setExito(true);
      setTimeout(() => {
        cerrarModal();
        router.refresh(); // Refresca los datos en segundo plano
      }, 1500);
    } else {
      setError(result.message || 'Error al registrar el pago');
    }
    setCargando(false);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      
      {/* Barra de Búsqueda */}
      <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center gap-3">
        <i className="fa-solid fa-magnifying-glass text-gray-400"></i>
        <input 
          type="text" 
          placeholder="Buscar por nombre o Matrícula (ej. EM-1020)..." 
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="w-full bg-transparent border-none focus:ring-0 text-sm outline-none text-gray-700"
        />
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-white border-b border-gray-200 text-gray-500 uppercase text-xs tracking-wider">
            <tr>
              <th className="p-4 font-semibold">Alumno</th>
              <th className="p-4 font-semibold">Matrícula</th>
              <th className="p-4 font-semibold">Curso</th>
              <th className="p-4 font-semibold text-right">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {alumnosFiltrados.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-gray-400">
                  No se encontraron alumnos activos con esa búsqueda.
                </td>
              </tr>
            ) : (
              alumnosFiltrados.map((a, idx) => (
                <tr key={idx} className="hover:bg-gray-50 transition">
                  <td className="p-4 font-medium text-gray-900">
                    {a.Nombre} {a.Apellidos}
                  </td>
                  <td className="p-4 text-gray-500">{a.ID_Alumno}</td>
                  <td className="p-4 text-gray-600">
                    <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-md text-xs font-semibold">
                      {a.Curso}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => abrirModal(a)}
                      className="bg-brand-dark text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-brand-yellow hover:text-brand-dark transition shadow-sm"
                    >
                      Registrar Pago
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Seguro */}
      {modalAbierto && alumnoSel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-darker/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col relative animate-in fade-in zoom-in duration-200">
            
            <div className="p-5 border-b border-gray-100 flex justify-between items-start bg-gray-50">
              <div>
                <h2 className="text-lg font-bold text-brand-dark">Registrar Pago</h2>
                <p className="text-xs text-gray-500 mt-1">
                  Cobrando a: <span className="font-bold text-gray-700">{alumnoSel.Nombre} {alumnoSel.Apellidos}</span>
                </p>
              </div>
              <button onClick={cerrarModal} disabled={cargando} className="text-gray-400 hover:bg-gray-200 rounded-full w-8 h-8 flex items-center justify-center transition disabled:opacity-50">
                <i className="fa-solid fa-xmark text-lg"></i>
              </button>
            </div>

            <form onSubmit={procesarPago} className="p-6 space-y-4">
              
              {exito ? (
                <div className="text-center py-6">
                  <i className="fa-solid fa-circle-check text-5xl text-green-500 mb-4 animate-bounce"></i>
                  <h3 className="text-xl font-bold text-gray-800">¡Pago Registrado!</h3>
                  <p className="text-sm text-gray-500">El historial ha sido actualizado.</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Monto ($)</label>
                      <input 
                        type="number" required min="1" step="0.01"
                        value={monto} onChange={(e) => setMonto(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-yellow focus:border-brand-yellow outline-none"
                        placeholder="Ej. 1500"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Método</label>
                      <select 
                        value={metodo} onChange={(e) => setMetodo(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-yellow focus:border-brand-yellow outline-none"
                      >
                        <option value="Transferencia">Transferencia</option>
                        <option value="Efectivo">Efectivo</option>
                        <option value="Tarjeta">Tarjeta / Terminal</option>
                        <option value="Depósito">Depósito en Oxxo</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Concepto</label>
                    <select 
                      value={concepto} onChange={(e) => setConcepto(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-yellow focus:border-brand-yellow outline-none"
                    >
                      <option value="Inscripción (Módulo 1)">Inscripción (Módulo 1)</option>
                      <option value="Mensualidad / Renovación">Mensualidad / Renovación</option>
                      <option value="Material / Libro">Material / Libro</option>
                      <option value="Certificación">Certificación</option>
                      <option value="Otro">Otro</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Referencia (Opcional)</label>
                    <input 
                      type="text" 
                      value={referencia} onChange={(e) => setReferencia(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-yellow focus:border-brand-yellow outline-none"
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
    </div>
  );
}