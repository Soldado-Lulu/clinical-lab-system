import type { LaboratorioConfig, Paciente } from '../../types';
import { ExamField, ExamFormWrapper } from '../ExamFormWrapper';
import { RichExamBox } from '../RichExamBox';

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
              <RichExamBox
                name="datos"
                className="font-medium"
                minHeight="150px"
                value={values.datos ?? ''}
                onChange={(v) => setField('datos', v)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-sky-900 mb-1">
                Resultado Paciente
              </label>
              <RichExamBox
                name="resultado_paciente"
                className="font-bold"
                minHeight="150px"
                value={values.resultado_paciente ?? ''}
                onChange={(v) => setField('resultado_paciente', v)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-sky-900 mb-1">
                Valores de Referencia
              </label>
              <RichExamBox
                name="valores_referencia"
                className="text-slate-600"
                minHeight="150px"
                value={values.valores_referencia ?? ''}
                onChange={(v) => setField('valores_referencia', v)}
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-600 mb-0.5">
              Otros / Observaciones:
            </label>
            <RichExamBox
              name="otros"
              minHeight="52px"
              value={values.otros ?? ''}
              onChange={(v) => setField('otros', v)}
            />
          </div>
        </div>
      )}
    </ExamFormWrapper>
  );
}
