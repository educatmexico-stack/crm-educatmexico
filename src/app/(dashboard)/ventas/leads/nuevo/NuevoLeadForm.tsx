'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { crearLeadManual } from '../../actions';

const FUENTES = ['Facebook', 'WhatsApp', 'Volanteo', 'Recomendación', 'Sitio web', 'Iba pasando', 'Otro'];
const CURSOS = ['Inglés', 'Francés', 'Empresarial', 'CDPD'];
const NIVELES = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export function NuevoLeadForm() {
  const router = useRouter();
  const [fuenteSeleccionada, setFuenteSeleccionada] = useState('Facebook');
  const [fuenteCustom, setFuenteCustom] = useState('');
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');
  const [tieneExamen, setTieneExamen] = useState(false);
  const [nivel, setNivel] = useState('');
  const [curso, setCurso] = useState('Inglés');
  const [tipoEnvio, setTipoEnvio] = useState<'brochure' | 'brochure_examen' | 'ninguno'>('brochure');
  const [notas, setNotas] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setEnviando(true);

    const fuenteFinal = fuenteSeleccionada === 'Otro' ? fuenteCustom.trim() : fuenteSeleccionada;

    if (!nombre.trim() || !curso) {
      setError('Nombre y curso de interés son obligatorios.');
      setEnviando(false);
      return;
    }

    const payload = {
      fuente: fuenteFinal,
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      correo: correo.trim(),
      telefono: telefono.trim(),
      nivel: tieneExamen ? nivel : '',
      curso,
      tipoEnvio,
      notas: notas.trim(),
    };

    const result = await crearLeadManual(payload);
    setEnviando(false);

    if (result.status === 'success') {
      router.push('/ventas/bandeja');
    } else {
      setError(result.message || 'No se pudo registrar el lead. Intenta de nuevo.');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 space-y-6 max-w-2xl mx-auto">
      
      {/* Fuente */}
      <div>
        <label className="text-slate-700 font-semibold text-sm block mb-2">Fuente *</label>
        <div className="flex gap-3 flex-wrap">
          <select
            value={fuenteSeleccionada}
            onChange={(e) => setFuenteSeleccionada(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all cursor-pointer"
          >
            {FUENTES.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
          {fuenteSeleccionada === 'Otro' && (
            <input
              type="text"
              value={fuenteCustom}
              onChange={(e) => setFuenteCustom(e.target.value)}
              placeholder="Especifica la fuente"
              className="flex-1 min-w-[200px] bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          )}
        </div>
      </div>

      {/* Nombre y Apellido */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="text-slate-700 font-semibold text-sm block mb-2">Nombre *</label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
            className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
          />
        </div>
        <div>
          <label className="text-slate-700 font-semibold text-sm block mb-2">Apellido *</label>
          <input
            type="text"
            value={apellido}
            onChange={(e) => setApellido(e.target.value)}
            required
            className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
          />
        </div>
      </div>

      {/* Correo y Teléfono */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="text-slate-700 font-semibold text-sm block mb-2">Correo</label>
          <input
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
          />
        </div>
        <div>
          <label className="text-slate-700 font-semibold text-sm block mb-2">Teléfono *</label>
          <input
            type="tel"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            required
            className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
          />
        </div>
      </div>

      {/* Curso */}
      <div>
        <label className="text-slate-700 font-semibold text-sm block mb-2">Curso de interés *</label>
        <select
          value={curso}
          onChange={(e) => setCurso(e.target.value)}
          className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all cursor-pointer"
        >
          {CURSOS.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Tipo de envío automático */}
      <div>
        <label className="text-slate-700 font-semibold text-sm block mb-3">¿Qué quieres enviarle al registrar?</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { value: 'brochure', label: 'Solo brochure', icon: 'fa-file-pdf' },
            { value: 'brochure_examen', label: 'Brochure + examen', icon: 'fa-clipboard-list' },
            { value: 'ninguno', label: 'Nada por ahora', icon: 'fa-ban' },
          ].map((op) => (
            <button
              key={op.value}
              type="button"
              onClick={() => setTipoEnvio(op.value as typeof tipoEnvio)}
              className={`flex flex-col items-center gap-2 px-4 py-4 rounded-xl border text-xs font-bold transition-all duration-300 ${
                tipoEnvio === op.value
                  ? 'bg-blue-50 border-blue-300 text-blue-700 ring-1 ring-blue-300 shadow-sm'
                  : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 hover:border-slate-300'
              }`}
            >
              <i className={`fa-solid ${op.icon} text-lg mb-1`}></i>
              {op.label}
            </button>
          ))}
        </div>
      </div>

      {/* Examen presencial (opcional) */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
        <label className="flex items-center gap-3 cursor-pointer group">
          <input
            type="checkbox"
            checked={tieneExamen}
            onChange={(e) => {
              setTieneExamen(e.target.checked);
              if (!e.target.checked) setNivel('');
            }}
            className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
          />
          <span className="text-sm font-semibold text-slate-700 group-hover:text-slate-900 transition-colors">
            Este prospecto ya hizo un examen de nivel en papel
          </span>
        </label>

        {tieneExamen && (
          <div className="mt-4 pl-7 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="flex items-start gap-3 mb-4 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">
              <i className="fa-solid fa-triangle-exclamation mt-0.5 text-amber-500 text-sm"></i>
              <span className="leading-relaxed font-medium">
                Solo llena el nivel si el examen ya fue calificado manualmente. Si el prospecto hará el examen digital después, deja este campo vacío.
              </span>
            </div>
            <label className="text-slate-700 font-semibold text-xs block mb-1">Nivel asignado</label>
            <select
              value={nivel}
              onChange={(e) => setNivel(e.target.value)}
              className="w-full bg-white border border-slate-200 text-slate-800 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all cursor-pointer"
            >
              <option value="">Selecciona nivel</option>
              {NIVELES.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Notas */}
      <div>
        <label className="text-slate-700 font-semibold text-sm block mb-2">Notas iniciales</label>
        <textarea
          value={notas}
          onChange={(e) => setNotas(e.target.value)}
          rows={3}
          placeholder="Contexto adicional sobre el prospecto, cómo llegó, qué preguntó, etc."
          className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none placeholder-slate-400"
        />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 text-red-600 text-sm font-medium p-3 rounded-xl flex items-center gap-2">
          <i className="fa-solid fa-triangle-exclamation"></i> {error}
        </div>
      )}

      {/* Botones de Acción */}
      <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex-1 bg-white border border-slate-200 text-slate-600 text-sm font-bold py-3 rounded-xl hover:bg-slate-50 hover:text-slate-900 transition-all duration-300"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={enviando}
          className="flex-1 bg-blue-600 text-white text-sm font-bold py-3 rounded-xl hover:bg-blue-700 hover:shadow-md transition-all duration-300 disabled:opacity-60 disabled:hover:shadow-none flex justify-center items-center gap-2"
        >
          {enviando ? (
            <><i className="fa-solid fa-circle-notch fa-spin"></i> Registrando...</>
          ) : (
            'Registrar lead'
          )}
        </button>
      </div>
    </form>
  );
}