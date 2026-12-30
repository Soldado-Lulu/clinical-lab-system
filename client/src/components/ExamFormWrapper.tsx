import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Printer,
  Save,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  CopyPlus,
  UserPlus,
  Palette,
  Bold,
  RotateCcw,
  AArrowDown,
  AArrowUp,
} from 'lucide-react';
import type { ExamType, LaboratorioConfig, Paciente } from '../types';
import type { DraftExamData, ExamDraftMap, FieldStyle } from '../utils/draftStorage';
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
          name={name}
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
  onUpdateExamDraft?: (tipo: ExamType, draft: DraftExamData) => void;
  onPatientPersisted?: (saved: Paciente, savedExamTypes: ExamType[]) => void;
  onLoadPatientById?: (id: number) => void;
  onStartNewPatient?: (keepCurrentExamDraft?: boolean) => void;
  loadedIdentity?: { id: number; fullName: string };
  examDrafts?: ExamDraftMap;
  medicos?: string[];
}

let activeBridge: ExamContextBridge = {};
export function setExamBridge(bridge: ExamContextBridge) {
  activeBridge = bridge;
}

const COLOR_PRESETS = [
  { hex: '#0f172a', label: 'Negro' },
  { hex: '#dc2626', label: 'Rojo (Alerta / Positivo)' },
  { hex: '#1d4ed8', label: 'Azul' },
  { hex: '#15803d', label: 'Verde' },
  { hex: '#7e22ce', label: 'Morado' },
  { hex: '#b45309', label: 'Ámbar' },
];

