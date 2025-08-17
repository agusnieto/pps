// Modelo SIMPLIFICADO para el form del cliente
export interface ReparacionClienteForm {
  datosContacto: string;      // Email, tel, nombre - todo en un campo
  problemasReportados: string; // Q pasa al instrumento
  fechaInicio: Date;          // Cuando quiere traerlo
}

// DTO que se envia al back
export interface ReparacionRequestDTO {
  usuarioId: number | null;  // null para requests de clientes
  detalles: string;          // Template generado con datos del cliente
  fechaInicio: string | null; // ISO string
  fechaEntrega: string | null; // null para requests iniciales
  precio: number;            // 0 para requests iniciales
  trabajos: string[];        // Array de nombres de trabajos
}

// Respuesta del back desp de crear la reparacion
export interface ReparacionResponse {
  id: number;
  usuario: any;
  trabajos: any[];
  detalles: string;
  fechaInicio: string;
  fechaEntrega: string | null;
  precio: number;
  activo: boolean;
}

// Trabajos disponibles
export interface TrabajoDisponible {
  id: number;
  nombre: string;
  activo: boolean;
}
