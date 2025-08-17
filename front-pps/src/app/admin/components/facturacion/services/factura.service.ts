import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { 
  Factura, 
  FacturaFiltros, 
  FacturaPageResponse, 
  CrearFacturaDTO 
} from '../shared/interfaces/factura.interfaces';
import { AuthService } from '../../../../auth/services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class FacturaService {
  private baseUrl = `${environment.apiUrl}/facturas`;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}


  /**
   * Obtener facturas con filtros y paginación
   */
  getPage(filtros: FacturaFiltros, page: number, size: number): Observable<FacturaPageResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    // Agregar filtros solo si tienen valor
    if (filtros.usuarioId) {
      params = params.set('usuarioId', filtros.usuarioId.toString());
    }
    if (filtros.sedeId) {
      params = params.set('sedeId', filtros.sedeId.toString());
    }
    if (filtros.formaPagoId) {
      params = params.set('formaPagoId', filtros.formaPagoId.toString());
    }
    if (filtros.fechaDesde) {
      // Convertir fecha YYYY-MM-DD a LocalDateTime para el backend
      const fechaDesde = new Date(filtros.fechaDesde).toISOString();
      params = params.set('fechaDesde', fechaDesde);
    }
    if (filtros.fechaHasta) {
      // Convertir fecha YYYY-MM-DD a LocalDateTime para el backend
      const fechaHasta = new Date(filtros.fechaHasta).toISOString();
      params = params.set('fechaHasta', fechaHasta);
    }
    if (filtros.activo !== undefined && filtros.activo !== null) {
      params = params.set('activo', filtros.activo.toString());
    }

    console.log('Consultando facturas con filtros:', params.toString());

    return this.http.get<FacturaPageResponse>(`${this.baseUrl}/page`, {
      params,
      withCredentials: true
    });
  }

  /**
   * Obtener una factura específica por ID
   */
  getById(id: number): Observable<Factura> {
    console.log('Obteniendo factura ID:', id);
    
    return this.http.get<Factura>(`${this.baseUrl}/${id}`, {
      withCredentials: true
    });
  }

  /**
   * Crear nueva factura (para página de caja)
   */
  create(facturaDTO: CrearFacturaDTO): Observable<Factura> {
    console.log('Creando nueva factura:', facturaDTO);
    
    return this.http.post<Factura>(this.baseUrl, facturaDTO, {
      withCredentials: true
    });
  }

  /**
   * Cancelar factura (DELETE complejo del backend)
   * Devuelve stock, desmarca reparaciones, etc.
   */
  cancelar(id: number): Observable<void> {
    console.log('Cancelando factura ID:', id);
    
    return this.http.delete<void>(`${this.baseUrl}/${id}`, {
      withCredentials: true
    });
  }

  // ============= MÉTODOS AUXILIARES PARA DROPDOWNS =============

  /**
   * Obtener usuarios para filtro de vendedor
   */
  getUsuarios(): Observable<any[]> {
    return this.http.get<any[]>(`${environment.apiUrl}/usuarios/page`, {
      withCredentials: true
    });
  }

  /**
   * Obtener sedes para filtro
   */
  getSedes(): Observable<any[]> {
    return this.http.get<any[]>(`${environment.apiUrl}/sedes`, {
      withCredentials: true
    });
  }

  /**
   * Obtener formas de pago para filtro
   */
  getFormasPago(): Observable<any[]> {
    return this.http.get<any[]>(`${environment.apiUrl}/facturas/formapago`, {
      withCredentials: true
    });
  }

  // ============= MÉTODOS HELPER =============

  /**
   * Calcular total de una factura
   */
  calcularTotal(factura: Factura): number {
    let total = 0;

    // Sumar productos (detalles)
    if (factura.detalles && factura.detalles.length > 0) {
      total += factura.detalles.reduce((sum, detalle) => {
        return sum + (detalle.precio * detalle.cantidad);
      }, 0);
    }

    // Sumar reparaciones
    if (factura.reparaciones && factura.reparaciones.length > 0) {
      total += factura.reparaciones.reduce((sum, reparacion) => {
        return sum + (reparacion.precio || 0);
      }, 0);
    }

    return total;
  }

  /**
   * Formatear fecha para mostrar en tabla
   */
  formatearFecha(fechaISO: string): string {
    const fecha = new Date(fechaISO);
    return fecha.toLocaleString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * Obtener descripción del contenido de la factura
   */
  getDescripcionContenido(factura: Factura): string {
    const productos = factura.detalles?.length || 0;
    const servicios = factura.reparaciones?.length || 0;
    
    const partes = [];
    if (productos > 0) partes.push(`${productos} producto${productos > 1 ? 's' : ''}`);
    if (servicios > 0) partes.push(`${servicios} servicio${servicios > 1 ? 's' : ''}`);
    
    return partes.join(' + ') || 'Sin contenido';
  }

  /**
   * Crear factura desde el punto de venta (caja)
   * Usa el usuario autenticado actual
   */
  createDesdeCaja(facturaDTO: Omit<CrearFacturaDTO, 'usuarioId'>): Observable<Factura> {
    console.log('Creando factura desde caja:', facturaDTO);
    
    // Obtener usuario actual automáticamente
    const usuarioActual = this.authService.getCurrentUser()?.id || 2;
    console.log('Usuario actual detectado:', usuarioActual);
    
    // Construir DTO completo con usuario actual
    const facturaCompleta: CrearFacturaDTO = {
      ...facturaDTO,
      usuarioId: usuarioActual
    };
    
    // Reutilizar método create existente
    return this.create(facturaCompleta);
  }
}
