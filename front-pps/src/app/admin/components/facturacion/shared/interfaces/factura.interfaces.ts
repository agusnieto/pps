export interface Factura {
  id: number;
  fecha: string; // ISO string de LocalDateTime
  usuario: Usuario;
  formaPago: FormaPago;
  sede: Sede;
  detalles: DetalleFactura[];
  reparaciones: Reparacion[];
  // Datos del cliente
  clienteNombre?: string;
  clienteApellido?: string;
  clienteDocumento?: string;
  clienteTelefono?: string;
  clienteCelular?: string;
  clienteEmail?: string;
  activo: boolean;
}

export interface DetalleFactura {
  id: number;
  producto: Producto;
  precio: number;
  cantidad: number;
  // Calculado en frontend
  subtotal?: number;
}

export interface Reparacion {
  id: number;
  usuario: Usuario; // Luthier que hizo la reparación
  trabajos: Trabajo[];
  detalles: string;
  fechaInicio: string; // ISO string
  fechaEntrega?: string; // ISO string, opcional
  precio?: number;
  activo: boolean;
}

// Entidades de soporte reutilizadas
export interface Usuario {
  id: number;
  email: string;
  nombre: string;
  apellido: string;
  rol?: {
    id: number;
    nombre: string;
  };
}

export interface FormaPago {
  id: number;
  nombre: string;
  activo: boolean;
}

export interface Sede {
  id: number;
  nombre: string;
  direccion: string;
  activo: boolean;
}

export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
  comentarios?: string;
  fotoUrl?: string;
  marca?: {
    id: number;
    nombre: string;
  };
  categorias?: {
    id: number;
    nombre: string;
  }[];
  activo: boolean;
}

export interface Trabajo {
  id: number;
  nombre: string;
  activo: boolean;
}

// Para los filtros del historial
export interface FacturaFiltros {
  usuarioId?: number;
  sedeId?: number;
  formaPagoId?: number;
  fechaDesde?: string; // YYYY-MM-DD
  fechaHasta?: string; // YYYY-MM-DD  
  activo?: boolean;
}

// Para paginación
export interface FacturaPageResponse {
  content: Factura[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

// Para crear facturas (DTO de entrada)
export interface CrearFacturaDTO {
  usuarioId: number; // Vendedor
  sedeId: number;
  formaPagoId: number;
  
  // Datos del cliente
  clienteNombre?: string;
  clienteApellido?: string;
  clienteDocumento?: string;
  clienteTelefono?: string;
  clienteCelular?: string;
  clienteEmail?: string;
  
  // Contenido de la factura
  productos?: DetalleFacturaDTO[];
  reparacionIds?: number[];
}

export interface DetalleFacturaDTO {
  productoId: number;
  cantidad: number;
  precio?: number; // Opcional, se toma del producto si no se especifica
}