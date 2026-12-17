// src/app/(dashboard)/ventas/leads/[id]/LeadStatusPanel.tsx
'use client';

import { useMemo, useState } from 'react';
import {
  actualizarStatusLead,
  generarLinkInscripcion,
  enviarLinkPorCorreo,
  type LinkInscripcionResult,
} from '../../actions';
import { ConfirmModal } from '@/components/ConfirmModal';

const OPCIONES_STATUS = [
  'Nuevo', 'Brochure Enviado', 'Seguimiento1', 'Seguimiento2',
  'Seguimiento3', 'Listo para inscribir', 'Inscrito', 'Congelado', 'Descartado','Prueba enviada'
];

const ESTADOS_AUTOMATICOS = ['Brochure Enviado', 'Seguimiento1', 'Seguimiento2', 'Seguimiento3'];

const OPCIONES_MODULO = [
  { label: 'Módulo 1', value: '1' }, { label: 'Módulo 2', value: '2' },
  { label: 'Módulo 3', value: '3' }, { label: 'Módulo 4', value: '4' },
  { label: 'Módulo 5', value: '5' }, { label: 'Módulo 6', value: '6' },
  { label: 'Módulo 7', value: '7' }, { label: 'Módulo 8', value: '8' },
  { label: 'Módulo 9', value: '9' }, { label: 'Módulo 10', value: '10' },
  { label: 'Especial', value: 'Especial' }, { label: 'IELTS', value: 'IELTS' },
  { label: 'CENNI', value: 'CENNI' }, { label: 'LINGUASKILL', value: 'LINGUASKILL' },
  { label: 'PET', value: 'PET' }, { label: 'FCE', value: 'FCE' },
  { label: 'CAE', value: 'CAE' }, { label: 'CPE', value: 'CPE' },
  { label: 'TCF', value: 'TCF' }, { label: 'TCFQ', value: 'TCFQ' },
  { label: 'TEF', value: 'TEF' }, { label: 'DALF', value: 'DALF' },
  { label: 'DELF', value: 'DELF' }, { label: 'TKT', value: 'TKT' }
];

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

function generarHoras(): string[] {
  const horas: string[] = [];
  for (let h = 0; h < 24; h++) {
    for (const m of [0, 30]) {
      const periodo = h < 12 ? 'AM' : 'PM';
      const h12 = h % 12 === 0 ? 12 : h % 12;
      horas.push(`${h12.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')} ${periodo}`);
    }
  }
  return horas;
}
const HORAS = generarHoras();

type Plan = { nombre: string; duracion: string; precioRegular: string | number; precioOferta: string | number };

