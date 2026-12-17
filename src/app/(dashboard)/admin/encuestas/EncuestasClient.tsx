'use client';

import { useMemo, useState } from 'react';
import { BotonAtrasDinamico } from '@/components/BotonAtrasDinamico';
import type { CrmSurvey } from '@/types/crm';

type FiltroNps = 'Todos' | 'Detractores' | 'Pasivos' | 'Promotores';

export function EncuestasClient({ encuestas }: { encuestas: CrmSurvey[] }) {
  const [filtroNps, setFiltroNps] = useState<FiltroNps>('Todos');
  const [filtroModalidad, setFiltroModalidad] = useState('Todas');
  const [encuestaSeleccionada, setEncuestaSeleccionada] = useState<CrmSurvey | null>(null);

  const alumnosEncuestas = encuestas.filter(
    (e) => String(e.Rol).toLowerCase() === 'alumno'
  );

  const npsRespuestas = alumnosEncuestas.filter(
    (e) => e.H1 !== undefined && e.H1 !== ''
  );
  const promotores = npsRespuestas.filter((e) => Number(e.H1) >= 9).length;
  const detractores = npsRespuestas.filter((e) => Number(e.H1) <= 6).length;
  const pasivos = npsRespuestas.length - promotores - detractores;
  const npsScore =
    npsRespuestas.length > 0
      ? Math.round(((promotores - detractores) / npsRespuestas.length) * 100)
      : 0;

  const a1Respuestas = alumnosEncuestas.filter(
    (e) => e.A1 !== undefined && e.A1 !== ''
  );
  const a1Promedio =
    a1Respuestas.length > 0
      ? (
          a1Respuestas.reduce((acc, e) => acc + Number(e.A1), 0) /
          a1Respuestas.length
        ).toFixed(1)
      : '0.0';

  const totalNps = npsRespuestas.length || 1;

  const modalidades = useMemo(() => {
    return Array.from(
      new Set(encuestas.map((e) => String(e.Modalidad || 'N/A').trim()).filter(Boolean))
    ).sort();
  }, [encuestas]);

  const encuestasFiltradas = useMemo(() => {
    return encuestas.filter((enc) => {
      const mod = String(enc.Modalidad || 'N/A').trim();
      if (filtroModalidad !== 'Todas' && mod !== filtroModalidad) return false;

      if (filtroNps !== 'Todos') {
        if (enc.H1 === undefined || enc.H1 === '') return false;
        const h1 = Number(enc.H1);
        if (filtroNps === 'Detractores' && h1 > 6) return false;
        if (filtroNps === 'Pasivos' && (h1 < 7 || h1 > 8)) return false;
        if (filtroNps === 'Promotores' && h1 < 9) return false;
      }
      return true;
    });
  }, [encuestas, filtroNps, filtroModalidad]);

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <BotonAtrasDinamico
        labelAtras="Regresar a Administración"
        rutaAtras="/admin"
        labelMenu="Menu Principal"
        rutaMenu="/admin"
      />

      <header className="mt-4">
        <h1 className="text-3xl font-bold text-slate-900">Resultados de Encuestas</h1>
        <p className="text-slate-500 font-medium">
          Retroalimentación de alumnos y seguimiento a detractores
        </p>
      </header>

      {/* KPIs Globales visibles directamente */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Net Promoter Score (NPS)
            </h3>
            <span className="text-xs text-slate-400 font-medium">
              {npsRespuestas.length} respuestas
            </span>
          </div>
          <div className="flex items-end gap-3 mb-4">
            <span
              className={`text-4xl font-black ${
                npsScore > 50
                  ? 'text-emerald-600'
                  : npsScore > 0
                  ? 'text-amber-500'
                  : 'text-red-600'
              }`}
            >
              {npsScore}
            </span>
            <span className="text-slate-400 text-sm mb-1">Puntos</span>
          </div>
          <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden flex">
            <div className="h-full bg-red-400" style={{ width: `${(detractores / totalNps) * 100}%` }}></div>
            <div className="h-full bg-amber-400" style={{ width: `${(pasivos / totalNps) * 100}%` }}></div>
            <div className="h-full bg-emerald-500" style={{ width: `${(promotores / totalNps) * 100}%` }}></div>
          </div>
          <div className="flex justify-between mt-2 text-xs text-slate-500 font-medium">
            <span>Detractores ({detractores})</span>
            <span>Pasivos ({pasivos})</span>
            <span>Promotores ({promotores})</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Satisfacción General
              </h3>
              <span className="text-xs text-slate-400 font-medium">
                {a1Respuestas.length} evaluaciones
              </span>
            </div>
            <div className="flex items-end gap-2 mb-4">
              <span className="text-4xl font-black text-brand-dark">{a1Promedio}</span>
              <span className="text-slate-400 mb-1 font-medium">/ 5.0</span>
            </div>
            <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-brand-yellow rounded-full"
                style={{ width: `${(Number(a1Promedio) / 5) * 100}%` }}
              ></div>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500 font-medium">
            Basado en la pregunta: &quot;Estoy satisfecho con mi experiencia&quot;
          </p>
        </div>
      </div>

      {/* Filtros rápidos */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 flex flex-wrap items-center gap-3">
        <div className="inline-flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
          {(
            [
              { id: 'Todos', label: 'Todos' },
              { id: 'Detractores', label: `Detractores (${detractores})` },
              { id: 'Pasivos', label: `Pasivos (${pasivos})` },
              { id: 'Promotores', label: `Promotores (${promotores})` },
            ] as { id: FiltroNps; label: string }[]
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFiltroNps(opt.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filtroNps === opt.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <select
          value={filtroModalidad}
          onChange={(e) => setFiltroModalidad(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700"
        >
          <option value="Todas">Todas las modalidades</option>
          {modalidades.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>

        <span className="ml-auto text-xs font-semibold text-slate-400">
          {encuestasFiltradas.length} resultados
        </span>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="p-4 font-semibold">Fecha</th>
                <th className="p-4 font-semibold">Alumno / Usuario</th>
                <th className="p-4 font-semibold">Modalidad</th>
                <th className="p-4 font-semibold text-center">NPS (0-10)</th>
                <th className="p-4 font-semibold text-center">Satisfacción (1-5)</th>
                <th className="p-4 font-semibold">Comentario Principal (I1)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {encuestasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    No hay encuestas registradas con estos filtros.
                  </td>
                </tr>
              ) : (
                encuestasFiltradas.map((enc, idx) => (
                  <tr
                    key={idx}
                    onClick={() => setEncuestaSeleccionada(enc)}
                    className="hover:bg-slate-50 transition cursor-pointer"
                  >
                    <td className="p-4 text-slate-500 whitespace-nowrap">
                      {enc.Fecha ? new Date(enc.Fecha).toLocaleDateString('es-MX') : '—'}
                    </td>
                    <td className="p-4 font-medium text-slate-900 flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-brand-yellow/20 flex items-center justify-center text-brand-dark">
                        <i className="fa-solid fa-user-graduate"></i>
                      </div>
                      <div>
                        <p>{enc.Nombre}</p>
                        <p className="text-xs text-slate-400 font-normal">{enc.ID_Alumno}</p>
                      </div>
                    </td>
                    <td className="p-4 text-slate-600 capitalize">{enc.Modalidad || 'N/A'}</td>
                    <td className="p-4 text-center">
                      <span
                        className={`px-2 py-1 rounded-md font-bold text-xs ${
                          Number(enc.H1) >= 9
                            ? 'bg-green-100 text-green-700'
                            : Number(enc.H1) >= 7
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {enc.H1 || '-'}
                      </span>
                    </td>
                    <td className="p-4 text-center text-brand-dark font-semibold">
                      {enc.A1 || '-'}
                    </td>
                    <td className="p-4 text-slate-600 max-w-xs truncate" title="Clic para leer completo">
                      {enc.I1 || <span className="text-slate-300 italic">Sin comentarios</span>}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detalle de Comentario */}
      {encuestaSeleccionada && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-darker/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{encuestaSeleccionada.Nombre}</h2>
                <p className="text-xs text-slate-500">
                  {encuestaSeleccionada.ID_Alumno} • {encuestaSeleccionada.Modalidad || 'N/A'}
                </p>
              </div>
              <button
                onClick={() => setEncuestaSeleccionada(null)}
                className="w-8 h-8 rounded-full text-slate-400 hover:bg-slate-200 flex items-center justify-center"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
                  <p className="text-xs text-slate-400 font-bold uppercase">NPS</p>
                  <p className="text-2xl font-black text-slate-900">{encuestaSeleccionada.H1 || '—'}</p>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
                  <p className="text-xs text-slate-400 font-bold uppercase">Satisfacción</p>
                  <p className="text-2xl font-black text-slate-900">{encuestaSeleccionada.A1 || '—'} / 5</p>
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase mb-2">Comentario completo</p>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-700 whitespace-pre-wrap">
                  {encuestaSeleccionada.I1 || 'El usuario no dejó comentarios adicionales.'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
