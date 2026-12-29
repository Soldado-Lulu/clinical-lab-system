import type { LaboratorioConfig, Paciente } from '../../types';
import { ExamFormWrapper } from '../ExamFormWrapper';

interface Props {
  lab: LaboratorioConfig;
  paciente: Paciente;
  onSaved?: () => void;
}

interface QuimRowDef {
  label: string;
  name?: string;
  ref?: string;
  indent?: boolean;
  header?: boolean;
  boxed?: boolean;
}

const QUIMICA_ROWS: QuimRowDef[] = [
  { label: 'Glucosa', name: 'glucosa', ref: '75 - 115 mg/dl', boxed: true },
  { label: 'Urea', name: 'urea', ref: '20 - 45 mg/dl' },
  { label: 'Creatinina', name: 'creatinina', ref: '0,8 - 1,4 mg/dl' },
  { label: 'BUN', name: 'bun', ref: '6 - 22 mg/dl' },
  { label: 'Ác. Úrico', name: 'acido_urico', ref: 'Hombre: 3,4 - 7 / Mujer: 2,4 - 5,7 mg/dl' },
  { label: 'Colesterol total', name: 'colesterol', ref: '150 - 200 mg/dl' },
  { label: 'HDL', name: 'hdl', ref: '30 - 70 mg/dl' },
  { label: 'LDL', name: 'ldl', ref: '50 - 140 mg/dl' },
  { label: 'VLDL - C', name: 'vldl', ref: 'hasta 30 mg/dl' },
  { label: 'Triglicéridos', name: 'trigliceridos', ref: '30 - 150 mg/dl' },
  { label: 'Bilirrubinas:', header: true },
  { label: 'Directa', name: 'bilirrubina_directa', ref: 'hasta 0,2 mg/dl', indent: true },
  { label: 'Indirecta', name: 'bilirrubina_indirecta', ref: 'hasta 0,7 mg/dl', indent: true },
  { label: 'Total', name: 'bilirrubina_total', ref: 'hasta 1,0 mg/dl', indent: true },
  { label: 'Transaminasas:', header: true },
  { label: 'GOT', name: 'got', ref: 'hasta 12 U/l', indent: true },
  { label: 'GPT', name: 'gpt', ref: 'hasta 12 U/l', indent: true },
  { label: 'Fosfatasa Alcalina', name: 'fosfatasa_alcalina', ref: 'Niños: 100 - 400 • Adulto: 68 - 240 UI/l' },
  { label: 'Amilasa', name: 'amilasa', ref: 'hasta 120 UA' },
  { label: 'Proteínas Totales', name: 'proteinas_totales', ref: '6,1 - 7,9 g/dl' },
  { label: 'Albúmina', name: 'albumina', ref: '3,5 - 4,8 g/dl' },
  { label: 'Globulina', name: 'globulina', ref: '' },
  { label: 'Relación A/G', name: 'relacion_ag', ref: '1,2 - 2,2' },
  { label: 'Fosfatasa Ácida total', name: 'fosfatasa_acida', ref: '' },
  { label: 'Fosfatasa ácida prostática', name: 'fosfatasa_acida_prostatica', ref: '' },
  { label: 'CK-MB', name: 'ckmb', ref: '0.0 - 24 U/L' },
  { label: 'CPK', name: 'cpk', ref: '' },
  { label: 'Hemoglobina glicosilada', name: 'hemoglobina_glicosilada', ref: '6.2 - 8.2 %' },
  { label: 'Lipasa', name: 'lipasa', ref: '' },
  { label: 'Sodio', name: 'sodio', ref: '135 - 155 mEq/l' },
  { label: 'Potasio', name: 'potasio', ref: '3,5 - 5,5 mEq/l' },
  { label: 'Cloro', name: 'cloro', ref: '94 - 111 mEq/l' },
  { label: 'Calcio', name: 'calcio', ref: '8,1 - 10,4 mg/dl' },
];

export function QuimicaForm({ lab, paciente, onSaved }: Props) {
  return (
    <ExamFormWrapper tipo="quimica" titulo="Química Sanguínea" lab={lab} paciente={paciente} onSaved={onSaved}>
      {({ values, setField }) => (
        <div className="text-[10.5px]">
          <div className="grid grid-cols-12 mb-1">
            <div className="col-span-7" />
            <div className="col-span-5 text-[10px] font-bold underline text-slate-800">
              Valores de Referencia
            </div>
          </div>

          <div className="space-y-0.5">
            {QUIMICA_ROWS.map((row) => {
              if (row.header) {
                return (
                  <div key={row.label} className="pt-0.5 font-bold text-slate-800 text-[10.5px]">
                    {row.label}
                  </div>
                );
              }

              return (
                <div
                  key={row.name}
                  className={`grid grid-cols-12 items-center gap-2 ${
                    row.boxed ? 'exam-box py-1 mb-1' : 'py-[1px]'
                  }`}
                >
                  <label className={`col-span-4 font-medium text-slate-800 ${row.indent ? 'pl-6' : ''}`}>
                    {row.label}:
                  </label>
                  <div className="col-span-3">
                    <input
                      type="text"
                      className="exam-input text-center font-semibold"
                      value={values[row.name!] ?? ''}
                      onChange={(e) => setField(row.name!, e.target.value)}
                    />
                  </div>
                  <span className="col-span-5 text-[10px] text-slate-700">{row.ref}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </ExamFormWrapper>
  );
}
