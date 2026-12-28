import { useCallback, useEffect, useState } from 'react';
import { Search, Trash2, Printer, ChevronLeft, ChevronRight, RotateCcw, Pencil } from 'lucide-react';
import { api } from '../api';
import { EXAM_CATALOG, type ExamType, type LaboratorioConfig, type Paciente, type PacientesResponse } from '../types';

interface Props {
  lab: LaboratorioConfig;
  onSelectPaciente: (paciente: Paciente, exam?: ExamType) => void;
  onEditPaciente: (paciente: Paciente) => void;
}

export function ReportesPage({ lab, onSelectPaciente, onEditPaciente }: Props) {
  const [medicos, setMedicos] = useState<string[]>([]);
  const [q, setQ] = useState('');
  const [medico, setMedico] = useState('Todos');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<PacientesResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getMedicos().then(setMedicos).catch(() => {});
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getPacientes({
        page,
        limit: 20,
        medico: medico === 'Todos' ? '' : medico,
        q,
        desde,
        hasta,
      });
      setResult(res);
    } finally {
      setLoading(false);
    }
  }, [page, medico, q, desde, hasta]);

  useEffect(() => {
    const t = setTimeout(() => {
      load();
    }, 150);
    return () => clearTimeout(t);
  }, [load]);

  const handleReset = () => {
    setQ('');
    setMedico('Todos');
    setDesde('');
    setHasta('');
    setPage(1);
  };

  const handleDelete = async (p: Paciente) => {
    const nombre = [p.nombre, p.apellido, p.apellido_m].filter(Boolean).join(' ');
    if (!confirm(`¿Seguro que deseas eliminar a "${nombre}" del listado?`)) return;
    await api.deletePaciente(p.id);
    load();
  };

  return (
    <div className="space-y-4">
      {/* Cabecera */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Historial y Reportes</h1>
          <p className="text-sm text-slate-500">
            Búsqueda instantánea, filtros combinados, liquidación por médico e impresión de resumen.
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-900 cursor-pointer"
        >
          <Printer className="h-3.5 w-3.5" />
          Imprimir Liquidación / Reporte
        </button>
      </div>

      {/* Filtros (no se imprimen) */}
      <div className="no-print grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-12">
        <div className="md:col-span-4 relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar paciente, apellido, código..."
            className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className="md:col-span-3">
          <select
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            value={medico}
            onChange={(e) => {
              setMedico(e.target.value);
              setPage(1);
            }}
          >
            <option value="Todos">Todos los médicos</option>
            {medicos.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <input
            type="date"
            className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm focus:border-sky-500 focus:outline-none"
            value={desde}
            onChange={(e) => {
              setDesde(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className="md:col-span-2">
          <input
            type="date"
            className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm focus:border-sky-500 focus:outline-none"
            value={hasta}
            onChange={(e) => {
              setHasta(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className="md:col-span-1 flex items-center justify-end">
          <button
            type="button"
            onClick={handleReset}
            title="Limpiar filtros"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 p-2 text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Totales */}
      {result && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
            <span className="text-xs font-semibold text-amber-800">Total Médicos</span>
            <p className="text-xl font-bold text-amber-950">
              {lab.moneda} {result.totales.totalDoctor.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
            <span className="text-xs font-semibold text-emerald-800">Total Laboratorio</span>
            <p className="text-xl font-bold text-emerald-950">
              {lab.moneda} {result.totales.totalLab.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3">
            <span className="text-xs font-semibold text-sky-800">Total General ({result.pagination.totalRegistros} registros)</span>
            <p className="text-xl font-bold text-sky-950">
              {lab.moneda} {result.totales.totalGeneral.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>
      )}

      {/* Tabla */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[11px]">
              <tr>
                <th className="px-3 py-2.5">Paciente</th>
                <th className="px-3 py-2.5">Fecha</th>
                <th className="px-3 py-2.5">Médico</th>
                <th className="px-3 py-2.5 text-right">Saldo Dr.</th>
                <th className="px-3 py-2.5 text-right">Saldo Lab.</th>
                <th className="px-3 py-2.5 text-right">Total</th>
                <th className="px-3 py-2.5">Exámenes</th>
                <th className="no-print px-3 py-2.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && !result ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                    Cargando registros...
                  </td>
                </tr>
              ) : result && result.data.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                    No se encontraron pacientes con los filtros aplicados.
                  </td>
                </tr>
              ) : (
                result?.data.map((p) => (
                  <tr key={p.id} className="hover:bg-sky-50/40">
                    <td className="px-3 py-2">
                      <button
                        onClick={() => onSelectPaciente(p)}
                        className="font-semibold text-sky-800 hover:underline text-left cursor-pointer"
                      >
                        {[p.nombre, p.apellido, p.apellido_m].filter(Boolean).join(' ')}
                      </button>
                      {p.telefono && <div className="text-[10px] text-slate-400">Tel: {p.telefono}</div>}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-slate-600">{p.fecha}</td>
                    <td className="px-3 py-2 text-slate-700">{p.medico || 'Particular'}</td>
                    <td className="px-3 py-2 text-right text-amber-800 font-medium">
                      {Number(p.saldo_medico).toFixed(2)}
                    </td>
                    <td className="px-3 py-2 text-right text-emerald-800 font-medium">
                      {Number(p.saldo_lab).toFixed(2)}
                    </td>
                    <td className="px-3 py-2 text-right font-bold text-slate-900">
                      {Number(p.cuenta).toFixed(2)}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap gap-1">
                        {EXAM_CATALOG.map((ex) => {
                          const has = Boolean(p[`has_${ex.id}` as keyof Paciente]);
                          if (!has) return null;
                          return (
                            <button
                              key={ex.id}
                              onClick={() => onSelectPaciente(p, ex.id)}
                              className="rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-semibold text-sky-800 hover:bg-sky-200 cursor-pointer"
                            >
                              {ex.short}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                    <td className="no-print px-3 py-2 text-right whitespace-nowrap">
                      <button
                        onClick={() => onEditPaciente(p)}
                        title="Editar paciente"
                        className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-sky-700 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(p)}
                        title="Eliminar paciente"
                        className="rounded p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        {result && (
          <div className="no-print flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
            <span>
              Página <strong>{result.pagination.page}</strong> de <strong>{result.pagination.totalPaginas}</strong> •{' '}
              {result.pagination.totalRegistros} registros
            </span>
            <div className="flex gap-1.5">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-medium hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Anterior
              </button>
              <button
                disabled={page >= result.pagination.totalPaginas}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-medium hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
              >
                Siguiente <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
