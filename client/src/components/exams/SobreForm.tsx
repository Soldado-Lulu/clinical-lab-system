import type { LaboratorioConfig, Paciente } from '../../types';
import { ExamFormWrapper } from '../ExamFormWrapper';

interface Props {
  lab: LaboratorioConfig;
  paciente: Paciente;
  onSaved?: () => void;
}

export function SobreForm({ lab, paciente, onSaved }: Props) {
  const nombreCompleto = [paciente.nombre, paciente.apellido, paciente.apellido_m]
    .filter(Boolean)
    .join(' ');

  return (
    <ExamFormWrapper
      tipo="sobre"
      titulo="Entrega de Resultados (Sobre)"
      lab={lab}
      paciente={paciente}
      hidePatientMeta
      onSaved={onSaved}
    >
      {({ values, setField }) => (
        <div className="flex flex-col items-center justify-center py-10 text-center space-y-4">
          <div className="w-full max-w-md rounded-xl border-2 border-sky-900/20 bg-slate-50/40 p-6 space-y-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
                Señor(a) / Presente:
              </p>
              <input
                type="text"
                className="exam-input mt-1 text-center text-lg font-extrabold uppercase text-slate-900"
                value={values.presente || nombreCompleto}
                onChange={(e) => setField('presente', e.target.value)}
              />
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
                Médico Solicitante:
              </p>
              <p className="mt-1 text-sm font-bold text-sky-900">
                {paciente.medico || 'Particular'}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-semibold text-slate-500">Detalle / Nota de Sobre:</p>
              <input
                type="text"
                className="exam-input text-center text-xs"
                placeholder="Resultados de Laboratorio Clínico"
                value={values.paciente_texto ?? ''}
                onChange={(e) => setField('paciente_texto', e.target.value)}
              />
            </div>
          </div>
        </div>
      )}
    </ExamFormWrapper>
  );
}
