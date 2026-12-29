import { useCallback, useEffect, useState } from 'react';
import {
  Search,
  Trash2,
  Printer,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Pencil,
  Calendar,
  CalendarRange,
} from 'lucide-react';
import { api } from '../api';
import { EXAM_CATALOG, type ExamType, type LaboratorioConfig, type Paciente, type PacientesResponse } from '../types';

interface Props {
  lab: LaboratorioConfig;
  onSelectPaciente: (paciente: Paciente, exam?: ExamType) => void;
  onEditPaciente: (paciente: Paciente) => void;
}

type DateFilterMode = 'gestion_mes' | 'intervalo';

const MESES: { value: string; label: string }[] = [
  { value: '', label: 'Todos los meses' },
  { value: '01', label: 'Enero' },
  { value: '02', label: 'Febrero' },
  { value: '03', label: 'Marzo' },
  { value: '04', label: 'Abril' },
  { value: '05', label: 'Mayo' },
  { value: '06', label: 'Junio' },
  { value: '07', label: 'Julio' },
  { value: '08', label: 'Agosto' },
  { value: '09', label: 'Septiembre' },
  { value: '10', label: 'Octubre' },
  { value: '11', label: 'Noviembre' },
  { value: '12', label: 'Diciembre' },
];

export function ReportesPage({ lab, onSelectPaciente, onEditPaciente }: Props) {
  const [medicos, setMedicos] = useState<string[]>([]);
  const [gestiones, setGestiones] = useState<string[]>([]);

  const [modoFecha, setModoFecha] = useState<DateFilterMode>('gestion_mes');
  const [gestion, setGestion] = useState('');
  const [mes, setMes] = useState('');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');

  const [q, setQ] = useState('');
  const [medico, setMedico] = useState('Todos');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<PacientesResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getMedicos().then(setMedicos).catch(() => {});
    api.getGestiones().then(setGestiones).catch(() => {});
  }, []);

  const invalidRange = modoFecha === 'intervalo' && Boolean(desde && hasta && desde > hasta);

  const load = useCallback(async () => {
    if (invalidRange) return;
    setLoading(true);
    try {
      const res = await api.getPacientes({
        page,
        limit: 20,
        medico: medico === 'Todos' ? '' : medico,
        q,
        gestion: modoFecha === 'gestion_mes' ? gestion : '',
        mes: modoFecha === 'gestion_mes' ? mes : '',
        desde: modoFecha === 'intervalo' ? desde : '',
        hasta: modoFecha === 'intervalo' ? hasta : '',
      });
      setResult(res);
    } finally {
      setLoading(false);
    }
  }, [page, medico, q, modoFecha, gestion, mes, desde, hasta, invalidRange]);

  useEffect(() => {
    const t = setTimeout(() => {
      load();
    }, 150);
    return () => clearTimeout(t);
  }, [load]);

  const handleSwitchMode = (nextMode: DateFilterMode) => {
    setModoFecha(nextMode);
    setPage(1);
  };

  const handleReset = () => {
    setQ('');
    setMedico('Todos');
    setGestion('');
    setMes('');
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

  const mesLabel = MESES.find((m) => m.value === mes)?.label || '';
  const periodoResumen =
    modoFecha === 'intervalo'
      ? desde || hasta
        ? `Intervalo: ${desde || '...'} al ${hasta || '...'}`
        : 'Todas las fechas'
      : gestion || mes
        ? `${mes ? mesLabel : 'Todo el año'}${gestion ? ` — Gestión ${gestion}` : ''}`
        : 'Todas las gestiones';

  return (
    <div className="space-y-4">
      {/* Cabecera en pantalla */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Historial y Reportes</h1>
          <p className="text-sm text-slate-500">
            Filtra por gestión (año), mes, intervalo de fechas, médico o paciente con totales automáticos.
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-900 cursor-pointer"
        >
          <Printer className="h-3.5 w-3.5" />
          Imprimir Reporte / Liquidación
        </button>
      </div>

      {/* Cabecera solo para impresión */}
      <div className="hidden print:block border-b-2 border-slate-800 pb-2 mb-3">
        <h2 className="text-base font-extrabold uppercase text-slate-900">{lab.nombre} — Reporte</h2>
        <p className="text-xs text-slate-700">
          Período: <strong>{periodoResumen}</strong> • Médico: <strong>{medico}</strong>
        </p>
      </div>

      {/* Panel de Filtros (no se imprime) */}
      <div className="no-print rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
        {/* Selector de modo de fecha */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
          <div className="inline-flex rounded-lg bg-slate-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => handleSwitchMode('gestion_mes')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition-colors cursor-pointer ${
                modoFecha === 'gestion_mes'
                  ? 'bg-white text-sky-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              Por Gestión y Mes
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('intervalo')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition-colors cursor-pointer ${
                modoFecha === 'intervalo'
                  ? 'bg-white text-sky-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CalendarRange className="h-3.5 w-3.5" />
              Intervalo de Fechas
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-sky-800">
              {periodoResumen}
            </span>
            <button
              type="button"
              onClick={handleReset}
              title="Limpiar todos los filtros"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Limpiar
            </button>
          </div>
        </div>

        {/* Campos de filtro */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Búsqueda de texto */}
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

          {/* Médico */}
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

          {/* Gestión y Mes vs Intervalo */}
          {modoFecha === 'gestion_mes' ? (
            <>
              <div className="md:col-span-2">
                <select
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium focus:border-sky-500 focus:outline-none"
                  value={gestion}
                  onChange={(e) => {
                    setGestion(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">Todas las gestiones</option>
                  {gestiones.map((g) => (
                    <option key={g} value={g}>
                      Gestión {g}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-3">
                <select
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium focus:border-sky-500 focus:outline-none"
                  value={mes}
                  onChange={(e) => {
                    setMes(e.target.value);
                    setPage(1);
                  }}
                >
                  {MESES.map((m) => (
                    <option key={m.value || 'all'} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : (
            <>
              <div className="md:col-span-2">
                <input
                  type="date"
                  aria-label="Fecha desde"
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm focus:border-sky-500 focus:outline-none"
                  value={desde}
                  onChange={(e) => {
                    setDesde(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
              <div className="md:col-span-3">
                <input
                  type="date"
                  aria-label="Fecha hasta"
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm focus:border-sky-500 focus:outline-none"
                  value={hasta}
                  onChange={(e) => {
                    setHasta(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
            </>
          )}
        </div>

        {invalidRange && (
          <p className="text-xs font-semibold text-rose-600">
            La fecha "Desde" no puede ser mayor que la fecha "Hasta".
          </p>
        )}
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
            <span className="text-xs font-semibold text-sky-800">
              Total General ({result.pagination.totalRegistros} registros)
            </span>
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
                        title="Abrir paciente"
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
