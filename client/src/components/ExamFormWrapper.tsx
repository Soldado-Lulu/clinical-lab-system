import { useEffect, useState, type ReactNode } from 'react';
import { Printer, Save, CheckCircle2, AlertCircle } from 'lucide-react';
import type { ExamType, LaboratorioConfig, Paciente } from '../types';
import { api } from '../api';
import { PrintHeader } from './PrintHeader';

interface FieldProps {
  label: string;
  name: string;
  values: Record<string, string>;
  onChange: (name: string, value: string) => void;
  unit?: string;
  reference?: string;
  placeholder?: string;
  readOnly?: boolean;
  highlight?: boolean;
}

export function ExamField({
  label,
  name,
  values,
  onChange,
  unit,
  reference,
  placeholder,
  readOnly,
  highlight,
}: FieldProps) {
  return (
    <div className="grid grid-cols-12 items-center gap-1.5 border-b border-slate-100 py-0.5 text-[11px]">
      <label className="col-span-5 font-medium text-slate-700 truncate" title={label}>
        {label}
      </label>
      <div className={reference ? 'col-span-3' : 'col-span-7'}>
        <input
          type="text"
          className={`exam-input ${highlight ? 'font-bold text-sky-900' : ''}`}
          value={values[name] ?? ''}
          onChange={(e) => onChange(name, e.target.value)}
          placeholder={placeholder}
          readOnly={readOnly}
        />
      </div>
      {reference && (
        <span className="col-span-4 text-[10px] text-slate-400 truncate text-right" title={`${unit ?? ''} ${reference}`}>
          {unit ? `${unit} • ` : ''}
          {reference}
        </span>
      )}
    </div>
  );
}

interface WrapperProps {
  tipo: ExamType;
  titulo: string;
  lab: LaboratorioConfig;
  paciente: Paciente;
  hidePatientMeta?: boolean;
  onSaved?: () => void;
  children: (ctx: {
    values: Record<string, string>;
    setField: (name: string, value: string) => void;
    setValues: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  }) => ReactNode;
}

export function ExamFormWrapper({
  tipo,
  titulo,
  lab,
  paciente,
  hidePatientMeta,
  onSaved,
  children,
}: WrapperProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setStatus(null);
    api
      .getExamen(tipo, paciente.id)
      .then((data) => {
        if (!active) return;
        const clean: Record<string, string> = {};
        if (data) {
          for (const [k, v] of Object.entries(data)) {
            if (k !== 'id' && k !== 'paciente_id' && k !== 'updated_at') {
              clean[k] = v ?? '';
            }
          }
        }
        setValues(clean);
      })
      .catch((e: Error) => {
        if (active) setStatus({ type: 'err', msg: e.message });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tipo, paciente.id]);

  const setField = (name: string, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (andPrint = false) => {
    setSaving(true);
    setStatus(null);
    try {
      await api.saveExamen(tipo, paciente.id, values);
      setStatus({ type: 'ok', msg: 'Examen guardado correctamente.' });
      onSaved?.();
      if (andPrint) {
        setTimeout(() => window.print(), 120);
      }
    } catch (e) {
      setStatus({ type: 'err', msg: (e as Error).message });
    } finally {
      setSaving(false);
    }
  };

  const widthMm = lab.orientacion === 'portrait' ? Math.min(lab.papel_ancho_mm, lab.papel_alto_mm) : Math.max(lab.papel_ancho_mm, lab.papel_alto_mm);
  const heightMm = lab.orientacion === 'portrait' ? Math.max(lab.papel_ancho_mm, lab.papel_alto_mm) : Math.min(lab.papel_ancho_mm, lab.papel_alto_mm);

  const sheetStyle: React.CSSProperties = {
    ['--paper-width' as string]: `${widthMm}mm`,
    ['--paper-height' as string]: `${heightMm}mm`,
  };

  return (
    <div>
      {/* Barra de acciones (no se imprime) */}
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-slate-800">{titulo}</span>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600">
            Medio Oficio ({lab.orientacion === 'portrait' ? `${lab.papel_alto_mm}×${lab.papel_ancho_mm}` : `${lab.papel_ancho_mm}×${lab.papel_alto_mm}`} mm)
          </span>
          {status && (
            <span
              className={`inline-flex items-center gap-1 text-xs font-medium ${
                status.type === 'ok' ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {status.type === 'ok' ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertCircle className="h-3.5 w-3.5" />}
              {status.msg}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={saving || loading}
            onClick={() => handleSave(false)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-900 disabled:opacity-50 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Guardando...' : 'Guardar'}
          </button>
          <button
            type="button"
            disabled={saving || loading}
            onClick={() => handleSave(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-50 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            Guardar e Imprimir (Medio Oficio)
          </button>
        </div>
      </div>

      {/* Hoja imprimible en formato Medio Oficio */}
      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Cargando datos del examen...
        </div>
      ) : (
        <div className="overflow-x-auto pb-4">
          <div className="print-sheet" style={sheetStyle}>
            <PrintHeader
              lab={lab}
              paciente={paciente}
              tituloExamen={titulo}
              hidePatientMeta={hidePatientMeta}
            />
            {children({ values, setField, setValues })}
            <div className="mt-4 flex items-end justify-between pt-4 text-[10px] text-slate-500">
              <span>Documento generado por {lab.nombre}</span>
              <div className="w-48 border-t border-slate-400 pt-1 text-center font-medium text-slate-700">
                Bioquímico / Responsable
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
