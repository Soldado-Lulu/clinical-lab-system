import { useEffect, useState, type FormEvent } from 'react';
import { Save, ArrowRight, RotateCcw } from 'lucide-react';
import { api } from '../api';
import type { LaboratorioConfig, Paciente } from '../types';

interface Props {
  lab: LaboratorioConfig;
  editingPaciente?: Paciente | null;
  onSaved: (paciente: Paciente) => void;
  onCancelEdit?: () => void;
}

export function RegistroPage({ lab, editingPaciente, onSaved, onCancelEdit }: Props) {
  const [medicos, setMedicos] = useState<string[]>([]);
  const [form, setForm] = useState({
    codigo: '',
    nombre: '',
    apellido: '',
    apellido_m: '',
    edad: '',
    telefono: '',
    medico: '',
    fecha: new Date().toISOString().slice(0, 10),
    cuenta: '',
    porcentaje: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getMedicos().then(setMedicos).catch(() => {});
  }, []);

  useEffect(() => {
    if (editingPaciente) {
      setForm({
        codigo: editingPaciente.codigo || '',
        nombre: editingPaciente.nombre || '',
        apellido: editingPaciente.apellido || '',
        apellido_m: editingPaciente.apellido_m || '',
        edad: editingPaciente.edad || '',
        telefono: editingPaciente.telefono || '',
        medico: editingPaciente.medico || '',
        fecha: editingPaciente.fecha || new Date().toISOString().slice(0, 10),
        cuenta: String(editingPaciente.cuenta ?? 0),
        porcentaje: String(editingPaciente.porcentaje ?? 0),
      });
    } else {
      setForm({
        codigo: '',
        nombre: '',
        apellido: '',
        apellido_m: '',
        edad: '',
        telefono: '',
        medico: '',
        fecha: new Date().toISOString().slice(0, 10),
        cuenta: '',
        porcentaje: '',
      });
    }
  }, [editingPaciente]);

  const cuentaNum = parseFloat(form.cuenta) || 0;
  const pctNum = parseFloat(form.porcentaje) || 0;
  const saldoMedico = Math.round(((cuentaNum * pctNum) / 100) * 100) / 100;
  const saldoLab = Math.round((cuentaNum - saldoMedico) * 100) / 100;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.nombre.trim() || !form.apellido.trim()) {
      setError('Complete al menos el Nombre y Apellido Paterno.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        cuenta: cuentaNum,
        porcentaje: pctNum,
      };
      const saved = editingPaciente
        ? await api.updatePaciente(editingPaciente.id, payload)
        : await api.createPaciente(payload);
      onSaved(saved);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {editingPaciente ? `Editar Paciente #${editingPaciente.id}` : 'Registro de Nuevo Paciente'}
          </h1>
          <p className="text-sm text-slate-500">
            Al guardar pasarás directamente a cargar e imprimir sus exámenes en Medio Oficio.
          </p>
        </div>
        {editingPaciente && onCancelEdit && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Nuevo registro
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre *</label>
            <input
              type="text"
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Apellido Paterno *</label>
            <input
              type="text"
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              value={form.apellido}
              onChange={(e) => setForm({ ...form, apellido: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Apellido Materno</label>
            <input
              type="text"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              value={form.apellido_m}
              onChange={(e) => setForm({ ...form, apellido_m: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Código</label>
            <input
              type="text"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              value={form.codigo}
              onChange={(e) => setForm({ ...form, codigo: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Edad</label>
            <input
              type="text"
              placeholder="Ej. 35 años"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              value={form.edad}
              onChange={(e) => setForm({ ...form, edad: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Teléfono</label>
            <input
              type="text"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              value={form.telefono}
              onChange={(e) => setForm({ ...form, telefono: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha</label>
            <input
              type="date"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
              value={form.fecha}
              onChange={(e) => setForm({ ...form, fecha: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Médico Solicitante</label>
          <input
            type="text"
            list="medicos-list"
            placeholder="Escribir o seleccionar médico..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            value={form.medico}
            onChange={(e) => setForm({ ...form, medico: e.target.value })}
          />
          <datalist id="medicos-list">
            {medicos.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </div>

        {/* Facturación y Comisiones */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600 mb-3">
            Cuenta y Comisiones ({lab.moneda})
          </h3>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Cuenta Total ({lab.moneda})</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold focus:border-sky-500 focus:outline-none"
                value={form.cuenta}
                onChange={(e) => setForm({ ...form, cuenta: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">% Médico</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold focus:border-sky-500 focus:outline-none"
                value={form.porcentaje}
                onChange={(e) => setForm({ ...form, porcentaje: e.target.value })}
              />
            </div>
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-2.5">
              <span className="block text-[11px] font-medium text-amber-800">Saldo Médico</span>
              <span className="text-base font-bold text-amber-900">
                {lab.moneda} {saldoMedico.toFixed(2)}
              </span>
            </div>
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-2.5">
              <span className="block text-[11px] font-medium text-emerald-800">Saldo Laboratorio</span>
              <span className="text-base font-bold text-emerald-900">
                {lab.moneda} {saldoLab.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sky-700 disabled:opacity-50 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Guardando...' : editingPaciente ? 'Actualizar y ver Exámenes' : 'Guardar y pasar a Exámenes'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
