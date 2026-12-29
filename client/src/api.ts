import type { DashboardStats, ExamType, LaboratorioConfig, Paciente, PacientesResponse } from './types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `Error ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getLaboratorio: () => request<LaboratorioConfig>('/api/laboratorio'),
  updateLaboratorio: (data: Partial<LaboratorioConfig>) =>
    request<LaboratorioConfig>('/api/laboratorio', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  getStats: () => request<DashboardStats>('/api/pacientes/stats'),
  getMedicos: () => request<string[]>('/api/pacientes/medicos'),
  getGestiones: () => request<string[]>('/api/pacientes/gestiones'),

  getPacientes: (params: {
    page?: number;
    limit?: number;
    medico?: string;
    q?: string;
    desde?: string;
    hasta?: string;
    gestion?: string;
    mes?: string;
  }) => {
    const qs = new URLSearchParams();
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    if (params.medico) qs.set('medico', params.medico);
    if (params.q) qs.set('q', params.q);
    if (params.desde) qs.set('desde', params.desde);
    if (params.hasta) qs.set('hasta', params.hasta);
    if (params.gestion) qs.set('gestion', params.gestion);
    if (params.mes) qs.set('mes', params.mes);
    return request<PacientesResponse>(`/api/pacientes?${qs.toString()}`);
  },

  getPaciente: (id: number) => request<Paciente>(`/api/pacientes/${id}`),
  createPaciente: (data: Partial<Paciente>) =>
    request<Paciente>('/api/pacientes', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updatePaciente: (id: number, data: Partial<Paciente>) =>
    request<Paciente>(`/api/pacientes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deletePaciente: (id: number) =>
    request<{ ok: boolean }>(`/api/pacientes/${id}`, { method: 'DELETE' }),

  getExamenHistorial: (tipo: ExamType, limit = 100) =>
    request<{ id: number; codigo: string; nombre: string; apellido: string; apellido_m: string; fecha: string; medico: string }[]>(
      `/api/examenes/${tipo}/historial?limit=${limit}`
    ),
  getExamen: (tipo: ExamType, pacienteId: number) =>
    request<Record<string, string> | null>(`/api/examenes/${tipo}/${pacienteId}`),
  saveExamen: (tipo: ExamType, pacienteId: number, data: Record<string, string>) =>
    request<Record<string, string>>(`/api/examenes/${tipo}/${pacienteId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};
