import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { api } from '../api';
import { EXAM_CATALOG, type ExamType, type LaboratorioConfig, type Paciente } from '../types';
import type { DraftExamData, ExamDraftMap } from '../utils/draftStorage';
import { setExamBridge } from '../components/ExamFormWrapper';
import { OrinaForm } from '../components/exams/OrinaForm';
import { HemogramaForm } from '../components/exams/HemogramaForm';
import { QuimicaForm } from '../components/exams/QuimicaForm';
import { SerologiaForm } from '../components/exams/SerologiaForm';
import { HcgForm } from '../components/exams/HcgForm';
import { CoprosForm } from '../components/exams/CoprosForm';
import { MicroForm } from '../components/exams/MicroForm';
import { VariosForm } from '../components/exams/VariosForm';
import { BlancoForm } from '../components/exams/BlancoForm';
import { SobreForm } from '../components/exams/SobreForm';

interface Props {
  lab: LaboratorioConfig;
  paciente: Paciente;
  loadedIdentity: { id: number; fullName: string };
  examDrafts: ExamDraftMap;
  activeExam: ExamType;
  onSelectExam: (exam: ExamType) => void;
  onChangePaciente: (patch: Partial<Paciente>) => void;
  onUpdateExamDraft: (tipo: ExamType, draft: DraftExamData) => void;
  onPatientPersisted: (saved: Paciente, savedExamTypes: ExamType[]) => void;
  onLoadPatientById: (id: number) => void;
  onStartNewPatient: (keepCurrentExamDraft?: boolean) => void;
  onExamSaved: () => void;
}

export function ExamenesPage({
  lab,
  paciente,
  loadedIdentity,
  examDrafts,
  activeExam,
  onSelectExam,
  onChangePaciente,
  onUpdateExamDraft,
  onPatientPersisted,
  onLoadPatientById,
  onStartNewPatient,
  onExamSaved,
}: Props) {
  const [medicos, setMedicos] = useState<string[]>([]);

  useEffect(() => {
    api.getMedicos().then(setMedicos).catch(() => {});
  }, [paciente.id]);

  // Conectar puente de edición inline, borradores en caché y navegación por flechas
  setExamBridge({
    onChangePaciente,
    onUpdateExamDraft,
    onPatientPersisted,
    onLoadPatientById,
    onStartNewPatient,
    loadedIdentity,
    examDrafts,
    medicos,
  });

  const cuentaNum = Number(paciente.cuenta) || 0;
  const pctNum = Number(paciente.porcentaje) || 0;
  const saldoMedico = Math.round(((cuentaNum * pctNum) / 100) * 100) / 100;
  const saldoLab = Math.round((cuentaNum - saldoMedico) * 100) / 100;

  return (
    <div className="space-y-3">
      {/* Selector rápido de los 10 exámenes (muestra verde=guardado, ámbar=en caché sin guardar) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {EXAM_CATALOG.map((ex) => {
            const isCurrent = activeExam === ex.id;
            const isDirty = Boolean(examDrafts[ex.id]?.dirty);
            const hasData = paciente.id > 0 && Boolean(paciente[`has_${ex.id}` as keyof Paciente]);
            return (
              <button
                key={ex.id}
                onClick={() => onSelectExam(ex.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-sky-600 text-white shadow-sm'
                    : isDirty
                      ? 'bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100'
                      : hasData
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {isDirty ? (
                  <span className={`h-2 w-2 rounded-full ${isCurrent ? 'bg-amber-300' : 'bg-amber-500'}`} title="En caché (sin guardar)" />
                ) : hasData ? (
                  <CheckCircle2 className={`h-3.5 w-3.5 ${isCurrent ? 'text-white' : 'text-emerald-600'}`} />
                ) : null}
                {ex.short}
              </button>
            );
          })}
        </div>
      </div>

      {/* Barra compacta de Cuenta / Comisión / Teléfono (no se imprime) */}
      <div className="no-print grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm sm:grid-cols-5 text-xs">
        <div>
          <label className="block text-[10px] font-semibold uppercase text-slate-500">Teléfono</label>
          <input
            type="text"
            placeholder="Opcional"
            className="mt-0.5 w-full rounded border border-slate-300 px-2 py-1 text-xs focus:border-sky-500 focus:outline-none"
            value={paciente.telefono}
            onChange={(e) => onChangePaciente({ telefono: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-[10px] font-semibold uppercase text-slate-500">Cuenta ({lab.moneda})</label>
          <input
            type="number"
            step="0.01"
            min="0"
            className="mt-0.5 w-full rounded border border-slate-300 px-2 py-1 text-xs font-bold focus:border-sky-500 focus:outline-none"
            value={paciente.cuenta || ''}
            onChange={(e) => onChangePaciente({ cuenta: parseFloat(e.target.value) || 0 })}
          />
        </div>
        <div>
          <label className="block text-[10px] font-semibold uppercase text-slate-500">% Médico</label>
          <input
            type="number"
            step="0.01"
            min="0"
            max="100"
            className="mt-0.5 w-full rounded border border-slate-300 px-2 py-1 text-xs font-bold focus:border-sky-500 focus:outline-none"
            value={paciente.porcentaje || ''}
            onChange={(e) => onChangePaciente({ porcentaje: parseFloat(e.target.value) || 0 })}
          />
        </div>
        <div className="rounded-lg bg-amber-50 px-2.5 py-1 border border-amber-200">
          <span className="block text-[10px] font-semibold text-amber-800">Saldo Médico</span>
          <span className="text-sm font-bold text-amber-950">
            {lab.moneda} {saldoMedico.toFixed(2)}
          </span>
        </div>
        <div className="rounded-lg bg-emerald-50 px-2.5 py-1 border border-emerald-200">
          <span className="block text-[10px] font-semibold text-emerald-800">Saldo Lab.</span>
          <span className="text-sm font-bold text-emerald-950">
            {lab.moneda} {saldoLab.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Formulario activo */}
      {activeExam === 'orina' && <OrinaForm lab={lab} paciente={paciente} onSaved={onExamSaved} />}
      {activeExam === 'hemograma' && <HemogramaForm lab={lab} paciente={paciente} onSaved={onExamSaved} />}
      {activeExam === 'quimica' && <QuimicaForm lab={lab} paciente={paciente} onSaved={onExamSaved} />}
      {activeExam === 'serologia' && <SerologiaForm lab={lab} paciente={paciente} onSaved={onExamSaved} />}
      {activeExam === 'hcg' && <HcgForm lab={lab} paciente={paciente} onSaved={onExamSaved} />}
      {activeExam === 'copros' && <CoprosForm lab={lab} paciente={paciente} onSaved={onExamSaved} />}
      {activeExam === 'microbiologia' && <MicroForm lab={lab} paciente={paciente} onSaved={onExamSaved} />}
      {activeExam === 'varios' && <VariosForm lab={lab} paciente={paciente} onSaved={onExamSaved} />}
      {activeExam === 'blanco' && <BlancoForm lab={lab} paciente={paciente} onSaved={onExamSaved} />}
      {activeExam === 'sobre' && <SobreForm lab={lab} paciente={paciente} onSaved={onExamSaved} />}
    </div>
  );
}
