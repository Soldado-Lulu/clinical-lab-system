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
  const hoy = new Date().toLocaleDateString('es-BO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const nombreCompleto = [paciente.nombre, paciente.apellido, paciente.apellido_m]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="mb-3">
      {/* Cabecera del Laboratorio */}
      <div className="flex items-center justify-between border-b-2 border-sky-800 pb-2">
        <div className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt="Logo Laboratorio"
            className="h-14 w-14 object-contain"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
          <div>
            <h1 className="text-lg font-extrabold tracking-wide text-sky-900 leading-tight">
              {lab.nombre}
            </h1>
            {lab.subtitulo && (
              <p className="text-[11px] font-medium text-sky-700">{lab.subtitulo}</p>
            )}
            <p className="text-[10px] text-slate-600 mt-0.5">
              {[lab.direccion, lab.telefonos, lab.ciudad].filter(Boolean).join(' • ')}
            </p>
          </div>
        </div>
        <div className="text-right">
          <span className="inline-block rounded bg-sky-900 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            {tituloExamen}
          </span>
          <p className="mt-1 text-[10px] text-slate-500">Impresión: {hoy}</p>
        </div>
      </div>

      {/* Datos del Paciente */}
      {!hidePatientMeta && (
        <div className="mt-2 grid grid-cols-12 gap-x-3 gap-y-1 rounded border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-[11px]">
          <div className="col-span-6">
            <span className="font-semibold text-slate-500">Paciente: </span>
            <span className="font-bold text-slate-900 uppercase">{nombreCompleto}</span>
          </div>
          <div className="col-span-2">
            <span className="font-semibold text-slate-500">Edad: </span>
            <span className="font-semibold text-slate-900">{paciente.edad || '—'}</span>
          </div>
          <div className="col-span-2">
            <span className="font-semibold text-slate-500">Código: </span>
            <span className="font-semibold text-slate-900">{paciente.codigo || `#${paciente.id}`}</span>
          </div>
          <div className="col-span-2 text-right">
            <span className="font-semibold text-slate-500">Fecha: </span>
            <span className="font-semibold text-slate-900">{formatDate(paciente.fecha)}</span>
          </div>
          <div className="col-span-12">
            <span className="font-semibold text-slate-500">Médico Solicitante: </span>
            <span className="font-semibold text-slate-900">{paciente.medico || 'Particular'}</span>
          </div>
        </div>
      )}
    </div>
  );
}
