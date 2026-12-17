'use client';

import { useState } from 'react';
import { BotonAtrasDinamico } from '@/components/BotonAtrasDinamico';

export function EncuestasClient({ encuestas }: { encuestas: any[] }) {
  const [mostrarModal, setMostrarModal] = useState(false);

  const alumnosEncuestas = encuestas.filter(
    (e) => String(e.Rol).toLowerCase() === 'alumno'
  );

  const npsRespuestas = alumnosEncuestas.filter(
    (e) => e.H1 !== undefined && e.H1 !== ''
  );
  const promotores = npsRespuestas.filter((e) => Number(e.H1) >= 9).length;
  const detractores = npsRespuestas.filter((e) => Number(e.H1) <= 6).length;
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

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <BotonAtrasDinamico
        labelAtras="Regresar a Administración"
        rutaAtras="/admin"
        labelMenu="Menu Principal"
        rutaMenu="/admin"
      />

      <header className="mb-8 mt-4 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Resultados de Encuestas</h1>
          <p className="text-gray-500">Retroalimentación de alumnos y colaboradores</p>
        </div>
        <button
          onClick={() => setMostrarModal(true)}
          className="flex items-center gap-2 bg-brand-dark text-white px-6 py-3 rounded-xl hover:bg-brand-yellow hover:text-brand-dark transition font-semibold shadow-sm"
        >
          <i className="fa-solid fa-chart-simple"></i>
          Ver Métricas Globales
        </button>
      </header>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-600">
              <tr>
                <th className="p-4 font-semibold">Fecha</th>
                <th className="p-4 font-semibold">Alumno / Usuario</th>
                <th className="p-4 font-semibold">Modalidad</th>
                <th className="p-4 font-semibold text-center">NPS (0-10)</th>
                <th className="p-4 font-semibold text-center">Satisfacción (1-5)</th>
                <th className="p-4 font-semibold">Comentario Principal (I1)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {encuestas.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400">
                    No hay encuestas registradas.
                  </td>
                </tr>
              ) : (
                encuestas.map((enc, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 transition">
                    <td className="p-4 text-gray-500 whitespace-nowrap">
                      {enc.Fecha ? new Date(enc.Fecha).toLocaleDateString('es-MX') : '—'}
                    </td>
                    <td className="p-4 font-medium text-gray-900 flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-brand-yellow/20 flex items-center justify-center text-brand-dark">
                        <i className="fa-solid fa-user-graduate"></i>
                      </div>
                      <div>
                        <p>{enc.Nombre}</p>
                        <p className="text-xs text-gray-400 font-normal">{enc.ID_Alumno}</p>
                      </div>
                    </td>
                    <td className="p-4 text-gray-600 capitalize">{enc.Modalidad || 'N/A'}</td>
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
                    <td className="p-4 text-gray-600 max-w-xs truncate" title={enc.I1}>
                      {enc.I1 || <span className="text-gray-300 italic">Sin comentarios</span>}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {mostrarModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-darker/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-brand-dark">Métricas de Calidad</h2>
              <button
                onClick={() => setMostrarModal(false)}
                className="p-2 text-gray-400 hover:bg-gray-100 rounded-full transition"
              >
                <i className="fa-solid fa-xmark text-xl"></i>
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-4">
                  Net Promoter Score (NPS)
                </h3>
                <div className="flex items-end gap-4 mb-4">
                  <span
                    className={`text-5xl font-black ${
                      npsScore > 50
                        ? 'text-green-500'
                        : npsScore > 0
                        ? 'text-brand-yellow'
                        : 'text-red-500'
                    }`}
                  >
                    {npsScore}
                  </span>
                  <span className="text-gray-400 mb-1">Puntos</span>
                </div>
                <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden flex">
                  <div
                    className="h-full bg-red-400"
                    style={{ width: `${(detractores / totalNps) * 100}%` }}
                  ></div>
                  <div
                    className="h-full bg-yellow-400"
                    style={{
                      width: `${((npsRespuestas.length - promotores - detractores) / totalNps) * 100}%`,
                    }}
                  ></div>
                  <div
                    className="h-full bg-green-500"
                    style={{ width: `${(promotores / totalNps) * 100}%` }}
                  ></div>
                </div>
                <div className="flex justify-between mt-2 text-xs text-gray-400 font-medium">
                  <span>Detractores</span>
                  <span>Pasivos</span>
                  <span>Promotores</span>
                </div>
              </div>

              <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-4">
                  Satisfacción General
                </h3>
                <div className="flex items-end gap-2 mb-4">
                  <span className="text-5xl font-black text-brand-dark">{a1Promedio}</span>
                  <span className="text-gray-400 mb-1 font-medium">/ 5.0</span>
                </div>
                <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-yellow rounded-full"
                    style={{ width: `${(Number(a1Promedio) / 5) * 100}%` }}
                  ></div>
                </div>
                <p className="mt-3 text-xs text-gray-500 font-medium">
                  Basado en la pregunta: &quot;Estoy satisfecho con mi experiencia&quot;
                </p>
              </div>
            </div>

            <div className="p-6 bg-gray-50 text-center border-t border-gray-100 text-sm text-gray-500">
              Métricas calculadas en tiempo real basándose en{' '}
              <strong>{alumnosEncuestas.length}</strong> encuestas de alumnos.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
