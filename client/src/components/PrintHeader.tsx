import type { LaboratorioConfig, Paciente } from '../types';

interface Props {
  lab: LaboratorioConfig;
  paciente: Paciente;
  onChangePaciente?: (patch: Partial<Paciente>) => void;
  medicos?: string[];
  tituloExamen: string;
  hidePatientMeta?: boolean;
}

function formatDate(iso: string): string {
  if (!iso) return '—';
  const parts = iso.split('-');
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
  return iso;
}

export function PrintHeader({
  lab,
  paciente,
  onChangePaciente,
  medicos = [],
  tituloExamen,
  hidePatientMeta = false,
}: Props) {
  const nombreCompleto = [paciente.nombre, paciente.apellido, paciente.apellido_m]
    .filter(Boolean)
    .join(' ');

  const editable = Boolean(onChangePaciente);

  return (
    <div className="mb-2.5">
      {/* Cabecera estilo Laboratorio Clínico Israel */}
      <div className="flex items-center justify-between pb-1.5">
        <div className="text-center flex-1 pr-2">
          <h1 className="text-base font-extrabold tracking-wide text-slate-900 leading-tight uppercase">
            {lab.nombre}
          </h1>
          <p className="text-[10px] font-semibold text-slate-700 mt-0.5">{lab.direccion}</p>
          <p className="text-[10px] font-semibold text-slate-700">{lab.telefonos}</p>
          <p className="text-[10px] font-semibold text-slate-700">{lab.ciudad}</p>
        </div>
        <div className="shrink-0 rounded-xl border border-slate-700 p-1 bg-white">
          <img
            src="/logo.png"
            alt="Logo Laboratorio"
            className="h-14 w-14 object-contain"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>
      </div>

      {/* Recuadros redondeados de Paciente y Código (editables en pantalla, limpios al imprimir) */}
      {!hidePatientMeta && (
        <div className="mt-1 grid grid-cols-12 gap-2 text-[11px]">
          <div className="col-span-9 exam-box grid grid-cols-12 gap-x-2 gap-y-1 py-1.5">
            {/* Nombre completo: inputs separados en pantalla, texto unido al imprimir */}
            <div className="col-span-8 flex items-center gap-1">
              <span className="font-semibold text-slate-700 whitespace-nowrap">Paciente:</span>
              {editable ? (
                <>
                  <div className="no-print grid grid-cols-3 gap-1 flex-1">
                    <input
                      type="text"
                      placeholder="Nombre *"
                      className="exam-input font-bold uppercase"
                      value={paciente.nombre}
                      onChange={(e) => onChangePaciente?.({ nombre: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="Ap. Paterno *"
                      className="exam-input font-bold uppercase"
                      value={paciente.apellido}
                      onChange={(e) => onChangePaciente?.({ apellido: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="Ap. Materno"
                      className="exam-input font-bold uppercase"
                      value={paciente.apellido_m}
                      onChange={(e) => onChangePaciente?.({ apellido_m: e.target.value })}
                    />
                  </div>
                  <span className="hidden print:inline font-bold text-slate-900 uppercase border-b border-dotted border-slate-500 pb-0.5 flex-1">
                    {nombreCompleto || '—'}
                  </span>
                </>
              ) : (
                <span className="font-bold text-slate-900 uppercase border-b border-dotted border-slate-500 pb-0.5">
                  {nombreCompleto}
                </span>
              )}
            </div>

            {/* Fecha */}
            <div className="col-span-4 flex items-center gap-1">
              <span className="font-semibold text-slate-700 whitespace-nowrap">Fecha:</span>
              {editable ? (
                <>
                  <input
                    type="date"
                    className="no-print exam-input font-bold text-[10.5px]"
                    value={paciente.fecha}
                    onChange={(e) => onChangePaciente?.({ fecha: e.target.value })}
                  />
                  <span className="hidden print:inline font-bold text-slate-900">
                    {formatDate(paciente.fecha)}
                  </span>
                </>
              ) : (
                <span className="font-bold text-slate-900">{formatDate(paciente.fecha)}</span>
              )}
            </div>

            {/* Médico Solicitante */}
            <div className="col-span-8 flex items-center gap-1">
              <span className="font-semibold text-slate-700 whitespace-nowrap">Médico:</span>
              {editable ? (
                <>
                  <input
                    type="text"
                    list="medicos-header-list"
                    placeholder="Médico solicitante (o Particular)"
                    className="no-print exam-input font-semibold"
                    value={paciente.medico}
                    onChange={(e) => onChangePaciente?.({ medico: e.target.value })}
                  />
                  <datalist id="medicos-header-list">
                    {medicos.map((m) => (
                      <option key={m} value={m} />
                    ))}
                  </datalist>
                  <span className="hidden print:inline font-bold text-slate-900">
                    {paciente.medico || 'Particular'}
                  </span>
                </>
              ) : (
                <span className="font-bold text-slate-900">{paciente.medico || 'Particular'}</span>
              )}
            </div>

            {/* Edad */}
            <div className="col-span-4 flex items-center gap-1">
              <span className="font-semibold text-slate-700 whitespace-nowrap">Edad:</span>
              {editable ? (
                <input
                  type="text"
                  placeholder="Ej. 35 años"
                  className="exam-input font-bold"
                  value={paciente.edad}
                  onChange={(e) => onChangePaciente?.({ edad: e.target.value })}
                />
              ) : (
                <span className="font-bold text-slate-900">{paciente.edad || '—'}</span>
              )}
            </div>
          </div>

          {/* Código */}
          <div className="col-span-3 exam-box flex flex-col items-center justify-center px-2">
            <span className="text-[10px] font-semibold text-slate-600">Cod.</span>
            {editable ? (
              <input
                type="text"
                placeholder="Nº"
                className="exam-input text-center text-sm font-extrabold text-slate-900"
                value={paciente.codigo}
                onChange={(e) => onChangePaciente?.({ codigo: e.target.value })}
              />
            ) : (
              <span className="text-sm font-extrabold text-slate-900">
                {paciente.codigo || paciente.id}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Título centrado y subrayado del examen */}
      <div className="mt-2 text-center">
        <span className="inline-block border-b border-slate-900 px-3 text-xs font-extrabold uppercase tracking-wider text-slate-900">
          {tituloExamen}
        </span>
      </div>
    </div>
  );
}
