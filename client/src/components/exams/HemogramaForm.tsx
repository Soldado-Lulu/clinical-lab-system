import type { LaboratorioConfig, Paciente } from '../../types';
import { ExamFormWrapper } from '../ExamFormWrapper';

interface Props {
  lab: LaboratorioConfig;
  paciente: Paciente;
  onSaved?: () => void;
}

export function HemogramaForm({ lab, paciente, onSaved }: Props) {
  return (
    <ExamFormWrapper tipo="hemograma" titulo="Hematología" lab={lab} paciente={paciente} onSaved={onSaved}>
      {({ values, setField, setValues }) => {
        const handleHematocritoChange = (val: string) => {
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
          <div className="space-y-2 text-[10.5px]">
            {/* Recuadro 1: HEMOGRAMA + Valores de Referencia */}
            <div className="exam-box p-0 overflow-hidden">
              <div className="grid grid-cols-12 px-2.5 pt-1 pb-0.5 text-[10px] font-bold text-slate-700">
                <div className="col-span-5 uppercase">HEMOGRAMA</div>
                <div className="col-span-7 underline">Valores de Referencia</div>
              </div>

              {/* Eritrocitos */}
              <div className="grid grid-cols-12 items-center border-b border-slate-700 px-2.5 py-1">
                <label className="col-span-3 font-medium">Eritrocitos</label>
                <div className="col-span-2 pr-2">
                  <input
                    type="text"
                    className="exam-input font-bold text-center"
                    value={values.eritrocitos ?? ''}
                    onChange={(e) => setField('eritrocitos', e.target.value)}
                  />
                </div>
                <div className="col-span-7 grid grid-cols-12 text-[10px] leading-tight text-slate-700">
                  <span className="col-span-5">Hombres</span>
                  <span className="col-span-7">4.500.000 - 5.500.000 mm³</span>
                  <span className="col-span-5">Mujeres</span>
                  <span className="col-span-7">4.000.000 - 5.000.000 mm³</span>
                </div>
              </div>

              {/* Leucocitos */}
              <div className="grid grid-cols-12 items-center border-b border-slate-700 px-2.5 py-1">
                <label className="col-span-3 font-medium">Leucocitos</label>
                <div className="col-span-2 pr-2">
                  <input
                    type="text"
                    className="exam-input text-center"
                    value={values.leucocitos ?? ''}
                    onChange={(e) => setField('leucocitos', e.target.value)}
                  />
                </div>
                <div className="col-span-7 grid grid-cols-12 text-[10px] leading-tight text-slate-700">
                  <span className="col-span-5">Adultos</span>
                  <span className="col-span-7">5.000 - 10.000 mm³</span>
                  <span className="col-span-5">Niños hasta 2 años</span>
                  <span className="col-span-7">6.200 - 17.000 mm³</span>
                </div>
              </div>

              {/* Hemoglobina */}
              <div className="grid grid-cols-12 items-center border-b border-slate-700 px-2.5 py-1">
                <label className="col-span-3 font-medium">Hemoglobina</label>
                <div className="col-span-2 pr-2">
                  <input
                    type="text"
                    className="exam-input text-center"
                    value={values.hemoglobina ?? ''}
                    onChange={(e) => setField('hemoglobina', e.target.value)}
                  />
                </div>
                <div className="col-span-7 grid grid-cols-12 text-[10px] leading-tight text-slate-700">
                  <span className="col-span-5">Hombres</span>
                  <span className="col-span-7">14 - 18 gr./dl</span>
                  <span className="col-span-5">Mujeres</span>
                  <span className="col-span-7">12 - 16 gr./dl</span>
                  <span className="col-span-5">Niños</span>
                  <span className="col-span-7">11 - 16 gr./dl</span>
                </div>
              </div>

              {/* Hematocrito */}
              <div className="grid grid-cols-12 items-center px-2.5 py-1">
                <label className="col-span-3 font-medium">Hematocrito</label>
                <div className="col-span-2 pr-2">
                  <input
                    type="text"
                    className="exam-input text-center"
                    value={values.hematocrito ?? ''}
                    onChange={(e) => handleHematocritoChange(e.target.value)}
                  />
                </div>
                <div className="col-span-7 grid grid-cols-12 text-[10px] leading-tight text-slate-700">
                  <span className="col-span-5">Hombres</span>
                  <span className="col-span-7">42 - 52 %</span>
                  <span className="col-span-5">Mujeres</span>
                  <span className="col-span-7">37 - 47 %</span>
                </div>
              </div>
            </div>

            {/* Recuadro 2: Plaquetas y Reticulocitos */}
            <div className="exam-box py-1.5 space-y-0.5">
              <div className="grid grid-cols-12 items-center">
                <label className="col-span-3 font-medium">Plaquetas</label>
                <div className="col-span-3 pr-3">
                  <input
                    type="text"
                    className="exam-input text-center"
                    value={values.plaquetas ?? ''}
                    onChange={(e) => setField('plaquetas', e.target.value)}
                  />
                </div>
                <span className="col-span-6 text-[10px] text-slate-700">150.000 - 300.000 mm³</span>
              </div>
              <div className="grid grid-cols-12 items-center">
                <label className="col-span-3 font-medium">Reticulocitos</label>
                <div className="col-span-3 pr-3">
                  <input
                    type="text"
                    className="exam-input text-center"
                    value={values.reticulocitos ?? ''}
                    onChange={(e) => setField('reticulocitos', e.target.value)}
                  />
                </div>
                <span className="col-span-6 text-[10px] text-slate-700">0,2 - 2 %</span>
              </div>
            </div>

            {/* Recuadro 3 y 4: Fórmula Leucocitaria + VCM / VES / Grupo y Factor */}
            <div className="grid grid-cols-12 gap-2">
              <div className="col-span-5 exam-box py-1.5">
                <h4 className="text-[10px] font-bold uppercase text-slate-800 mb-1">FÓRMULA LEUCOCITARIA</h4>
                {[
                  { label: 'Mielocitos', name: 'mielocitos', ref: '' },
                  { label: 'Metamielocitos', name: 'metamielocitos', ref: '' },
                  { label: 'Cayados', name: 'cayados', ref: '0 - 1 %' },
                  { label: 'Segmentados', name: 'segmentados', ref: '60 - 70 %' },
                  { label: 'Linfocitos', name: 'linfocitos', ref: '20 - 30 %' },
                  { label: 'Monocitos', name: 'monocitos', ref: '4 - 6 %' },
                  { label: 'Eosinófilos', name: 'eosinofilos', ref: '0 - 4 %' },
                  { label: 'Basófilos', name: 'basofilos', ref: '0 - 2 %' },
                ].map((item) => (
                  <div key={item.name} className="grid grid-cols-12 items-center gap-1 py-0.5">
                    <label className="col-span-5 text-[10px]">{item.label}</label>
                    <div className="col-span-4 flex items-center gap-0.5">
                      <input
                        type="text"
                        className="exam-input text-center"
                        value={values[item.name] ?? ''}
                        onChange={(e) => setField(item.name, e.target.value)}
                      />
                      <span className="text-[10px]">%</span>
                    </div>
                    <span className="col-span-3 text-[9.5px] text-slate-600 text-right">{item.ref}</span>
                  </div>
                ))}
              </div>

              <div className="col-span-7 exam-box py-1.5 space-y-1">
                <div className="grid grid-cols-12 items-center gap-1">
                  <label className="col-span-4 font-medium">VCM</label>
                  <div className="col-span-4">
                    <input
                      type="text"
                      className="exam-input text-center"
                      value={values.vcm ?? ''}
                      onChange={(e) => setField('vcm', e.target.value)}
                    />
                  </div>
                  <span className="col-span-4 text-[10px] text-slate-700 text-right">82 - 96 u³</span>
                </div>

                <div className="grid grid-cols-12 items-center gap-1">
                  <label className="col-span-4 font-medium">V.E.S. 1° hora</label>
                  <div className="col-span-3">
                    <input
                      type="text"
                      className="exam-input text-center"
                      value={values.ves1 ?? ''}
                      onChange={(e) => handleVesChange('ves1', e.target.value)}
                    />
                  </div>
                  <div className="col-span-5 text-[9px] leading-tight text-slate-700 text-right">
                    <div>Hombres: hasta 15mm/h</div>
                    <div>Mujeres: hasta 20mm/h</div>
                  </div>
                </div>

                <div className="grid grid-cols-12 items-center gap-1">
                  <label className="col-span-4 font-medium">V.E.S. 2° hora</label>
                  <div className="col-span-4">
                    <input
                      type="text"
                      className="exam-input text-center"
                      value={values.ves2 ?? ''}
                      onChange={(e) => handleVesChange('ves2', e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-12 items-center gap-1">
                  <label className="col-span-4 font-medium">IK</label>
                  <div className="col-span-4">
                    <input
                      type="text"
                      className="exam-input text-center font-bold text-sky-900"
                      value={values.ik ?? ''}
                      onChange={(e) => setField('ik', e.target.value)}
                    />
                  </div>
                </div>

                <div className="pt-1.5 border-t border-slate-200">
                  <h4 className="text-[10px] font-bold uppercase text-slate-800 mb-1">GRUPO Y FACTOR</h4>
                  <div className="grid grid-cols-12 items-center gap-1 py-0.5">
                    <label className="col-span-5">Grupo Sanguíneo</label>
                    <div className="col-span-7">
                      <input
                        type="text"
                        className="exam-input text-center font-bold"
                        value={values.grupo_sanguineo ?? ''}
                        onChange={(e) => setField('grupo_sanguineo', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-12 items-center gap-1 py-0.5">
                    <label className="col-span-5">Factor Rh</label>
                    <div className="col-span-7">
                      <input
                        type="text"
                        className="exam-input text-center font-bold"
                        value={values.factor_rh ?? ''}
                        onChange={(e) => setField('factor_rh', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Parte inferior: Coagulograma */}
            <div className="space-y-0.5 pt-1">
              <div className="grid grid-cols-12 items-center gap-2">
                <label className="col-span-4 font-medium">Tiempo de Sangría</label>
                <div className="col-span-3">
                  <input type="text" className="exam-input text-center" value={values.tiempo_sangria ?? ''} onChange={(e) => setField('tiempo_sangria', e.target.value)} />
                </div>
                <span className="col-span-5 text-[10px] text-slate-700">1 - 3 min</span>
              </div>

              <div className="grid grid-cols-12 items-center gap-2">
                <label className="col-span-4 font-medium">Tiempo de coagulación</label>
                <div className="col-span-3">
                  <input type="text" className="exam-input text-center" value={values.tiempo_coagulacion ?? ''} onChange={(e) => setField('tiempo_coagulacion', e.target.value)} />
                </div>
                <span className="col-span-5 text-[10px] text-slate-700">5 - 10 min</span>
              </div>

              <div className="grid grid-cols-12 items-center gap-2">
                <label className="col-span-4 font-medium">Tiempo de Protrombina</label>
                <div className="col-span-2">
                  <input type="text" className="exam-input text-center" value={values.tiempo_protrombina ?? ''} onChange={(e) => setField('tiempo_protrombina', e.target.value)} />
                </div>
                <span className="col-span-2 text-[10px] text-slate-700">Hasta 13 seg.</span>
                <div className="col-span-2 flex items-center gap-1">
                  <span className="text-[10px] font-semibold">INR:</span>
                  <input type="text" className="exam-input text-center" value={values.inr ?? ''} onChange={(e) => setField('inr', e.target.value)} />
                </div>
                <div className="col-span-2 flex items-center gap-1">
                  <span className="text-[10px] font-semibold">ISI:</span>
                  <input type="text" className="exam-input text-center" value={values.isi ?? ''} onChange={(e) => setField('isi', e.target.value)} />
                </div>
              </div>

              <div className="grid grid-cols-12 items-center gap-2">
                <label className="col-span-4 font-medium">Porcentaje de actividad</label>
                <div className="col-span-3">
                  <input type="text" className="exam-input text-center" value={values.porcentaje_actividad ?? ''} onChange={(e) => setField('porcentaje_actividad', e.target.value)} />
                </div>
                <span className="col-span-5 text-[10px] text-slate-700">85 - 100 %</span>
              </div>

              <div className="grid grid-cols-12 items-center gap-2">
                <label className="col-span-4 font-medium">APTT</label>
                <div className="col-span-3">
                  <input type="text" className="exam-input text-center" value={values.aptt ?? ''} onChange={(e) => setField('aptt', e.target.value)} />
                </div>
                <span className="col-span-5 text-[10px] text-slate-700">30 - 40 seg.</span>
              </div>

              <div className="grid grid-cols-12 items-center gap-2 pt-1">
                <label className="col-span-2 font-semibold">Serie Roja:</label>
                <div className="col-span-10">
                  <input type="text" className="exam-input" value={values.serie_roja ?? ''} onChange={(e) => setField('serie_roja', e.target.value)} />
                </div>
              </div>

              <div className="grid grid-cols-12 items-center gap-2">
                <label className="col-span-2 font-semibold">Serie Blanca:</label>
                <div className="col-span-10">
                  <input type="text" className="exam-input" value={values.serie_blanca ?? ''} onChange={(e) => setField('serie_blanca', e.target.value)} />
                </div>
              </div>
            </div>
          </div>
        );
      }}
    </ExamFormWrapper>
  );
}
