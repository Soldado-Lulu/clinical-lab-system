import { useEffect, useState } from 'react';
import { Users, CalendarCheck, Wallet, FlaskConical, UserPlus, FileSpreadsheet } from 'lucide-react';
import { api } from '../api';
import type { DashboardStats, ExamType, LaboratorioConfig, Paciente } from '../types';
import { EXAM_CATALOG } from '../types';

interface Props {
  lab: LaboratorioConfig;
  onNewPaciente: () => void;
  onOpenReportes: () => void;
  onSelectPaciente: (paciente: Paciente, exam?: ExamType) => void;
}

export function DashboardPage({ lab, onNewPaciente, onOpenReportes, onSelectPaciente }: Props) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getStats()
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !stats) {
    return <div className="p-8 text-sm text-slate-500">Cargando panel principal...</div>;
  }

  const { totales, recientes } = stats;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Panel Principal</h1>
          <p className="text-sm text-slate-500">{lab.nombre} — Resumen operativo y accesos rápidos</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onNewPaciente}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sky-700 cursor-pointer"
          >
            <UserPlus className="h-4 w-4" />
            Nuevo Paciente
          </button>
          <button
            onClick={onOpenReportes}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Ver Reportes
          </button>
        </div>
      </div>

      {/* Tarjetas de métricas */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Total Pacientes</span>
            <Users className="h-5 w-5 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{totales.totalPacientes.toLocaleString()}</p>
          <p className="mt-1 text-xs text-slate-500">Registrados en base de datos</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Atendidos Hoy</span>
            <CalendarCheck className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{totales.pacientesHoy}</p>
          <p className="mt-1 text-xs text-emerald-700">
            Ingresos hoy: {lab.moneda} {totales.ingresosHoy.toFixed(2)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Saldo Laboratorio</span>
            <FlaskConical className="h-5 w-5 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {lab.moneda} {totales.totalLab.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
          </p>
          <p className="mt-1 text-xs text-slate-500">Acumulado neto</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Saldo Médicos</span>
            <Wallet className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {lab.moneda} {totales.totalMedicos.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
          </p>
          <p className="mt-1 text-xs text-slate-500">Total comisiones acumuladas</p>
        </div>
      </div>

      {/* Últimos 10 pacientes */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-3.5 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800">Últimos Pacientes Registrados</h2>
          <span className="text-xs text-slate-500">Haz clic en un paciente o examen para abrirlo</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-2.5">Paciente</th>
                <th className="px-4 py-2.5">Fecha</th>
                <th className="px-4 py-2.5">Médico</th>
                <th className="px-4 py-2.5 text-right">Total</th>
                <th className="px-4 py-2.5">Exámenes Registrados</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recientes.map((p) => (
                <tr key={p.id} className="hover:bg-sky-50/50 transition-colors">
                  <td className="px-4 py-2.5">
                    <button
                      onClick={() => onSelectPaciente(p)}
                      className="font-semibold text-sky-800 hover:underline text-left cursor-pointer"
                    >
                      {[p.nombre, p.apellido, p.apellido_m].filter(Boolean).join(' ')}
                    </button>
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">{p.fecha}</td>
                  <td className="px-4 py-2.5 text-slate-700">{p.medico || 'Particular'}</td>
                  <td className="px-4 py-2.5 text-right font-semibold text-slate-800">
                    {lab.moneda} {Number(p.cuenta).toFixed(2)}
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex flex-wrap gap-1">
                      {EXAM_CATALOG.map((ex) => {
                        const key = `has_${ex.id}` as keyof Paciente;
                        if (!p[key]) return null;
                        return (
                          <button
                            key={ex.id}
                            onClick={() => onSelectPaciente(p, ex.id)}
                            className="rounded bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-800 hover:bg-sky-200 cursor-pointer"
                          >
                            {ex.short}
                          </button>
                        );
                      })}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
