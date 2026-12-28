import type { LaboratorioConfig, Paciente } from '../../types';
import { ExamField, ExamFormWrapper } from '../ExamFormWrapper';

interface Props {
  lab: LaboratorioConfig;
  paciente: Paciente;
  onSaved?: () => void;
}

export function QuimicaForm({ lab, paciente, onSaved }: Props) {
  return (
    <ExamFormWrapper tipo="quimica" titulo="Química Sanguínea" lab={lab} paciente={paciente} onSaved={onSaved}>
      {({ values, setField }) => (
        <div className="grid grid-cols-3 gap-x-4 gap-y-1">
          {/* Columna 1: Metabolismo y Perfil Lipídico */}
          <div>
            <h3 className="mb-1 border-b border-sky-700 pb-0.5 text-[10px] font-bold uppercase text-sky-900">
              Perfil Renal y Lipídico
            </h3>
            <ExamField label="Glucosa" name="glucosa" values={values} onChange={setField} reference="70-110 mg/dL" />
            <ExamField label="Urea" name="urea" values={values} onChange={setField} reference="15-45 mg/dL" />
            <ExamField label="Creatinina" name="creatinina" values={values} onChange={setField} reference="0.6-1.3 mg/dL" />
            <ExamField label="B.U.N." name="bun" values={values} onChange={setField} reference="7-20 mg/dL" />
            <ExamField label="Ácido Úrico" name="acido_urico" values={values} onChange={setField} reference="2.5-7.0 mg/dL" />
            <ExamField label="Colesterol Total" name="colesterol" values={values} onChange={setField} reference="<200 mg/dL" />
            <ExamField label="Colesterol HDL" name="hdl" values={values} onChange={setField} reference=">40 mg/dL" />
            <ExamField label="Colesterol LDL" name="ldl" values={values} onChange={setField} reference="<130 mg/dL" />
            <ExamField label="Triglicéridos" name="trigliceridos" values={values} onChange={setField} reference="<150 mg/dL" />
            <ExamField label="Hb Glicosilada" name="hemoglobina_glicosilada" values={values} onChange={setField} reference="4.0-6.0 %" />
          </div>

          {/* Columna 2: Perfil Hepático y Proteínas */}
          <div>
            <h3 className="mb-1 border-b border-sky-700 pb-0.5 text-[10px] font-bold uppercase text-sky-900">
              Perfil Hepático y Proteínas
            </h3>
            <ExamField label="Bilirrubina Total" name="bilirrubina_total" values={values} onChange={setField} reference="0.1-1.2 mg/dL" />
            <ExamField label="Bilirrubina Directa" name="bilirrubina_directa" values={values} onChange={setField} reference="0.0-0.3 mg/dL" />
            <ExamField label="Bilirrubina Indirecta" name="bilirrubina_indirecta" values={values} onChange={setField} reference="0.1-0.9 mg/dL" />
            <ExamField label="G.O.T. (AST)" name="got" values={values} onChange={setField} reference="<40 U/L" />
            <ExamField label="G.P.T. (ALT)" name="gpt" values={values} onChange={setField} reference="<41 U/L" />
            <ExamField label="Fosfatasa Alcalina" name="fosfatasa_alcalina" values={values} onChange={setField} reference="40-130 U/L" />
            <ExamField label="Proteínas Totales" name="proteinas_totales" values={values} onChange={setField} reference="6.4-8.3 g/dL" />
            <ExamField label="Albúmina" name="albumina" values={values} onChange={setField} reference="3.5-5.0 g/dL" />
            <ExamField label="Globulina" name="globulina" values={values} onChange={setField} reference="2.0-3.5 g/dL" />
            <ExamField label="Relación A/G" name="relacion_ag" values={values} onChange={setField} reference="1.1-2.2" />
          </div>

          {/* Columna 3: Enzimas y Electrolitos */}
          <div>
            <h3 className="mb-1 border-b border-sky-700 pb-0.5 text-[10px] font-bold uppercase text-sky-900">
              Enzimas y Electrolitos
            </h3>
            <ExamField label="Amilasa" name="amilasa" values={values} onChange={setField} reference="28-100 U/L" />
            <ExamField label="Fosfatasa Ácida" name="fosfatasa_acida" values={values} onChange={setField} />
            <ExamField label="Fosf. Ácida Prostática" name="fosfatasa_acida_prostatica" values={values} onChange={setField} />
            <ExamField label="C.P.K. Total" name="cpk" values={values} onChange={setField} />
            <ExamField label="C.K. - M.B." name="ckmb" values={values} onChange={setField} />
            <ExamField label="Sodio (Na+)" name="sodio" values={values} onChange={setField} reference="135-145 mEq/L" />
            <ExamField label="Potasio (K+)" name="potasio" values={values} onChange={setField} reference="3.5-5.1 mEq/L" />
            <ExamField label="Cloro (Cl-)" name="cloro" values={values} onChange={setField} reference="98-107 mEq/L" />
            <ExamField label="Calcio (Ca++)" name="calcio" values={values} onChange={setField} reference="8.5-10.5 mg/dL" />
          </div>
        </div>
      )}
    </ExamFormWrapper>
  );
}
