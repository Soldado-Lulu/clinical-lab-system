import type { LaboratorioConfig, Paciente } from '../../types';
import { ExamFormWrapper } from '../ExamFormWrapper';
import { RichExamBox } from '../RichExamBox';

interface Props {
  lab: LaboratorioConfig;
  paciente: Paciente;
  onSaved?: () => void;
}

export function CoprosForm({ lab, paciente, onSaved }: Props) {
  return (
    <ExamFormWrapper tipo="copros" titulo="Coproparasitológico" lab={lab} paciente={paciente} onSaved={onSaved}>
      {({ values, setField }) => (
        <div className="space-y-3 pt-1 text-[11px]">
          {/* Recuadro 1: Examen Físico */}
          <div className="exam-box space-y-1.5 py-2.5">
            <h3 className="text-[11px] font-bold text-slate-900">Exámen Físico:</h3>
            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-3 pl-6 font-medium text-slate-800">Consistencia:</label>
              <div className="col-span-9">
                <input
                  type="text"
                  className="exam-input"
                  value={values.consistencia ?? ''}
                  onChange={(e) => setField('consistencia', e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-3 pl-6 font-medium text-slate-800">Color:</label>
              <div className="col-span-9">
                <input
                  type="text"
                  className="exam-input"
                  value={values.color ?? ''}
                  onChange={(e) => setField('color', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Recuadro 2: Examen Microscópico */}
          <div className="exam-box py-2.5">
            <h3 className="text-[11px] font-bold text-slate-900 mb-1.5">Exámen Microscópico:</h3>
            <RichExamBox
              name="examen_microscopico"
              minHeight="110px"
              placeholder="Describir hallazgos microscópicos..."
              value={values.examen_microscopico ?? ''}
              onChange={(v) => setField('examen_microscopico', v)}
            />
          </div>

          {/* Observaciones */}
          <div className="pt-1">
            <label className="block text-[11px] font-bold text-slate-900 mb-1">Observaciones:</label>
            <RichExamBox
              name="observaciones"
              minHeight="90px"
              value={values.observaciones ?? ''}
              onChange={(v) => setField('observaciones', v)}
            />
          </div>
        </div>
      )}
    </ExamFormWrapper>
  );
}