export function LeadStatusPanel({
  idLead,
  statusInicial,
  linkInicial,
  nivelAlumno,
  cursoInteres,
  planesDisponibles,
}: {
  idLead: string;
  statusInicial: string;
  linkInicial?: string;
  nivelAlumno?: string;
  cursoInteres?: string;
  planesDisponibles: Plan[];
}) {
  const [status, setStatus] = useState(statusInicial || 'Nuevo');
  const [link, setLink] = useState<string | null>(linkInicial || null);
  const [cargando, setCargando] = useState(false);
  const [mensajeCarga, setMensajeCarga] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [modalPendiente, setModalPendiente] = useState<string | null>(null);

  const [copiado, setCopiado] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [tabActivo, setTabActivo] = useState<'seguimiento' | 'inscripcion'>(
    statusInicial === 'Listo para inscribir' ? 'inscripcion' : 'seguimiento'
  );

  const [diasSeleccionados, setDiasSeleccionados] = useState<string[]>([]);
  const [horaInicio, setHoraInicio] = useState('');
  const [horaFin, setHoraFin] = useState('');
  const [planSeleccionado, setPlanSeleccionado] = useState('');
  const [modulo, setModulo] = useState('');
  const [grupoOpcional, setGrupoOpcional] = useState('');

  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaTermino, setFechaTermino] = useState('');

  const [porcentajeDescuento, setPorcentajeDescuento] = useState<number>(0);
  const [precioFinalCustom, setPrecioFinalCustom] = useState<string>('');
  const [precioRenovacion, setPrecioRenovacion] = useState<string>('');

  const habilitado = status === 'Listo para inscribir';

  const precioBase = useMemo(() => {
    const planEncontrado = planesDisponibles.find((p) => p.nombre === planSeleccionado);
    if (!planEncontrado) return 0;
    const precioNum = Number(String(planEncontrado.precioOferta).replace(/[^0-9.-]+/g, ''));
    return Number.isNaN(precioNum) ? 0 : precioNum;
  }, [planSeleccionado, planesDisponibles]);

  function handleSelectPlan(nombrePlan: string) {
    setPlanSeleccionado(nombrePlan);
    setPorcentajeDescuento(0);
    setPrecioFinalCustom('');
  }

  const precioFinalCalculado = precioBase - (precioBase * (porcentajeDescuento / 100));
  const precioFinalAMostrar = precioFinalCustom !== '' ? precioFinalCustom : precioFinalCalculado;

  function toggleDia(dia: string) {
    setDiasSeleccionados((prev) =>
      prev.includes(dia) ? prev.filter((d) => d !== dia) : [...prev, dia]
    );
  }

  async function aplicarStatus(nuevoStatus: string) {
    setCargando(true);
    setMensajeCarga('Actualizando estatus...');
    setStatus(nuevoStatus);
    await actualizarStatusLead(idLead, nuevoStatus);
    setCargando(false);
  }

  function handleChangeStatus(nuevoStatus: string) {
    if (ESTADOS_AUTOMATICOS.includes(nuevoStatus) && nuevoStatus !== status) {
      setModalPendiente(nuevoStatus);
      return;
    }
    aplicarStatus(nuevoStatus);
  }

  async function handleGenerarLink() {
    if (!modulo || diasSeleccionados.length === 0 || !horaInicio || !horaFin || !planSeleccionado || !fechaInicio) {
      setError('Completa el módulo, fechas, días, horario y plan antes de generar el link');
      return;
    }
    setCargando(true);
    setMensajeCarga('Generando link de inscripción...');
    setError(null);

    const diaClaseConcatenado = diasSeleccionados.join(', ');
    const horarioConcatenado = `${horaInicio} - ${horaFin}`;

    const result: LinkInscripcionResult = await generarLinkInscripcion(idLead, {
      diaClase: diaClaseConcatenado,
      horario: horarioConcatenado,
      plan: planSeleccionado,
      modulo,
      grupo: grupoOpcional || undefined,
      precioFinal: String(precioFinalAMostrar),
      precioRenovacion: precioRenovacion !== '' ? String(precioRenovacion) : String(precioFinalAMostrar),
      fechaInicio,
      fechaTermino,
    });

    setCargando(false);

    if (result.status === 'success') {
      setLink(result.link ?? null);
    } else {
      setError(result.message || 'No se pudo generar el link');
    }
  } // <-- ESTA LLAVE FALTABA: cierra handleGenerarLink correctamente

  async function handleCopiar() {
    if (!link) return;
    await navigator.clipboard.writeText(link);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  async function handleEnviarCorreo() {
    setCargando(true);
    setMensajeCarga('Enviando correo al lead...');
    setError(null);
    const result = await enviarLinkPorCorreo(idLead);
    setCargando(false);
    if (result.status === 'success') {
      setEnviado(true);
      setTimeout(() => setEnviado(false), 3000);
    } else {
      setError(result.message || 'No se pudo enviar el correo');
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 relative">
      {cargando && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-white/80 backdrop-blur-sm rounded-2xl">
          <i className="fa-solid fa-circle-notch fa-spin text-blue-600 text-3xl"></i>
          <p className="text-sm text-slate-700 font-medium">{mensajeCarga}</p>
        </div>
      )}

      <ConfirmModal
        abierto={!!modalPendiente}
        titulo="Cambio de estatus automático"
        mensaje={`"${modalPendiente}" normalmente se actualiza automáticamente. ¿Forzar este cambio?`}
        onConfirmar={() => { if (modalPendiente) aplicarStatus(modalPendiente); setModalPendiente(null); }}
        onCancelar={() => setModalPendiente(null)}
      />

      <div className="flex flex-wrap items-center justify-between gap-4 mb-4 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <i className="fa-solid fa-sliders text-slate-400"></i>
            Gestión e Inscripción
          </h2>
          {(cursoInteres || nivelAlumno) && (
            <p className="text-sm text-slate-500 mt-1">
              {cursoInteres && (
                <>Curso de interés: <span className="font-medium text-slate-700">{cursoInteres}</span></>
              )}
              {nivelAlumno && (
                <span className="ml-2 inline-block px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-xs font-semibold">
                  Nivel {nivelAlumno}
                </span>
              )}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => setTabActivo('seguimiento')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              tabActivo === 'seguimiento'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Seguimiento y Estatus
          </button>
          <button
            type="button"
            onClick={() => setTabActivo('inscripcion')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              tabActivo === 'inscripcion'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Acuerdo y Link
          </button>
        </div>
      </div>

      {tabActivo === 'seguimiento' && (
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Estatus actual del embudo</p>
            <p className="text-sm text-slate-600">
              {status === 'Listo para inscribir'
                ? 'El prospecto está listo. Cambia a la pestaña "Acuerdo y Link" para generar su enlace.'
                : 'Actualiza la etapa del prospecto conforme avanza tu seguimiento.'}
            </p>
          </div>
          <select
            value={status}
            disabled={cargando}
            onChange={(e) => {
              const val = e.target.value;
              handleChangeStatus(val);
              if (val === 'Listo para inscribir') setTabActivo('inscripcion');
            }}
            className="border border-slate-200 bg-white text-slate-800 font-semibold text-sm px-4 py-2.5 rounded-xl cursor-pointer hover:bg-slate-50 transition focus:outline-none focus:ring-2 focus:ring-blue-500 shrink-0"
          >
            {OPCIONES_STATUS.map((opcion) => (
              <option key={opcion} value={opcion}>{opcion}</option>
            ))}
          </select>
        </div>
      )}

      <div className={`${tabActivo === 'inscripcion' ? 'block' : 'hidden'} transition-all duration-300`}>
        {!habilitado && (
          <div className="flex items-center justify-center gap-2 text-sm text-slate-500 bg-slate-50 border border-slate-100 py-3 rounded-xl">
            <i className="fa-solid fa-lock"></i>
            Cambia el estatus a &quot;Listo para inscribir&quot; para configurar los datos.
          </div>
        )}

        {habilitado && !link && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-slate-600 text-xs font-semibold mb-1 block">Fecha de inicio *</label>
                <input type="date" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="text-slate-600 text-xs font-semibold mb-1 block">Fecha de término</label>
                <input type="date" value={fechaTermino} onChange={(e) => setFechaTermino(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="text-slate-600 text-xs font-semibold mb-1 block">Módulo asignado *</label>
                <select value={modulo} onChange={(e) => setModulo(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Selecciona...</option>
                  {OPCIONES_MODULO.map((mod) => (
                    <option key={mod.value} value={mod.value}>{mod.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-slate-600 text-xs font-semibold mb-2 block">Días de clase *</label>
              <div className="flex flex-wrap gap-2">
                {DIAS.map((dia) => (
                  <button key={dia} type="button" onClick={() => toggleDia(dia)}
                    className={`text-xs px-4 py-2 rounded-lg border transition-all ${
                      diasSeleccionados.includes(dia)
                        ? 'bg-blue-600 text-white border-blue-600 font-medium shadow-sm'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}>
                    {dia}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-slate-600 text-xs font-semibold mb-1 block">Hora inicio *</label>
                <select value={horaInicio} onChange={(e) => setHoraInicio(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800">
                  <option value="">Selecciona...</option>
                  {HORAS.map((h) => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
              <div>
                <label className="text-slate-600 text-xs font-semibold mb-1 block">Hora fin *</label>
                <select value={horaFin} onChange={(e) => setHoraFin(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800">
                  <option value="">Selecciona...</option>
                  {HORAS.map((h) => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <label className="text-slate-800 text-sm font-bold mb-3 block">Selección de Plan y Precio</label>

              {planesDisponibles.length > 0 ? (
                <div className="space-y-2 mb-4">
                  {planesDisponibles.map((plan) => (
                    <label key={plan.nombre}
                      className={`flex items-center justify-between border rounded-lg px-4 py-3 cursor-pointer transition-all ${
                        planSeleccionado === plan.nombre ? 'bg-blue-50 border-blue-300 ring-1 ring-blue-300' : 'bg-white border-slate-200 hover:border-blue-200'
                      }`}>
                      <div className="flex items-center gap-3">
                        <input type="radio" name="plan" checked={planSeleccionado === plan.nombre} onChange={() => handleSelectPlan(plan.nombre)} className="accent-blue-600 w-4 h-4" />
                        <div>
                          <p className="text-slate-800 text-sm font-bold">{plan.nombre}</p>
                          <p className="text-slate-500 text-xs">{plan.duracion}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        {plan.precioRegular && plan.precioRegular !== '-' && <p className="text-slate-400 text-xs line-through">${plan.precioRegular}</p>}
                        <p className="text-blue-700 font-bold text-sm">{plan.precioOferta === '-' ? 'Por definir' : `$${plan.precioOferta}`}</p>
                      </div>
                    </label>
                  ))}
                </div>
              ) : (
                <input type="text" value={planSeleccionado} onChange={(e) => setPlanSeleccionado(e.target.value)} placeholder="Escribe el plan manualmente" className="w-full mb-4 bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800" />
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-200">
                <div>
                  <label className="text-slate-500 text-xs font-semibold mb-1 block">Descuento (%)</label>
                  <input type="number" min="0" max="100" value={porcentajeDescuento} onChange={(e) => { setPorcentajeDescuento(Number(e.target.value)); setPrecioFinalCustom(''); }}
                    disabled={precioBase === 0}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 disabled:opacity-50" />
                </div>
                <div>
                  <label className="text-slate-500 text-xs font-semibold mb-1 block">Precio Manual ($)</label>
                  <input type="number" value={precioFinalCustom} onChange={(e) => setPrecioFinalCustom(e.target.value)} placeholder="Sobrescribir precio"
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800" />
                </div>
              {/* --- NUEVO CAMPO: PRECIO RENOVACIÓN --- */}
                <div>
                  <label className="text-slate-500 text-xs font-semibold mb-1 block">Mensualidad Base ($)</label>
                  <input type="number" value={precioRenovacion} onChange={(e) => setPrecioRenovacion(e.target.value)} placeholder="Cobro recurrente"
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800" />
                </div>
                <div className="bg-blue-600 text-white rounded-lg p-3 flex flex-col justify-center items-center shadow-inner">
                  <span className="text-xs text-blue-200 font-medium">PRECIO FINAL</span>
                  <span className="text-lg font-bold">
                    ${Number(precioFinalAMostrar).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <label className="text-slate-600 text-xs font-semibold mb-1 block">Grupo (opcional)</label>
              <input value={grupoOpcional} onChange={(e) => setGrupoOpcional(e.target.value)} placeholder="Dejar vacío si aún no aplica"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800" />
            </div>

            <button onClick={handleGenerarLink} disabled={cargando}
              className="w-full flex items-center justify-center gap-2 bg-brand-yellow text-slate-900 font-bold text-sm py-3 rounded-xl hover:bg-yellow-400 transition-all shadow-sm">
              <i className="fa-solid fa-link"></i> Generar link
            </button>
          </div>
        )}

        {habilitado && link && (
          <div className="flex flex-col gap-3 mt-4 bg-slate-50 border border-slate-200 p-5 rounded-xl">
            <p className="text-sm font-bold text-slate-800 mb-1">¡Link generado con éxito!</p>
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-4 py-3 shadow-sm">
              <i className="fa-solid fa-circle-check text-green-500"></i>
              <span className="text-sm text-slate-600 truncate flex-1">{link}</span>
            </div>
            <div className="flex gap-3 mt-2">
              <button onClick={handleCopiar} disabled={cargando}
                className="flex-1 flex items-center justify-center gap-2 bg-white border border-slate-200 text-slate-700 text-sm font-semibold px-4 py-2.5 rounded-lg hover:bg-slate-50 transition-all shadow-sm">
                <i className={`fa-solid ${copiado ? 'fa-check text-green-500' : 'fa-copy'}`}></i>
                {copiado ? '¡Copiado!' : 'Copiar link'}
              </button>
              <button onClick={handleEnviarCorreo} disabled={cargando}
                className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white text-sm font-semibold px-4 py-2.5 rounded-lg hover:bg-blue-700 transition-all shadow-sm">
                <i className={`fa-solid ${enviado ? 'fa-check' : 'fa-envelope'}`}></i>
                {enviado ? '¡Enviado!' : 'Enviar por correo'}
              </button>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-200">
              <button
                onClick={() => setLink(null)}
                disabled={cargando}
                className="w-full flex items-center justify-center gap-2 text-slate-500 text-xs font-semibold py-2 hover:text-blue-600 transition-colors"
              >
                <i className="fa-solid fa-pen-to-square"></i> Modificar datos del link
              </button>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600 flex items-center gap-2">
          <i className="fa-solid fa-triangle-exclamation"></i> {error}
        </div>
      )}
    </div>
  );
}