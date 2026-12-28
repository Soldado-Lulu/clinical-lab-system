import { useState, type FormEvent } from 'react';
import { Save, CheckCircle2 } from 'lucide-react';
import { api } from '../api';
import type { LaboratorioConfig } from '../types';

interface Props {
  lab: LaboratorioConfig;
  onUpdated: (lab: LaboratorioConfig) => void;
}

export function ConfiguracionPage({ lab, onUpdated }: Props) {
  const [form, setForm] = useState<LaboratorioConfig>(lab);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(false);
    try {
      const updated = await api.updateLaboratorio(form);
      onUpdated(updated);
      setSavedMsg(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Configuración del Laboratorio</h1>
        <p className="text-sm text-slate-500">
          Personaliza el membrete de impresión y las dimensiones exactas del papel Medio Oficio (base lista para SaaS multi-laboratorio).
        </p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre del Laboratorio</label>
            <input
              type="text"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Subtítulo / Especialidad</label>
            <input
              type="text"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              value={form.subtitulo}
              onChange={(e) => setForm({ ...form, subtitulo: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Dirección</label>
            <input
              type="text"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              value={form.direccion}
              onChange={(e) => setForm({ ...form, direccion: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Teléfonos / Celulares</label>
            <input
              type="text"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              value={form.telefonos}
              onChange={(e) => setForm({ ...form, telefonos: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Ciudad / País</label>
            <input
              type="text"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              value={form.ciudad}
              onChange={(e) => setForm({ ...form, ciudad: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Moneda</label>
            <input
              type="text"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              value={form.moneda}
              onChange={(e) => setForm({ ...form, moneda: e.target.value })}
            />
          </div>
        </div>

        <div className="rounded-lg border border-sky-200 bg-sky-50/50 p-4 space-y-3">
          <h3 className="text-xs font-bold uppercase text-sky-900">Formato de Papel (Medio Oficio)</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Ancho (mm)</label>
              <input
                type="number"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                value={form.papel_ancho_mm}
                onChange={(e) => setForm({ ...form, papel_ancho_mm: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Alto (mm)</label>
              <input
                type="number"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                value={form.papel_alto_mm}
                onChange={(e) => setForm({ ...form, papel_alto_mm: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Orientación</label>
              <select
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                value={form.orientacion}
                onChange={(e) => setForm({ ...form, orientacion: e.target.value as 'landscape' | 'portrait' })}
              >
                <option value="landscape">Horizontal (216 × 165 mm)</option>
                <option value="portrait">Vertical (165 × 216 mm)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div>
            {savedMsg && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                Configuración guardada
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Guardando...' : 'Guardar Configuración'}
          </button>
        </div>
      </form>
    </div>
  );
}
