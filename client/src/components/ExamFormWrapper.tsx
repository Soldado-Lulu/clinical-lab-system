import { useEffect, useState, type ReactNode } from 'react';
import {
  Printer,
  Save,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  CopyPlus,
  UserPlus,
} from 'lucide-react';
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

export interface ExamContextBridge {
  onChangePaciente?: (patch: Partial<Paciente>) => void;
  onPatientPersisted?: (saved: Paciente) => void;
  onLoadPatientById?: (id: number) => void;
  onStartNewPatient?: (keepValues?: boolean) => void;
  medicos?: string[];
}

// Puente global ligero para evitar pasar 6 props repetidas a los 10 formularios
let activeBridge: ExamContextBridge = {};
export function setExamBridge(bridge: ExamContextBridge) {
  activeBridge = bridge;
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

interface HistItem {
  id: number;
  codigo: string;
  nombre: string;
  apellido: string;
  apellido_m: string;
  fecha: string;
  medico: string;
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
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [historial, setHistorial] = useState<HistItem[]>([]);
  const [keepTemplateNext, setKeepTemplateNext] = useState(false);
  const [loadedIdentity, setLoadedIdentity] = useState<{ id: number; fullName: string }>({ id: 0, fullName: '' });

  // Registrar el nombre original cada vez que se carga un paciente distinto
  useEffect(() => {
    const full = `${paciente.nombre.trim()} ${paciente.apellido.trim()}`.toLowerCase();
    setLoadedIdentity((prev) => (prev.id === paciente.id ? prev : { id: paciente.id, fullName: full }));
  }, [paciente.id, paciente.nombre, paciente.apellido]);

  const currentFullName = `${paciente.nombre.trim()} ${paciente.apellido.trim()}`.toLowerCase();
  const nameChangedOnExisting =
    paciente.id > 0 && loadedIdentity.id === paciente.id && loadedIdentity.fullName !== '' && loadedIdentity.fullName !== currentFullName;

  // Cargar historial de exámenes anteriores de este tipo (para las flechas ◀ ▶)
  useEffect(() => {
    let active = true;
    api
      .getExamenHistorial(tipo, 150)
      .then((rows) => {
        if (active) setHistorial(rows);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [tipo, paciente.id]);

  // Cargar valores del examen cuando cambia paciente o tipo
  useEffect(() => {
    let active = true;
    setStatus(null);

    if (paciente.id <= 0) {
      if (keepTemplateNext) {
        setKeepTemplateNext(false);
      } else {
        setValues({});
      }
      setLoading(false);
      return;
    }

    setLoading(true);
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

  // Navegación con flechas ◀ (más antiguo) / ▶ (más reciente)
  const currentIdx = historial.findIndex((h) => h.id === paciente.id);
  const canGoOlder = historial.length > 0 && (currentIdx === -1 ? true : currentIdx < historial.length - 1);
  const canGoNewer = currentIdx > 0;

  const handleGoOlder = () => {
    if (!canGoOlder) return;
    const nextTarget = currentIdx === -1 ? historial[0] : historial[currentIdx + 1];
    if (nextTarget) activeBridge.onLoadPatientById?.(nextTarget.id);
  };

  const handleGoNewer = () => {
    if (!canGoNewer) return;
    const prevTarget = historial[currentIdx - 1];
    if (prevTarget) activeBridge.onLoadPatientById?.(prevTarget.id);
  };

  const handleCopyToNew = () => {
    setKeepTemplateNext(true);
    activeBridge.onStartNewPatient?.(true);
    setStatus({ type: 'ok', msg: 'Resultados copiados. Ingresa el nombre del nuevo paciente y presiona Guardar / Imprimir.' });
  };

  const handleNewBlank = () => {
    setKeepTemplateNext(false);
    setValues({});
    activeBridge.onStartNewPatient?.(false);
  };

  // Guarda/crea paciente + guarda examen (con opción de imprimir o solo guardar)
  const handlePersist = async (andPrint: boolean) => {
    if (!paciente.nombre.trim() || !paciente.apellido.trim()) {
      setStatus({ type: 'err', msg: 'Ingresa al menos el Nombre y Apellido Paterno del paciente.' });
      return;
    }

    // Si estaba viendo un paciente existente y cambió el nombre, preguntar si es Paciente Nuevo
    let createAsNew = paciente.id <= 0;
    if (nameChangedOnExisting) {
      const wantsNew = window.confirm(
        `Cambiaste el nombre del paciente #${paciente.id}.\n\n` +
          `• Aceptar: Registrar como PACIENTE NUEVO (mantiene intacto al anterior).\n` +
          `• Cancelar: Corregir/sobrescribir el nombre del paciente #${paciente.id}.`
      );
      createAsNew = wantsNew;
    }

    setSaving(true);
    setStatus(null);
    try {
      let targetPaciente = paciente;
      if (createAsNew) {
        const { id: _ignored, ...rest } = paciente;
        targetPaciente = await api.createPaciente({
          ...rest,
          fecha: paciente.fecha || new Date().toISOString().slice(0, 10),
        });
      } else {
        targetPaciente = await api.updatePaciente(paciente.id, paciente);
      }

      await api.saveExamen(tipo, targetPaciente.id, values);
      setLoadedIdentity({
        id: targetPaciente.id,
        fullName: `${targetPaciente.nombre.trim()} ${targetPaciente.apellido.trim()}`.toLowerCase(),
      });
      activeBridge.onPatientPersisted?.(targetPaciente);
      onSaved?.();
      setStatus({
        type: 'ok',
        msg: createAsNew
          ? `Nuevo paciente #${targetPaciente.id} y examen guardados.`
          : `Paciente #${targetPaciente.id} y examen actualizados.`,
      });
      if (andPrint) {
        setTimeout(() => window.print(), 140);
      }
    } catch (e) {
      setStatus({ type: 'err', msg: (e as Error).message });
    } finally {
      setSaving(false);
    }
  };

  const widthMm =
    lab.orientacion === 'portrait'
      ? Math.min(lab.papel_ancho_mm, lab.papel_alto_mm)
      : Math.max(lab.papel_ancho_mm, lab.papel_alto_mm);
  const heightMm =
    lab.orientacion === 'portrait'
      ? Math.max(lab.papel_ancho_mm, lab.papel_alto_mm)
      : Math.min(lab.papel_ancho_mm, lab.papel_alto_mm);

  const sheetStyle: React.CSSProperties = {
    ['--paper-width' as string]: `${widthMm}mm`,
    ['--paper-height' as string]: `${heightMm}mm`,
  };

  return (
    <div>
      {/* Barra superior de acciones y flechas de historial (no se imprime) */}
      <div className="no-print mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
        {/* Flechas para recorrer exámenes anteriores de este tipo */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleGoOlder}
            disabled={!canGoOlder}
            title="Ver examen anterior (para copiar/consultar)"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            Anterior
          </button>
          <button
            type="button"
            onClick={handleGoNewer}
            disabled={!canGoNewer}
            title="Ver examen más reciente"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
          >
            Siguiente
            <ChevronRight className="h-4 w-4" />
          </button>

          <span className="px-2 text-[11px] text-slate-500">
            {currentIdx >= 0
              ? `Histórico ${currentIdx + 1} de ${historial.length}`
              : `Nuevo (${historial.length} anteriores)`}
          </span>

          {paciente.id > 0 && (
            <button
              type="button"
              onClick={handleCopyToNew}
              title="Mantiene estos resultados y limpia el nombre para un nuevo paciente"
              className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
            >
              <CopyPlus className="h-3.5 w-3.5" />
              Copiar a Nuevo
            </button>
          )}

          <button
            type="button"
            onClick={handleNewBlank}
            className="inline-flex items-center gap-1 rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-100 cursor-pointer"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Nuevo Paciente
          </button>
        </div>

        {/* Botones Guardar y Guardar / Imprimir */}
        <div className="flex flex-wrap items-center gap-2">
          {nameChangedOnExisting && (
            <span className="rounded-md bg-amber-100 px-2 py-1 text-[11px] font-semibold text-amber-900">
              Nombre modificado (se preguntará si es paciente nuevo)
            </span>
          )}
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
          <button
            type="button"
            disabled={saving || loading}
            onClick={() => handlePersist(false)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-slate-900 disabled:opacity-50 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? 'Guardando...' : 'Solo Guardar'}
          </button>
          <button
            type="button"
            disabled={saving || loading}
            onClick={() => handlePersist(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-sky-700 disabled:opacity-50 cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            {saving ? 'Guardando...' : 'Guardar / Imprimir'}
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
              onChangePaciente={activeBridge.onChangePaciente}
              medicos={activeBridge.medicos}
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
