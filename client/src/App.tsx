import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  UserPlus,
  FlaskConical,
  FileSpreadsheet,
  Settings,
} from 'lucide-react';
import { api } from './api';
import type { ExamType, LaboratorioConfig, Paciente } from './types';
import { DashboardPage } from './pages/DashboardPage';
import { RegistroPage } from './pages/RegistroPage';
import { ExamenesPage } from './pages/ExamenesPage';
import { ReportesPage } from './pages/ReportesPage';
import { ConfiguracionPage } from './pages/ConfiguracionPage';

type View = 'dashboard' | 'registro' | 'examenes' | 'reportes' | 'config';

const DEFAULT_LAB: LaboratorioConfig = {
  id: 1,
  nombre: 'LABORATORIO CLÍNICO',
  subtitulo: 'Análisis Clínicos y Bacteriológicos',
  direccion: 'Av. Aroma Nº 383 esq. 25 de Mayo',
  telefonos: 'Cel. 62608447 - Cel. 70374276',
  ciudad: 'Cochabamba - Bolivia',
  papel_ancho_mm: 216,
  papel_alto_mm: 165,
  orientacion: 'landscape',
  moneda: 'Bs.',
};

export default function App() {
  const [view, setView] = useState<View>('dashboard');
  const [lab, setLab] = useState<LaboratorioConfig>(DEFAULT_LAB);
  const [activePaciente, setActivePaciente] = useState<Paciente | null>(null);
  const [editingPaciente, setEditingPaciente] = useState<Paciente | null>(null);
  const [activeExam, setActiveExam] = useState<ExamType>('orina');

  useEffect(() => {
    api.getLaboratorio().then(setLab).catch(() => {});
  }, []);

  const refreshActivePaciente = async (id: number) => {
    const updated = await api.getPaciente(id);
    setActivePaciente(updated);
  };

  const handleOpenPaciente = async (paciente: Paciente, exam: ExamType = 'orina') => {
    const full = await api.getPaciente(paciente.id);
    setActivePaciente(full);
    setActiveExam(exam);
    setView('examenes');
  };

  const handlePacienteSaved = async (paciente: Paciente) => {
    setEditingPaciente(null);
    const full = await api.getPaciente(paciente.id);
    setActivePaciente(full);
    setActiveExam('orina');
    setView('examenes');
  };

  const navItems: { id: View; label: string; icon: typeof LayoutDashboard; disabled?: boolean }[] = [
    { id: 'dashboard', label: 'Inicio', icon: LayoutDashboard },
    { id: 'registro', label: 'Nuevo Paciente', icon: UserPlus },
    { id: 'examenes', label: 'Exámenes', icon: FlaskConical, disabled: !activePaciente },
    { id: 'reportes', label: 'Historial / Reportes', icon: FileSpreadsheet },
    { id: 'config', label: 'Configuración', icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Sidebar (oculto al imprimir) */}
      <aside className="no-print flex w-60 shrink-0 flex-col border-r border-slate-200 bg-slate-900 text-slate-200">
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
            <p className="truncate text-sm font-bold text-white">{lab.nombre}</p>
            <p className="truncate text-[11px] text-sky-400">Medio Oficio • Rápido</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                disabled={item.disabled}
                onClick={() => {
                  if (item.id === 'registro') setEditingPaciente(null);
                  setView(item.id);
                }}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-600 text-white'
                    : item.disabled
                      ? 'text-slate-600 cursor-not-allowed'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {activePaciente && (
          <div className="border-t border-slate-800 p-3 text-xs">
            <span className="block text-[10px] uppercase tracking-wider text-slate-400">Paciente Activo</span>
            <p className="mt-0.5 truncate font-semibold text-white">
              {[activePaciente.nombre, activePaciente.apellido].filter(Boolean).join(' ')}
            </p>
          </div>
        )}
      </aside>

      {/* Contenido Principal */}
      <main className="flex-1 p-6 overflow-x-hidden">
        {view === 'dashboard' && (
          <DashboardPage
            lab={lab}
            onNewPaciente={() => {
              setEditingPaciente(null);
              setView('registro');
            }}
            onOpenReportes={() => setView('reportes')}
            onSelectPaciente={handleOpenPaciente}
          />
        )}

        {view === 'registro' && (
          <RegistroPage
            lab={lab}
            editingPaciente={editingPaciente}
            onSaved={handlePacienteSaved}
            onCancelEdit={() => setEditingPaciente(null)}
          />
        )}

        {view === 'examenes' && activePaciente && (
          <ExamenesPage
            lab={lab}
            paciente={activePaciente}
            activeExam={activeExam}
            onSelectExam={setActiveExam}
            onEditPaciente={(p) => {
              setEditingPaciente(p);
              setView('registro');
            }}
            onExamSaved={() => refreshActivePaciente(activePaciente.id)}
          />
        )}

        {view === 'reportes' && (
          <ReportesPage
            lab={lab}
            onSelectPaciente={handleOpenPaciente}
            onEditPaciente={(p) => {
              setEditingPaciente(p);
              setView('registro');
            }}
          />
        )}

        {view === 'config' && <ConfiguracionPage lab={lab} onUpdated={setLab} />}
      </main>
    </div>
  );
}
