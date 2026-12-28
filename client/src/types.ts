export type ExamType =
  | 'orina'
  | 'hemograma'
  | 'quimica'
  | 'serologia'
  | 'hcg'
  | 'copros'
  | 'microbiologia'
  | 'varios'
  | 'blanco'
  | 'sobre';

export const EXAM_CATALOG: { id: ExamType; label: string; short: string }[] = [
  { id: 'orina', label: 'Parcial de Orina', short: 'Orina' },
  { id: 'hemograma', label: 'Hematología / Hemograma', short: 'Hemograma' },
  { id: 'quimica', label: 'Química Sanguínea', short: 'Química' },
  { id: 'serologia', label: 'Serología', short: 'Serología' },
  { id: 'hcg', label: 'Prueba de Embarazo (HCG)', short: 'HCG' },
  { id: 'copros', label: 'Coproparasitología', short: 'Copros' },
  { id: 'microbiologia', label: 'Microbiología', short: 'Microbiología' },
  { id: 'varios', label: 'Exámenes Varios', short: 'Varios' },
  { id: 'blanco', label: 'Formato Libre (Blanco)', short: 'Blanco' },
  { id: 'sobre', label: 'Impresión de Sobre', short: 'Sobre' },
];

export interface LaboratorioConfig {
  id: number;
  nombre: string;
  subtitulo: string;
  direccion: string;
  telefonos: string;
  ciudad: string;
  papel_ancho_mm: number;
  papel_alto_mm: number;
  orientacion: 'landscape' | 'portrait';
  moneda: string;
}

export interface Paciente {
  id: number;
  codigo: string;
  nombre: string;
  apellido: string;
  apellido_m: string;
  edad: string;
  telefono: string;
  medico: string;
  fecha: string;
  cuenta: number;
  porcentaje: number;
  saldo_medico: number;
  saldo_lab: number;
  has_orina?: number;
  has_hemograma?: number;
  has_quimica?: number;
  has_serologia?: number;
  has_hcg?: number;
  has_copros?: number;
  has_microbiologia?: number;
  has_varios?: number;
  has_blanco?: number;
  has_sobre?: number;
}

export interface PacientesResponse {
  data: Paciente[];
  pagination: {
    page: number;
    limit: number;
    totalRegistros: number;
    totalPaginas: number;
  };
  totales: {
    totalDoctor: number;
    totalLab: number;
    totalGeneral: number;
  };
}

export interface DashboardStats {
  totales: {
    totalPacientes: number;
    pacientesHoy: number;
    totalIngresos: number;
    ingresosHoy: number;
    totalMedicos: number;
    totalLab: number;
  };
  recientes: Paciente[];
}
