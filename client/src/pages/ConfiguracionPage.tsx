import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Save,
  CheckCircle2,
  DatabaseBackup,
  Download,
  RotateCcw,
  Upload,
  AlertCircle,
} from 'lucide-react';
import { api } from '../api';
import type { LaboratorioConfig } from '../types';

interface Props {
  lab: LaboratorioConfig;
  onUpdated: (lab: LaboratorioConfig) => void;
}

interface BackupItem {
  filename: string;
  sizeBytes: number;
  createdAt: string;
  type: 'mensual' | 'manual' | 'seguridad';
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ConfiguracionPage({ lab, onUpdated }: Props) {
  const [form, setForm] = useState<LaboratorioConfig>(lab);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  const [backups, setBackups] = useState<BackupItem[]>([]);
  const [busyBackup, setBusyBackup] = useState(false);
  const [backupStatus, setBackupStatus] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const loadBackups = () => {
    api.listBackups().then(setBackups).catch(() => {});
  };

  useEffect(() => {
    loadBackups();
  }, []);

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

  const handleCreateBackup = async () => {
    setBusyBackup(true);
    setBackupStatus(null);
    try {
      const created = await api.createBackup();
      setBackupStatus({ type: 'ok', msg: `Respaldo creado: ${created.filename}` });
      loadBackups();
    } catch (e) {
      setBackupStatus({ type: 'err', msg: (e as Error).message });
    } finally {
      setBusyBackup(false);
    }
  };

  const handleRestore = async (filename: string) => {
    const ok = window.confirm(
      `¿Restaurar la base de datos desde "${filename}"?\n\n` +
        `Antes de restaurar, el sistema creará automáticamente un respaldo de seguridad de tus datos actuales.`
    );
    if (!ok) return;

    setBusyBackup(true);
    setBackupStatus(null);
    try {
      const res = await api.restoreBackup(filename);
      setBackupStatus({
        type: 'ok',
        msg: `BD restaurada con éxito (${res.pacientesCount} pacientes). Seguridad guardada en ${res.safetyBackup}.`,
      });
      loadBackups();
    } catch (e) {
      setBackupStatus({ type: 'err', msg: (e as Error).message });
    } finally {
      setBusyBackup(false);
    }
  };

  const handleUploadAndRestore = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const ok = window.confirm(
      `¿Subir y restaurar el archivo "${file.name}" en el sistema?\n\n` +
        `Se guardará un respaldo de seguridad de tu BD actual antes de aplicar el archivo.`
    );
    if (!ok) return;

    setBusyBackup(true);
    setBackupStatus(null);
    try {
      const res = await api.uploadBackup(file, true);
      setBackupStatus({
        type: 'ok',
        msg: `Archivo "${file.name}" restaurado (${res.restored?.pacientesCount ?? 0} pacientes).`,
      });
      loadBackups();
    } catch (err) {
      setBackupStatus({ type: 'err', msg: (err as Error).message });
    } finally {
      setBusyBackup(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Configuración del Laboratorio</h1>
        <p className="text-sm text-slate-500">
          Personaliza el membrete de impresión, papel Medio Oficio y administra los respaldos mensuales de la base de datos.
        </p>
      </div>

      {/* Formulario del Laboratorio */}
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
                <option value="portrait">Vertical (165 × 216 mm)</option>
                <option value="landscape">Horizontal (216 × 165 mm)</option>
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

      {/* Respaldos Mensuales y Restauración */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <DatabaseBackup className="h-5 w-5 text-sky-600" />
              Respaldos Automáticos Mensuales y Restauración
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              El sistema crea automáticamente un respaldo el primer uso de cada mes en <code>data/backups/</code>.
              También puedes descargar o restaurar cualquier archivo <code>.db</code> en 1 clic.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busyBackup}
              onClick={handleCreateBackup}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-900 disabled:opacity-50 cursor-pointer"
            >
              <DatabaseBackup className="h-3.5 w-3.5" />
              Crear Backup Ahora
            </button>

            <label className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100 cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              Integrar / Restaurar .db externo
              <input
                type="file"
                accept=".db"
                disabled={busyBackup}
                onChange={handleUploadAndRestore}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {backupStatus && (
          <div
            className={`flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-xs font-semibold ${
              backupStatus.type === 'ok'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}
          >
            {backupStatus.type === 'ok' ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
            {backupStatus.msg}
          </div>
        )}

        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] uppercase text-slate-600">
              <tr>
                <th className="px-3 py-2">Archivo</th>
                <th className="px-3 py-2">Tipo</th>
                <th className="px-3 py-2">Tamaño</th>
                <th className="px-3 py-2">Fecha</th>
                <th className="px-3 py-2 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {backups.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                    Aún no hay respaldos listados. Haz clic en "Crear Backup Ahora".
                  </td>
                </tr>
              ) : (
                backups.map((b) => (
                  <tr key={b.filename} className="hover:bg-slate-50">
                    <td className="px-3 py-2 font-mono font-medium text-slate-800">{b.filename}</td>
                    <td className="px-3 py-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          b.type === 'mensual'
                            ? 'bg-sky-100 text-sky-800'
                            : b.type === 'seguridad'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {b.type}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-slate-600">{formatSize(b.sizeBytes)}</td>
                    <td className="px-3 py-2 text-slate-600">
                      {new Date(b.createdAt).toLocaleString('es-BO')}
                    </td>
                    <td className="px-3 py-2 text-right whitespace-nowrap space-x-1.5">
                      <a
                        href={`/api/backups/${encodeURIComponent(b.filename)}/download`}
                        className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Download className="h-3 w-3" /> Descargar
                      </a>
                      <button
                        type="button"
                        disabled={busyBackup}
                        onClick={() => handleRestore(b.filename)}
                        className="inline-flex items-center gap-1 rounded border border-emerald-300 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50 cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" /> Restaurar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
