import type { LaboratorioConfig, Paciente } from '../types';

interface Props {
  lab: LaboratorioConfig;
  paciente: Paciente;
  tituloExamen: string;
  hidePatientMeta?: boolean;
}

function formatDate(iso: string): string {
  if (!iso) return '—';
  const parts = iso.split('-');
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
  return iso;
}

export function PrintHeader({ lab, paciente, tituloExamen, hidePatientMeta = false }: Props) {
  const nombreCompleto = [paciente.nombre, paciente.apellido, paciente.apellido_m]
    .filter(Boolean)
    .join(' ');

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

      {/* Recuadros redondeados de Paciente y Código (fiel a las imágenes) */}
      {!hidePatientMeta && (
        <div className="mt-1 grid grid-cols-12 gap-2 text-[11px]">
          <div className="col-span-9 exam-box grid grid-cols-12 gap-x-2 gap-y-0.5 py-1.5">
            <div className="col-span-8 truncate">
              <span className="font-semibold text-slate-700">Nombre del paciente: </span>
              <span className="font-bold text-slate-900 uppercase border-b border-dotted border-slate-500 pb-0.5">
                {nombreCompleto}
              </span>
            </div>
            <div className="col-span-4 truncate">
              <span className="font-semibold text-slate-700">Fecha: </span>
              <span className="font-bold text-slate-900 border-b border-dotted border-slate-500 pb-0.5">
                {formatDate(paciente.fecha)}
              </span>
            </div>
            <div className="col-span-8 truncate">
              <span className="font-semibold text-slate-700">Médico Solicitante: </span>
              <span className="font-bold text-slate-900 border-b border-dotted border-slate-500 pb-0.5">
                {paciente.medico || 'Particular'}
              </span>
            </div>
            <div className="col-span-4 truncate">
              <span className="font-semibold text-slate-700">Edad: </span>
              <span className="font-bold text-slate-900 border-b border-dotted border-slate-500 pb-0.5">
                {paciente.edad || '—'}
              </span>
            </div>
          </div>

          <div className="col-span-3 exam-box flex items-center justify-center">
            <span className="font-semibold text-slate-700 mr-1.5">Cod.</span>
            <span className="text-sm font-extrabold text-slate-900">
              {paciente.codigo || paciente.id}
            </span>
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
