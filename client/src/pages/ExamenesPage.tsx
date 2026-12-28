import { CheckCircle2, Pencil } from 'lucide-react';
import { EXAM_CATALOG, type ExamType, type LaboratorioConfig, type Paciente } from '../types';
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
  activeExam: ExamType;
  onSelectExam: (exam: ExamType) => void;
  onEditPaciente: (paciente: Paciente) => void;
  onExamSaved: () => void;
}

export function ExamenesPage({
  lab,
  paciente,
  activeExam,
  onSelectExam,
  onEditPaciente,
  onExamSaved,
}: Props) {
  const nombreCompleto = [paciente.nombre, paciente.apellido, paciente.apellido_m]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="space-y-4">
      {/* Encabezado del paciente activo (no se imprime) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded bg-sky-700 px-2 py-0.5 text-[11px] font-bold text-white">
              #{paciente.codigo || paciente.id}
            </span>
            <h2 className="text-base font-bold text-slate-900 uppercase">{nombreCompleto}</h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-600">
            Edad: <strong>{paciente.edad || '—'}</strong> • Médico:{' '}
            <strong>{paciente.medico || 'Particular'}</strong> • Fecha: <strong>{paciente.fecha}</strong>
          </p>
        </div>
        <button
          onClick={() => onEditPaciente(paciente)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-white px-3 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-50 cursor-pointer"
        >
          <Pencil className="h-3.5 w-3.5" />
          Editar Datos
        </button>
      </div>

      {/* Selector rápido de los 10 exámenes (no se imprime) */}
      <div className="no-print flex flex-wrap gap-1.5">
        {EXAM_CATALOG.map((ex) => {
          const isCurrent = activeExam === ex.id;
          const hasData = Boolean(paciente[`has_${ex.id}` as keyof Paciente]);
          return (
            <button
              key={ex.id}
              onClick={() => onSelectExam(ex.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                isCurrent
                  ? 'bg-sky-600 text-white shadow-sm'
                  : hasData
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {hasData && <CheckCircle2 className={`h-3.5 w-3.5 ${isCurrent ? 'text-white' : 'text-emerald-600'}`} />}
              {ex.short}
            </button>
          );
        })}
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
