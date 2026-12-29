import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  FlaskConical,
  FileSpreadsheet,
  Settings,
} from 'lucide-react';
import { api } from './api';
import type { ExamType, LaboratorioConfig, Paciente } from './types';
import { DashboardPage } from './pages/DashboardPage';
import { ExamenesPage } from './pages/ExamenesPage';
import { ReportesPage } from './pages/ReportesPage';
import { ConfiguracionPage } from './pages/ConfiguracionPage';

type View = 'examenes' | 'dashboard' | 'reportes' | 'config';

const DEFAULT_LAB: LaboratorioConfig = {
  id: 1,
  nombre: 'LABORATORIO CLÍNICO "ISRAEL"',
  subtitulo: 'Análisis Clínicos y Bacteriológicos',
  direccion: 'Av. Aroma Nº 383 esq. 25 de Mayo',
  telefonos: 'Telf. 4252474 • Emergencias: 4245537 • Cel. 62608447 / 70374276',
  ciudad: 'Cochabamba - Bolivia',
  papel_ancho_mm: 165,
  papel_alto_mm: 216,
  orientacion: 'portrait',
  moneda: 'Bs.',
};

function createEmptyPaciente(): Paciente {
  return {
    id: 0,
    codigo: '',
    nombre: '',
    apellido: '',
    apellido_m: '',
    edad: '',
    telefono: '',
    medico: '',
    fecha: new Date().toISOString().slice(0, 10),
    cuenta: 0,
    porcentaje: 0,
    saldo_medico: 0,
    saldo_lab: 0,
  };
}

export default function App() {
  // Inicia directamente en la interfaz de Exámenes (sin pantalla separada de registro)
  const [view, setView] = useState<View>('examenes');
  const [lab, setLab] = useState<LaboratorioConfig>(DEFAULT_LAB);
  const [activePaciente, setActivePaciente] = useState<Paciente>(createEmptyPaciente);
  const [activeExam, setActiveExam] = useState<ExamType>('orina');

  useEffect(() => {
    api.getLaboratorio().then(setLab).catch(() => {});
  }, []);

  const loadPatientById = async (id: number) => {
    const full = await api.getPaciente(id);
    setActivePaciente(full);
  };

  const handleOpenPaciente = async (paciente: Paciente, exam: ExamType = 'orina') => {
    await loadPatientById(paciente.id);
    setActiveExam(exam);
    setView('examenes');
  };

  const handleStartNewPatient = () => {
    setActivePaciente(createEmptyPaciente());
    setView('examenes');
  };

  const handleChangePaciente = (patch: Partial<Paciente>) => {
    setActivePaciente((prev) => ({ ...prev, ...patch }));
  };

  const handlePatientPersisted = async (saved: Paciente) => {
    const full = await api.getPaciente(saved.id);
    setActivePaciente(full);
  };

  const navItems: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'examenes', label: 'Exámenes', icon: FlaskConical },
    { id: 'reportes', label: 'Historial / Reportes', icon: FileSpreadsheet },
    { id: 'dashboard', label: 'Resumen', icon: LayoutDashboard },
    { id: 'config', label: 'Configuración', icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Sidebar (oculto al imprimir) */}
      <aside className="no-print flex w-56 shrink-0 flex-col border-r border-slate-200 bg-slate-900 text-slate-200">
        <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-4">
          <img
            src="/logo.png"
            alt="Logo"
            className="h-9 w-9 rounded-lg bg-white p-0.5 object-contain"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">{lab.nombre}</p>
            <p className="truncate text-[10px] text-sky-400">Medio Oficio • Rápido</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 p-3 text-xs">
          <span className="block text-[10px] uppercase tracking-wider text-slate-400">
            {activePaciente.id > 0 ? `Paciente #${activePaciente.id}` : 'Nuevo Paciente'}
          </span>
          <p className="mt-0.5 truncate font-semibold text-white">
            {[activePaciente.nombre, activePaciente.apellido].filter(Boolean).join(' ') || 'Sin nombre aún'}
          </p>
        </div>
      </aside>

      {/* Contenido Principal */}
      <main className="flex-1 p-5 overflow-x-hidden">
        {view === 'examenes' && (
          <ExamenesPage
            lab={lab}
            paciente={activePaciente}
            activeExam={activeExam}
            onSelectExam={setActiveExam}
            onChangePaciente={handleChangePaciente}
            onPatientPersisted={handlePatientPersisted}
            onLoadPatientById={loadPatientById}
            onStartNewPatient={handleStartNewPatient}
            onExamSaved={() => {
              if (activePaciente.id > 0) loadPatientById(activePaciente.id);
            }}
          />
        )}

        {view === 'dashboard' && (
          <DashboardPage
            lab={lab}
            onNewPaciente={handleStartNewPatient}
            onOpenReportes={() => setView('reportes')}
            onSelectPaciente={handleOpenPaciente}
          />
        )}

        {view === 'reportes' && (
          <ReportesPage
            lab={lab}
            onSelectPaciente={handleOpenPaciente}
            onEditPaciente={(p) => handleOpenPaciente(p, 'orina')}
          />
        )}

        {view === 'config' && <ConfiguracionPage lab={lab} onUpdated={setLab} />}
      </main>
    </div>
  );
}
