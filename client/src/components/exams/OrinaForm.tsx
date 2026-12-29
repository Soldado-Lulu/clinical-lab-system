import type { LaboratorioConfig, Paciente } from '../../types';
import { ExamFormWrapper } from '../ExamFormWrapper';

interface Props {
  lab: LaboratorioConfig;
  paciente: Paciente;
  onSaved?: () => void;
}

function OrinaRow({
  label,
  name,
  values,
  onChange,
}: {
  label: string;
  name: string;
  values: Record<string, string>;
  onChange: (name: string, val: string) => void;
}) {
  return (
    <div className="grid grid-cols-12 items-center gap-2 py-0.5 text-[11px]">
      <label className="col-span-4 pl-6 font-medium text-slate-800">{label}:</label>
      <div className="col-span-6">
        <input
          type="text"
          className="exam-input"
          value={values[name] ?? ''}
          onChange={(e) => onChange(name, e.target.value)}
        />
      </div>
    </div>
  );
}

export function OrinaForm({ lab, paciente, onSaved }: Props) {
  return (
    <ExamFormWrapper tipo="orina" titulo="Parcial de Orina" lab={lab} paciente={paciente} onSaved={onSaved}>
      {({ values, setField }) => (
        <div className="space-y-2">
          {/* Examen Físico-Químico */}
          <div>
            <h3 className="text-[11px] font-bold text-slate-900 mb-0.5">Exámen Físico-Químico:</h3>
            <OrinaRow label="Aspecto" name="aspecto" values={values} onChange={setField} />
            <OrinaRow label="Color" name="color" values={values} onChange={setField} />
            <OrinaRow label="Olor" name="olor" values={values} onChange={setField} />
            <OrinaRow label="Densidad" name="densidad" values={values} onChange={setField} />
            <OrinaRow label="Reacción pH" name="reaccion" values={values} onChange={setField} />
            <OrinaRow label="Glucosa" name="glucosa" values={values} onChange={setField} />
            <OrinaRow label="Bilirrubinas" name="bilirrubina" values={values} onChange={setField} />
            <OrinaRow label="Cetonas" name="cetonas" values={values} onChange={setField} />
            <OrinaRow label="Sangre" name="sangre" values={values} onChange={setField} />
            <OrinaRow label="Proteinas" name="proteina" values={values} onChange={setField} />
            <OrinaRow label="Urobilinógeno" name="urobilinogeno" values={values} onChange={setField} />
            <OrinaRow label="Nitritos" name="nitrito" values={values} onChange={setField} />
            <OrinaRow label="Leucocitos" name="leucocitos_quimico" values={values} onChange={setField} />
          </div>

          {/* Sedimento */}
          <div className="pt-1">
            <h3 className="text-[11px] font-bold text-slate-900 mb-0.5">Sedimento:</h3>
            <OrinaRow label="Eritrocitos" name="eritrocitos" values={values} onChange={setField} />
            <OrinaRow label="Leucocitos" name="leucocitos_sedimento" values={values} onChange={setField} />
            <OrinaRow label="C.E.D." name="ced" values={values} onChange={setField} />
            <OrinaRow label="Cel. Redondas" name="celulas_redondas" values={values} onChange={setField} />
            <OrinaRow label="Flora Microbiana" name="flora" values={values} onChange={setField} />
            <OrinaRow label="Piocitos" name="piocitos" values={values} onChange={setField} />
            <OrinaRow label="Cristales" name="cristales" values={values} onChange={setField} />
            <OrinaRow label="Cilindros" name="cilindros" values={values} onChange={setField} />
          </div>

          {/* Pie del examen */}
          <div className="space-y-1 pt-2 text-[11px]">
            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-3 font-semibold text-slate-800">Test de Embarazo:</label>
              <div className="col-span-9">
                <input
                  type="text"
                  className="exam-input"
                  value={values.embarazo ?? ''}
                  onChange={(e) => setField('embarazo', e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-3 font-semibold text-slate-800">Otros:</label>
              <div className="col-span-9">
                <input
                  type="text"
                  className="exam-input"
                  value={values.otros ?? ''}
                  onChange={(e) => setField('otros', e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-12 items-center gap-2">
              <label className="col-span-3 font-semibold text-slate-800">Observaciones:</label>
              <div className="col-span-9">
                <input
                  type="text"
                  className="exam-input"
                  value={values.observaciones ?? ''}
                  onChange={(e) => setField('observaciones', e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </ExamFormWrapper>
  );
}
