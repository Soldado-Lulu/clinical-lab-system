import type { LaboratorioConfig, Paciente } from '../../types';
import { ExamFormWrapper } from '../ExamFormWrapper';

interface Props {
  lab: LaboratorioConfig;
  paciente: Paciente;
  onSaved?: () => void;
}

const ANTIGENOS = [
  { row: 1, label: 'Tífico O' },
  { row: 2, label: 'Tífico H' },
  { row: 3, label: 'Paratífico A' },
  { row: 4, label: 'Paratífico B' },
];

const DILUCIONES = ['1/20', '1/40', '1/80', '1/160', '1/320'];

export function SerologiaForm({ lab, paciente, onSaved }: Props) {
  return (
    <ExamFormWrapper tipo="serologia" titulo="Serología / Reacción de Widal" lab={lab} paciente={paciente} onSaved={onSaved}>
      {({ values, setField }) => (
        <div className="space-y-3">
          <div className="flex items-center gap-3 text-xs">
            <label className="font-bold text-sky-900 whitespace-nowrap">Reacción / Prueba:</label>
            <input
              type="text"
              className="exam-input font-semibold"
              placeholder="Ej. Reacción de Widal"
              value={values.reaccion ?? ''}
              onChange={(e) => setField('reaccion', e.target.value)}
            />
          </div>

          <table className="w-full border-collapse border border-slate-300 text-xs">
            <thead>
              <tr className="bg-sky-50 text-sky-900">
                <th className="border border-slate-300 px-2 py-1.5 text-left font-bold">Antígeno</th>
                {DILUCIONES.map((d) => (
                  <th key={d} className="border border-slate-300 px-2 py-1.5 text-center font-bold">
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ANTIGENOS.map(({ row, label }) => (
                <tr key={row}>
                  <td className="border border-slate-300 px-2 py-1 font-semibold text-slate-700">{label}</td>
                  {[1, 2, 3, 4, 5].map((col) => {
                    const key = `campo${row}${col}`;
                    return (
                      <td key={key} className="border border-slate-300 px-1 py-0.5">
                        <input
                          type="text"
                          className="exam-input text-center"
                          value={values[key] ?? ''}
                          onChange={(e) => setField(key, e.target.value)}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Observaciones:</label>
            <textarea
              rows={3}
              className="exam-textarea"
              value={values.observaciones ?? ''}
              onChange={(e) => setField('observaciones', e.target.value)}
            />
          </div>
        </div>
      )}
    </ExamFormWrapper>
  );
}
