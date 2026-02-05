export interface ProyectoFacturable {
  idProyecto: number;
  claveProyecto: string;
  nombreProyecto: string;
  cliente: string | null;
  descripcionLarga: string | null;
  fechaInicio: Date;
  fechaFin: Date | null;
  activo: boolean;
}

export interface ProyectoNoFacturable {
  idProyecto: number;
  codigo: string;
  nombreProyecto: string;
  categoria: string;
  requiereJustificacion: boolean;
  activo: boolean;
}

export interface RegistroProyectoFacturable {
  idRegistro?: number;
  proyecto: ProyectoFacturable | null;
  descripcionTrabajo: string;
  comentarios: string;
  horasLunes: number;
  horasMartes: number;
  horasMiercoles: number;
  horasJueves: number;
  horasViernes: number;
}

export interface RegistroProyectoNoFacturable {
  idRegistro?: number;
  proyecto: ProyectoNoFacturable | null;
  comentarios: string;
  horasLunes: number;
  horasMartes: number;
  horasMiercoles: number;
  horasJueves: number;
  horasViernes: number;
}

export type EstadoReporte = 'BORRADOR' | 'ENVIADO' | 'CERRADO';

export interface ReporteSemanal {
  idReporte?: number;
  anio: number;
  numeroSemanaISO: number;
  fechaInicioSemana: Date;
  fechaFinSemana: Date;
  estado: EstadoReporte;
  fechaEnvio: Date | null;
  fechaCierre: Date | null;
  registrosFacturables: RegistroProyectoFacturable[];
  registrosNoFacturables: RegistroProyectoNoFacturable[];
}

export interface WeekInfo {
  weekNumber: number;
  year: number;
  startDate: Date;
  endDate: Date;
}
