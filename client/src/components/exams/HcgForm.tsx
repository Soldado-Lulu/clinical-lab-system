import type { LaboratorioConfig, Paciente } from '../../types';
import { ExamFormWrapper } from '../ExamFormWrapper';

interface Props {
  lab: LaboratorioConfig;
  paciente: Paciente;
  onSaved?: () => void;
}

export function HcgForm({ lab, paciente, onSaved }: Props) {
  return (
    <ExamFormWrapper tipo="hcg" titulo="Prueba de Embarazo (HCG)" lab={lab} paciente={paciente} onSaved={onSaved}>
      {({ values, setField }) => (
        <div className="mx-auto max-w-lg space-y-5 py-6">
          <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-5 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-sky-900 mb-1">
                Tipo de Muestra
              </label>
              <input
                type="text"
                className="exam-input text-sm font-medium"
                placeholder="Ej. Sangre / Orina"
                value={values.muestra ?? ''}
                onChange={(e) => setField('muestra', e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-sky-900 mb-1">
                Resultado (Subunidad Beta HCG)
              </label>
              <input
                type="text"
                className="exam-input text-base font-extrabold uppercase text-sky-900"
                placeholder="Ej. POSITIVO / NEGATIVO"
                value={values.resultado ?? ''}
                onChange={(e) => setField('resultado', e.target.value)}
              />
            </div>
          </div>
        </div>
      )}
    </ExamFormWrapper>
  );
}
