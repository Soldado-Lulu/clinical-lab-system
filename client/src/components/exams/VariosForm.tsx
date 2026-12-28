import type { LaboratorioConfig, Paciente } from '../../types';
import { ExamField, ExamFormWrapper } from '../ExamFormWrapper';

interface Props {
  lab: LaboratorioConfig;
  paciente: Paciente;
  onSaved?: () => void;
}

export function VariosForm({ lab, paciente, onSaved }: Props) {
  return (
    <ExamFormWrapper tipo="varios" titulo="Exámenes Varios" lab={lab} paciente={paciente} onSaved={onSaved}>
      {({ values, setField }) => (
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-4">
            <ExamField label="Muestra" name="muestra" values={values} onChange={setField} />
            <ExamField label="Examen Solicitado" name="examen" values={values} onChange={setField} />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase text-sky-900 mb-1">
                Parámetro / Determinación
              </label>
              <textarea
                rows={6}
                className="exam-textarea font-medium"
                value={values.datos ?? ''}
                onChange={(e) => setField('datos', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-sky-900 mb-1">
                Resultado Paciente
              </label>
              <textarea
                rows={6}
                className="exam-textarea font-bold"
                value={values.resultado_paciente ?? ''}
                onChange={(e) => setField('resultado_paciente', e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-sky-900 mb-1">
                Valores de Referencia
              </label>
              <textarea
                rows={6}
                className="exam-textarea text-slate-600"
                value={values.valores_referencia ?? ''}
                onChange={(e) => setField('valores_referencia', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-600 mb-0.5">
              Otros / Observaciones:
            </label>
            <textarea
              rows={2}
              className="exam-textarea"
              value={values.otros ?? ''}
              onChange={(e) => setField('otros', e.target.value)}
            />
          </div>
        </div>
      )}
    </ExamFormWrapper>
  );
}
