import type { LaboratorioConfig, Paciente } from '../../types';
import { ExamField, ExamFormWrapper } from '../ExamFormWrapper';

interface Props {
  lab: LaboratorioConfig;
  paciente: Paciente;
  onSaved?: () => void;
}

export function CoprosForm({ lab, paciente, onSaved }: Props) {
  return (
    <ExamFormWrapper tipo="copros" titulo="Coproparasitología" lab={lab} paciente={paciente} onSaved={onSaved}>
      {({ values, setField }) => (
        <div className="space-y-3 py-2">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h3 className="mb-1 border-b border-sky-700 pb-0.5 text-[11px] font-bold uppercase text-sky-900">
                Examen Macroscópico
              </h3>
              <ExamField label="Consistencia" name="consistencia" values={values} onChange={setField} />
              <ExamField label="Color" name="color" values={values} onChange={setField} />
            </div>
            <div>
              <h3 className="mb-1 border-b border-sky-700 pb-0.5 text-[11px] font-bold uppercase text-sky-900">
                Examen Microscópico
              </h3>
              <textarea
                rows={4}
                className="exam-textarea"
                placeholder="Resultados microscópicos..."
                value={values.examen_microscopico ?? ''}
                onChange={(e) => setField('examen_microscopico', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Observaciones:</label>
            <textarea
              rows={3}
              className="exam-textarea"
              value={values.observaciones ?? ''}
              onChange={(e) => setField('observaciones', e.target.value)}
            />
          </div>
        </div>
      )}
    </ExamFormWrapper>
  );
}
