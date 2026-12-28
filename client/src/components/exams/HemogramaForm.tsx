import type { LaboratorioConfig, Paciente } from '../../types';
import { ExamField, ExamFormWrapper } from '../ExamFormWrapper';

interface Props {
  lab: LaboratorioConfig;
  paciente: Paciente;
  onSaved?: () => void;
}

export function HemogramaForm({ lab, paciente, onSaved }: Props) {
  return (
    <ExamFormWrapper tipo="hemograma" titulo="Hematología / Hemograma" lab={lab} paciente={paciente} onSaved={onSaved}>
      {({ values, setField, setValues }) => {
        const handleHematocritoChange = (_name: string, val: string) => {
          setValues((prev) => {
            const num = parseFloat(val);
            const eritrocitos = !Number.isNaN(num) ? String(Math.round(num * 110000)) : prev.eritrocitos ?? '';
            return { ...prev, hematocrito: val, eritrocitos };
          });
        };

        const handleVesChange = (field: 'ves1' | 'ves2', val: string) => {
          setValues((prev) => {
            const next = { ...prev, [field]: val };
            const v1 = parseFloat(next.ves1 ?? '');
            const v2 = parseFloat(next.ves2 ?? '');
            if (!Number.isNaN(v1) && !Number.isNaN(v2)) {
              next.ik = String(((v2 / 2 + v1) / 2).toFixed(2));
            }
            return next;
          });
        };

        return (
          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-x-4 gap-y-1">
              {/* Columna 1: Recuento */}
              <div>
                <h3 className="mb-1 border-b border-sky-700 pb-0.5 text-[10px] font-bold uppercase text-sky-900">
                  Recuento Globular
                </h3>
                <ExamField label="Hematocrito (%)" name="hematocrito" values={values} onChange={handleHematocritoChange} />
                <ExamField label="Eritrocitos (/mm³)" name="eritrocitos" values={values} onChange={setField} highlight />
                <ExamField label="Hemoglobina (g/dL)" name="hemoglobina" values={values} onChange={setField} />
                <ExamField label="Leucocitos (/mm³)" name="leucocitos" values={values} onChange={setField} />
                <ExamField label="Plaquetas (/mm³)" name="plaquetas" values={values} onChange={setField} />
                <ExamField label="Reticulocitos (%)" name="reticulocitos" values={values} onChange={setField} />
                <ExamField label="V.C.M." name="vcm" values={values} onChange={setField} />
                <ExamField label="Grupo Sanguíneo" name="grupo_sanguineo" values={values} onChange={setField} />
                <ExamField label="Factor Rh" name="factor_rh" values={values} onChange={setField} />
              </div>

              {/* Columna 2: Fórmula Leucocitaria */}
              <div>
                <h3 className="mb-1 border-b border-sky-700 pb-0.5 text-[10px] font-bold uppercase text-sky-900">
                  Fórmula Leucocitaria (%)
                </h3>
                <ExamField label="Mielocitos" name="mielocitos" values={values} onChange={setField} />
                <ExamField label="Metamielocitos" name="metamielocitos" values={values} onChange={setField} />
                <ExamField label="Cayados" name="cayados" values={values} onChange={setField} />
                <ExamField label="Segmentados" name="segmentados" values={values} onChange={setField} />
                <ExamField label="Linfocitos" name="linfocitos" values={values} onChange={setField} />
                <ExamField label="Monocitos" name="monocitos" values={values} onChange={setField} />
                <ExamField label="Eosinófilos" name="eosinofilos" values={values} onChange={setField} />
                <ExamField label="Basófilos" name="basofilos" values={values} onChange={setField} />
              </div>

              {/* Columna 3: VES y Coagulograma */}
              <div>
                <h3 className="mb-1 border-b border-sky-700 pb-0.5 text-[10px] font-bold uppercase text-sky-900">
                  V.E.S. y Coagulograma
                </h3>
                <ExamField label="V.E.S. 1ª hora" name="ves1" values={values} onChange={(_, v) => handleVesChange('ves1', v)} />
                <ExamField label="V.E.S. 2ª hora" name="ves2" values={values} onChange={(_, v) => handleVesChange('ves2', v)} />
                <ExamField label="Índice de Katz (I.K.)" name="ik" values={values} onChange={setField} highlight />
                <ExamField label="T. de Sangría" name="tiempo_sangria" values={values} onChange={setField} />
                <ExamField label="T. de Coagulación" name="tiempo_coagulacion" values={values} onChange={setField} />
                <ExamField label="T. de Protrombina" name="tiempo_protrombina" values={values} onChange={setField} />
                <ExamField label="% Actividad" name="porcentaje_actividad" values={values} onChange={setField} />
                <ExamField label="A.P.T.T." name="aptt" values={values} onChange={setField} />
                <ExamField label="I.S.I." name="isi" values={values} onChange={setField} />
                <ExamField label="I.N.R." name="inr" values={values} onChange={setField} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-600">Serie Roja:</label>
                <input
                  type="text"
                  className="exam-input"
                  value={values.serie_roja ?? ''}
                  onChange={(e) => setField('serie_roja', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-600">Serie Blanca:</label>
                <input
                  type="text"
                  className="exam-input"
                  value={values.serie_blanca ?? ''}
                  onChange={(e) => setField('serie_blanca', e.target.value)}
                />
              </div>
            </div>
          </div>
        );
      }}
    </ExamFormWrapper>
  );
}
