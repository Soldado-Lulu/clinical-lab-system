import type { ExamType, Paciente } from '../types';

export interface FieldStyle {
  color?: string;
  fontSize?: number;
  bold?: boolean;
}

export interface DraftExamData {
  values: Record<string, string>;
  styles: Record<string, FieldStyle>;
  dirty: boolean;
}

export type ExamDraftMap = Partial<Record<ExamType, DraftExamData>>;

export interface DraftSession {
  paciente: Paciente;
  loadedIdentity: { id: number; fullName: string };
  activeExam: ExamType;
  exams: ExamDraftMap;
}

const STORAGE_KEY = 'lab_israel_draft_session_v1';

export function loadDraftSession(): DraftSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DraftSession;
    if (!parsed || !parsed.paciente) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveDraftSession(session: DraftSession): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignorar si localStorage está lleno o bloqueado
  }
}

export function clearDraftSession(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignorar
  }
}