const FONT_SIZES = [9, 10, 11, 12, 13, 14, 16, 18, 20, 24];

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
  const cachedDraft = activeBridge.examDrafts?.[tipo];
  const loadedIdentity = activeBridge.loadedIdentity ?? { id: 0, fullName: '' };

  const [values, setValuesState] = useState<Record<string, string>>(() => cachedDraft?.values ?? {});
  const [fieldStyles, setFieldStylesState] = useState<Record<string, FieldStyle>>(() => cachedDraft?.styles ?? {});
  const [selectedFieldKey, setSelectedFieldKey] = useState<string | null>(null);
  const [selectedFieldLabel, setSelectedFieldLabel] = useState<string>('');
  const [activeRichEl, setActiveRichEl] = useState<HTMLElement | null>(null);
  const [richFontSize, setRichFontSize] = useState<number>(12);
  const savedRangeRef = useRef<Range | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [historial, setHistorial] = useState<HistItem[]>([]);

  const currentFullName = `${paciente.nombre.trim()} ${paciente.apellido.trim()} ${paciente.apellido_m.trim()}`.toLowerCase();
  const nameChangedOnExisting =
    paciente.id > 0 &&
    loadedIdentity.id === paciente.id &&
    loadedIdentity.fullName !== '' &&
    loadedIdentity.fullName !== currentFullName;

  // Si se cambió el nombre de un paciente anterior, asegurar que los valores actuales de este examen queden en caché
  useEffect(() => {
    if (nameChangedOnExisting && !activeBridge.examDrafts?.[tipo]) {
      const hasAnyVal = Object.values(values).some((v) => v && v.trim() !== '');
      if (hasAnyVal) {
        activeBridge.onUpdateExamDraft?.(tipo, { values, styles: fieldStyles, dirty: true });
      }
    }
  }, [nameChangedOnExisting, tipo]);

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

  // Cargar valores y estilos: primero desde caché local; solo consulta BD si es paciente existente sin caché y sin cambio de nombre
  useEffect(() => {
    let active = true;
    setStatus(null);
    setSelectedFieldKey(null);
    setSelectedFieldLabel('');
    setActiveRichEl(null);
    savedRangeRef.current = null;

    const existingDraft = activeBridge.examDrafts?.[tipo];
    if (existingDraft) {
      setValuesState(existingDraft.values);
      setFieldStylesState(existingDraft.styles);
      setLoading(false);
      return;
    }

    // Si es paciente nuevo O ya se le cambió el nombre a un paciente anterior, NO traer exámenes viejos de la otra persona
    if (paciente.id <= 0 || nameChangedOnExisting) {
      setValuesState({});
      setFieldStylesState({});
      setLoading(false);
      return;
    }

    setLoading(true);
    api
      .getExamen(tipo, paciente.id)
      .then((data) => {
        if (!active) return;
        const clean: Record<string, string> = {};
        let parsedStyles: Record<string, FieldStyle> = {};
        if (data) {
          for (const [k, v] of Object.entries(data)) {
            if (k === '_estilos' && typeof v === 'string') {
              try {
                parsedStyles = JSON.parse(v) as Record<string, FieldStyle>;
              } catch {
                parsedStyles = {};
              }
            } else if (k !== 'id' && k !== 'paciente_id' && k !== 'updated_at') {
              clean[k] = v ?? '';
            }
          }
        }
        setValuesState(clean);
        setFieldStylesState(parsedStyles);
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

  // Sincronizar cualquier edición de valores con el caché global (localStorage)
  const setValues: React.Dispatch<React.SetStateAction<Record<string, string>>> = (updater) => {
    setValuesState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      activeBridge.onUpdateExamDraft?.(tipo, { values: next, styles: fieldStyles, dirty: true });
      return next;
    });
  };

  const setField = (name: string, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const updateFieldStyles = (updater: (prev: Record<string, FieldStyle>) => Record<string, FieldStyle>) => {
    setFieldStylesState((prev) => {
      const next = updater(prev);
      activeBridge.onUpdateExamDraft?.(tipo, { values, styles: next, dirty: true });
      return next;
    });
  };

  // Aplicar estilos personalizados (color, tamaño de letra, negrita) a cada input/textarea del examen
  useEffect(() => {
    const container = bodyRef.current;
    if (!container) return;
    const elements = container.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea');
    elements.forEach((el, idx) => {
      const key = el.getAttribute('name') || `f_${idx}`;
      el.dataset.styleKey = key;
      const st = fieldStyles[key];
      el.style.color = st?.color || '';
      el.style.fontSize = st?.fontSize ? `${st.fontSize}px` : '';
      el.style.fontWeight = st?.bold ? '700' : '';
    });
  }, [fieldStyles, loading, tipo, values]);

  const handleFieldFocus = (e: React.FocusEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const isRich = target.dataset.richExam === 'true';
    if (!isRich && target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA') return;
    const container = bodyRef.current;
    if (!container) return;

    if (isRich) {
      setActiveRichEl(target);
      const key = target.dataset.name || 'rich';
      setSelectedFieldKey(key);
      const lbl = target.parentElement?.querySelector('label')?.textContent?.replace(/:$/, '').trim();
      setSelectedFieldLabel(`${lbl || 'Texto enriquecido'} (selección)`);
      return;
    }

    setActiveRichEl(null);
    savedRangeRef.current = null;
    const elements = Array.from(container.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea'));
    const idx = elements.indexOf(target as HTMLInputElement | HTMLTextAreaElement);
    if (idx === -1) return;

    const key = target.getAttribute('name') || `f_${idx}`;
    setSelectedFieldKey(key);

    const row = target.closest('.grid') || target.parentElement;
    const lbl = row?.querySelector('label')?.textContent?.replace(/:$/, '').trim();
    setSelectedFieldLabel(lbl || `Campo #${idx + 1}`);
  };

  const captureRichSelection = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !activeRichEl) return;
    const range = sel.getRangeAt(0);
    if (activeRichEl.contains(range.commonAncestorContainer) && !range.collapsed) {
      savedRangeRef.current = range.cloneRange();
    }
  };

  const applyRichCommand = (patch: Partial<FieldStyle>, reset = false) => {
    if (!activeRichEl) return false;
    const sel = window.getSelection();
    if (!sel) return false;

    if (
      (sel.rangeCount === 0 || !activeRichEl.contains(sel.getRangeAt(0).commonAncestorContainer) || sel.isCollapsed) &&
      savedRangeRef.current
    ) {
      activeRichEl.focus();
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }

    if (sel.rangeCount === 0 || !activeRichEl.contains(sel.getRangeAt(0).commonAncestorContainer) || sel.isCollapsed) {
      return false;
    }

    document.execCommand('styleWithCSS', false, 'true');

    if (reset) {
      document.execCommand('removeFormat', false);
    } else {
      if (patch.color) {
        document.execCommand('foreColor', false, patch.color);
      }
      if (patch.bold !== undefined) {
        document.execCommand('bold', false);
      }
      if (patch.fontSize) {
        const range = sel.getRangeAt(0);
        const span = document.createElement('span');
        span.style.fontSize = `${patch.fontSize}px`;
        const frag = range.extractContents();
        span.appendChild(frag);
        range.insertNode(span);
        const newRange = document.createRange();
        newRange.selectNodeContents(span);
        sel.removeAllRanges();
        sel.addRange(newRange);
      }
    }

    if (sel.rangeCount > 0) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
    activeRichEl.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  };

  const updateSelectedStyle = (patch: Partial<FieldStyle>) => {
    if (!selectedFieldKey) return;
    if (activeRichEl) {
      if (patch.fontSize) setRichFontSize(patch.fontSize);
      applyRichCommand(patch, false);
      return;
    }
    updateFieldStyles((prev) => ({
      ...prev,
      [selectedFieldKey]: {
        ...(prev[selectedFieldKey] ?? {}),
        ...patch,
      },
    }));
  };

  const resetSelectedStyle = () => {
    if (!selectedFieldKey) return;
    if (activeRichEl) {
      applyRichCommand({}, true);
      return;
    }
    updateFieldStyles((prev) => {
      const next = { ...prev };
      delete next[selectedFieldKey];
      return next;
    });
  };

  const currentStyle: FieldStyle = selectedFieldKey ? (fieldStyles[selectedFieldKey] ?? {}) : {};
  const currentFontSize = activeRichEl ? richFontSize : (currentStyle.fontSize ?? 11);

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
    activeBridge.onUpdateExamDraft?.(tipo, { values, styles: fieldStyles, dirty: true });
    activeBridge.onStartNewPatient?.(true);
    setStatus({ type: 'ok', msg: 'Resultados copiados en caché. Ingresa el nombre del nuevo paciente.' });
  };

  const handleNewBlank = () => {
    setValuesState({});
    setFieldStylesState({});
    activeBridge.onStartNewPatient?.(false);
  };

  // Guarda/crea paciente + guarda el examen actual Y todos los demás exámenes en caché de este paciente
  const handlePersist = async (andPrint: boolean) => {
    if (!paciente.nombre.trim() || !paciente.apellido.trim()) {
      setStatus({ type: 'err', msg: 'Ingresa al menos el Nombre y Apellido Paterno del paciente.' });
      return;
    }

    const createAsNew = paciente.id <= 0 || nameChangedOnExisting;

    setSaving(true);
    setStatus(null);
    try {
      let targetPaciente = paciente;
      if (createAsNew) {
        const { id: _ignored, ...rest } = paciente;
        targetPaciente = await api.createPaciente({
          ...rest,
          fecha: nameChangedOnExisting
            ? new Date().toISOString().slice(0, 10)
            : paciente.fecha || new Date().toISOString().slice(0, 10),
        });
      } else {
        targetPaciente = await api.updatePaciente(paciente.id, paciente);
      }

      // Reunir el examen actual + cualquier otro examen con borrador dirty en caché
      const toSave = new Map<ExamType, { values: Record<string, string>; styles: Record<string, FieldStyle> }>();
      toSave.set(tipo, { values, styles: fieldStyles });

      const allDrafts = activeBridge.examDrafts ?? {};
      for (const [examKey, draft] of Object.entries(allDrafts) as [ExamType, DraftExamData | undefined][]) {
        if (draft && draft.dirty && examKey !== tipo) {
          toSave.set(examKey, { values: draft.values, styles: draft.styles });
        }
      }

      await Promise.all(
        Array.from(toSave.entries()).map(([examKey, payload]) =>
          api.saveExamen(examKey, targetPaciente.id, {
            ...payload.values,
            _estilos: JSON.stringify(payload.styles),
          })
        )
      );

      const savedTypes = Array.from(toSave.keys());
      activeBridge.onPatientPersisted?.(targetPaciente, savedTypes);
      onSaved?.();

      const extraMsg = savedTypes.length > 1 ? ` (${savedTypes.length} exámenes guardados)` : '';
      setStatus({
        type: 'ok',
        msg: createAsNew
          ? `Nuevo paciente #${targetPaciente.id} guardado${extraMsg}.`
          : `Paciente #${targetPaciente.id} actualizado${extraMsg}.`,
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
      <div className="no-print mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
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
              title="Mantiene estos resultados en caché y limpia el nombre para un nuevo paciente"
              className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
            >
              <CopyPlus className="h-3.5 w-3.5" />
              Copiar a Nuevo
            </button>
          )}

          <button
            type="button"
            onClick={handleNewBlank}
            title="Limpia la caché y empieza un paciente completamente nuevo"
            className="inline-flex items-center gap-1 rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-100 cursor-pointer"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Nuevo Paciente
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {nameChangedOnExisting && (
            <span className="rounded-md bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
              Se guardará como Paciente Nuevo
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

      {/* Barra de Formato de Texto: Color, Tamaño de Letra y Negrita (no se imprime) */}
      <div className="no-print mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs">
        <div className="flex items-center gap-2">
          <Palette className="h-4 w-4 text-sky-700 shrink-0" />
          <span className="font-semibold text-slate-700">Formato del campo:</span>
          {selectedFieldKey ? (
            <span className="rounded bg-sky-100 px-2 py-0.5 text-[11px] font-bold text-sky-900">
              {selectedFieldLabel}
            </span>
          ) : (
            <span className="text-[11px] text-slate-400">
              Haz clic o selecciona texto en cualquier casilla del examen
            </span>
          )}
        </div>

        <div className={`flex flex-wrap items-center gap-2 ${!selectedFieldKey ? 'opacity-40 pointer-events-none' : ''}`}>
          <div className="flex items-center gap-1">
            {COLOR_PRESETS.map((c) => (
              <button
                key={c.hex}
                type="button"
                title={c.label}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => updateSelectedStyle({ color: c.hex })}
                className={`h-5 w-5 rounded-full border-2 cursor-pointer transition-transform hover:scale-110 ${
                  currentStyle.color === c.hex ? 'border-sky-500 scale-110' : 'border-white shadow-sm'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
            <label
              title="Elegir cualquier color"
              onMouseDown={captureRichSelection}
              className="ml-1 inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-600 cursor-pointer hover:bg-slate-100"
            >
              Otro
              <input
                type="color"
                value={currentStyle.color || '#0f172a'}
                onChange={(e) => updateSelectedStyle({ color: e.target.value })}
                className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
              />
            </label>
          </div>

          <span className="h-4 w-px bg-slate-300" />

          <div className="flex items-center gap-1">
            <button
              type="button"
              title="Reducir letra"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => updateSelectedStyle({ fontSize: Math.max(8, currentFontSize - 1) })}
              className="rounded border border-slate-300 bg-white p-1 text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <AArrowDown className="h-3.5 w-3.5" />
            </button>
            <select
              aria-label="Tamaño de letra"
              onMouseDown={captureRichSelection}
              value={currentFontSize}
              onChange={(e) => updateSelectedStyle({ fontSize: Number(e.target.value) })}
              className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-xs font-semibold text-slate-800"
            >
              {FONT_SIZES.map((sz) => (
                <option key={sz} value={sz}>
                  {sz} px
                </option>
              ))}
              {!FONT_SIZES.includes(currentFontSize) && (
                <option value={currentFontSize}>{currentFontSize} px</option>
              )}
            </select>
            <button
              type="button"
              title="Aumentar letra"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => updateSelectedStyle({ fontSize: Math.min(32, currentFontSize + 1) })}
              className="rounded border border-slate-300 bg-white p-1 text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <AArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>

          <span className="h-4 w-px bg-slate-300" />

          <button
            type="button"
            title="Negrita"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => updateSelectedStyle({ bold: !currentStyle.bold })}
            className={`rounded border px-2 py-1 text-xs font-bold cursor-pointer ${
              currentStyle.bold
                ? 'border-sky-600 bg-sky-600 text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Bold className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            title="Restablecer color y tamaño"
            onMouseDown={(e) => e.preventDefault()}
            onClick={resetSelectedStyle}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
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
            <div
              ref={bodyRef}
              onFocusCapture={handleFieldFocus}
              onMouseUpCapture={captureRichSelection}
              onKeyUpCapture={captureRichSelection}
            >
              {children({ values, setField, setValues })}
            </div>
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
