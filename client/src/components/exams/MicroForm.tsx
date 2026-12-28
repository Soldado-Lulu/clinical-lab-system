import type { LaboratorioConfig, Paciente } from '../../types';
import { ExamField, ExamFormWrapper } from '../ExamFormWrapper';

interface Props {
  lab: LaboratorioConfig;
  paciente: Paciente;
  onSaved?: () => void;
}

export function MicroForm({ lab, paciente, onSaved }: Props) {
  return (
    <ExamFormWrapper tipo="microbiologia" titulo="Microbiología / Bacteriología" lab={lab} paciente={paciente} onSaved={onSaved}>
      {({ values, setField }) => (
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-x-6 gap-y-1">
            <div>
              <h3 className="mb-1 border-b border-sky-700 pb-0.5 text-[10px] font-bold uppercase text-sky-900">
                Muestra y Baciloscopia / Tinción
              </h3>
              <ExamField label="Muestra" name="muestra" values={values} onChange={setField} />
              <ExamField label="Tinción Gram" name="gram" values={values} onChange={setField} />
              <ExamField label="Muestra 1 (M1)" name="m1" values={values} onChange={setField} />
              <ExamField label="Muestra 2 (M2)" name="m2" values={values} onChange={setField} />
              <ExamField label="Muestra 3 (M3)" name="m3" values={values} onChange={setField} />
            </div>

            <div>
              <h3 className="mb-1 border-b border-sky-700 pb-0.5 text-[10px] font-bold uppercase text-sky-900">
                Cultivo e Identificación
              </h3>
              <ExamField label="Cultivo" name="cultivo" values={values} onChange={setField} />
              <ExamField label="Recuento de Colonias" name="colonia" values={values} onChange={setField} />
              <ExamField label="Identificación" name="identificacion" values={values} onChange={setField} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold uppercase text-emerald-800 mb-0.5">
                Antibiograma — Sensible a:
              </label>
              <textarea
                rows={3}
                className="exam-textarea"
                value={values.sensibles ?? ''}
                onChange={(e) => setField('sensibles', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-rose-800 mb-0.5">
                Antibiograma — Resistente a:
              </label>
              <textarea
                rows={3}
                className="exam-textarea"
                value={values.resistentes ?? ''}
                onChange={(e) => setField('resistentes', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-600 mb-0.5">Nota / Observaciones:</label>
            <textarea
              rows={2}
              className="exam-textarea"
              value={values.nota ?? ''}
              onChange={(e) => setField('nota', e.target.value)}
            />
          </div>
        </div>
      )}
    </ExamFormWrapper>
  );
}
