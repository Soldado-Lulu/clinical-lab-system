import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  FlaskConical,
  FileSpreadsheet,
  Settings,
} from 'lucide-react';
import { api } from './api';
import type { ExamType, LaboratorioConfig, Paciente } from './types';
import {
  clearDraftSession,
  loadDraftSession,
  saveDraftSession,
  type DraftExamData,
  type ExamDraftMap,
} from './utils/draftStorage';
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

function getFullNameKey(p: Pick<Paciente, 'nombre' | 'apellido' | 'apellido_m'>): string {
  return `${(p.nombre || '').trim()} ${(p.apellido || '').trim()} ${(p.apellido_m || '').trim()}`.toLowerCase();
}

export default function App() {
  const initialDraft = loadDraftSession();

  const [view, setView] = useState<View>('examenes');
  const [lab, setLab] = useState<LaboratorioConfig>(DEFAULT_LAB);
  const [activePaciente, setActivePaciente] = useState<Paciente>(
    () => initialDraft?.paciente ?? createEmptyPaciente()
  );
  const [loadedIdentity, setLoadedIdentity] = useState<{ id: number; fullName: string }>(
    () => initialDraft?.loadedIdentity ?? { id: 0, fullName: '' }
  );
  const [activeExam, setActiveExam] = useState<ExamType>(() => initialDraft?.activeExam ?? 'orina');
  const [examDrafts, setExamDrafts] = useState<ExamDraftMap>(() => initialDraft?.exams ?? {});

  useEffect(() => {
    api.getLaboratorio().then(setLab).catch(() => {});
  }, []);

  // Guardar automáticamente la sesión en caché local (localStorage) ante cualquier cambio
  useEffect(() => {
    saveDraftSession({
      paciente: activePaciente,
      loadedIdentity,
      activeExam,
      exams: examDrafts,
    });
  }, [activePaciente, loadedIdentity, activeExam, examDrafts]);

  const loadPatientById = async (id: number) => {
    const full = await api.getPaciente(id);
    setActivePaciente(full);
    setLoadedIdentity({ id: full.id, fullName: getFullNameKey(full) });
    // Al cargar otro paciente existente desde BD, limpiar borradores de la sesión anterior
    setExamDrafts({});
  };

  const handleOpenPaciente = async (paciente: Paciente, exam: ExamType = 'orina') => {
    await loadPatientById(paciente.id);
    setActiveExam(exam);
    setView('examenes');
  };

  const handleStartNewPatient = (keepCurrentExamDraft = false) => {
    const empty = createEmptyPaciente();
    setActivePaciente(empty);
    setLoadedIdentity({ id: 0, fullName: '' });
    if (keepCurrentExamDraft) {
      setExamDrafts((prev) => {
        const current = prev[activeExam];
        return current ? { [activeExam]: { ...current, dirty: true } } : {};
      });
    } else {
      clearDraftSession();
      setExamDrafts({});
    }
    setView('examenes');
  };

  const handleChangePaciente = (patch: Partial<Paciente>) => {
    setActivePaciente((prev) => ({ ...prev, ...patch }));
  };

  const handleUpdateExamDraft = (tipo: ExamType, draft: DraftExamData) => {
    setExamDrafts((prev) => ({ ...prev, [tipo]: draft }));
  };

  const handlePatientPersisted = async (saved: Paciente, savedExamTypes: ExamType[]) => {
    const full = await api.getPaciente(saved.id);
    setActivePaciente(full);
    setLoadedIdentity({ id: full.id, fullName: getFullNameKey(full) });
    // Marcar los exámenes guardados como no-dirty pero mantenerlos en caché de lectura rápida
    setExamDrafts((prev) => {
      const next: ExamDraftMap = { ...prev };
      for (const t of savedExamTypes) {
        if (next[t]) {
          next[t] = { ...next[t]!, dirty: false };
        }
      }
      return next;
    });
  };

  const navItems: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'examenes', label: 'Exámenes', icon: FlaskConical },
    { id: 'reportes', label: 'Historial / Reportes', icon: FileSpreadsheet },
    { id: 'dashboard', label: 'Resumen', icon: LayoutDashboard },
    { id: 'config', label: 'Configuración', icon: Settings },
  ];

  const dirtyCount = Object.values(examDrafts).filter((d) => d?.dirty).length;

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

        <div className="border-t border-slate-800 p-3 text-xs space-y-1">
          <span className="block text-[10px] uppercase tracking-wider text-slate-400">
            {activePaciente.id > 0 ? `Paciente #${activePaciente.id}` : 'Nuevo Paciente'}
          </span>
          <p className="truncate font-semibold text-white">
            {[activePaciente.nombre, activePaciente.apellido].filter(Boolean).join(' ') || 'Sin nombre aún'}
          </p>
          {dirtyCount > 0 && (
            <span className="inline-block rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
              {dirtyCount} {dirtyCount === 1 ? 'examen en caché' : 'exámenes en caché'}
            </span>
          )}
        </div>
      </aside>

      {/* Contenido Principal */}
      <main className="flex-1 p-5 overflow-x-hidden">
        {view === 'examenes' && (
          <ExamenesPage
            lab={lab}
            paciente={activePaciente}
            loadedIdentity={loadedIdentity}
            examDrafts={examDrafts}
            activeExam={activeExam}
            onSelectExam={setActiveExam}
            onChangePaciente={handleChangePaciente}
            onUpdateExamDraft={handleUpdateExamDraft}
            onPatientPersisted={handlePatientPersisted}
            onLoadPatientById={loadPatientById}
            onStartNewPatient={handleStartNewPatient}
            onExamSaved={() => {
              if (activePaciente.id > 0) api.getPaciente(activePaciente.id).then(setActivePaciente).catch(() => {});
            }}
          />
        )}

        {view === 'dashboard' && (
          <DashboardPage
            lab={lab}
            onNewPaciente={() => handleStartNewPatient(false)}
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
