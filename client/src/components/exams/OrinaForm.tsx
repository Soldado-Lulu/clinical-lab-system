import type { LaboratorioConfig, Paciente } from '../../types';
import { ExamField, ExamFormWrapper } from '../ExamFormWrapper';

interface Props {
  lab: LaboratorioConfig;
  paciente: Paciente;
  onSaved?: () => void;
}

export function OrinaForm({ lab, paciente, onSaved }: Props) {
  return (
    <ExamFormWrapper tipo="orina" titulo="Parcial de Orina" lab={lab} paciente={paciente} onSaved={onSaved}>
      {({ values, setField }) => (
        <div className="grid grid-cols-2 gap-x-6 gap-y-2">
          {/* Columna 1: Físico - Químico */}
          <div>
            <h3 className="mb-1 border-b border-sky-700 pb-0.5 text-[11px] font-bold uppercase text-sky-900">
              Examen Físico - Químico
            </h3>
            <ExamField label="Aspecto" name="aspecto" values={values} onChange={setField} />
            <ExamField label="Color" name="color" values={values} onChange={setField} />
            <ExamField label="Olor" name="olor" values={values} onChange={setField} />
            <ExamField label="Densidad" name="densidad" values={values} onChange={setField} />
            <ExamField label="Reacción (pH)" name="reaccion" values={values} onChange={setField} />
            <ExamField label="Glucosa" name="glucosa" values={values} onChange={setField} />
            <ExamField label="Bilirrubinas" name="bilirrubina" values={values} onChange={setField} />
            <ExamField label="Cetonas" name="cetonas" values={values} onChange={setField} />
            <ExamField label="Sangre" name="sangre" values={values} onChange={setField} />
            <ExamField label="Proteínas" name="proteina" values={values} onChange={setField} />
            <ExamField label="Urobilinógeno" name="urobilinogeno" values={values} onChange={setField} />
            <ExamField label="Nitritos" name="nitrito" values={values} onChange={setField} />
            <ExamField label="Leucocitos (Químico)" name="leucocitos_quimico" values={values} onChange={setField} />
          </div>

          {/* Columna 2: Sedimento */}
          <div>
            <h3 className="mb-1 border-b border-sky-700 pb-0.5 text-[11px] font-bold uppercase text-sky-900">
              Sedimento Urinario
            </h3>
            <ExamField label="Eritrocitos" name="eritrocitos" values={values} onChange={setField} />
            <ExamField label="Leucocitos (Sedimento)" name="leucocitos_sedimento" values={values} onChange={setField} />
            <ExamField label="C.E.D." name="ced" values={values} onChange={setField} />
            <ExamField label="Células Redondas" name="celulas_redondas" values={values} onChange={setField} />
            <ExamField label="Flora Microbiana" name="flora" values={values} onChange={setField} />
            <ExamField label="Piocitos" name="piocitos" values={values} onChange={setField} />
            <ExamField label="Cristales" name="cristales" values={values} onChange={setField} />
            <ExamField label="Cilindros" name="cilindros" values={values} onChange={setField} />
            <ExamField label="Test de Embarazo" name="embarazo" values={values} onChange={setField} />
            <ExamField label="Otros" name="otros" values={values} onChange={setField} />

            <div className="mt-2">
              <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">Observaciones:</label>
              <textarea
                rows={2}
                className="exam-textarea"
                value={values.observaciones ?? ''}
                onChange={(e) => setField('observaciones', e.target.value)}
              />
            </div>
          </div>
        </div>
      )}
    </ExamFormWrapper>
  );
}
