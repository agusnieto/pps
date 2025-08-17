import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BaseCrudService, CrudEntity, PageResponse } from '../../shared/interfaces/crud.interfaces';

export interface Reparacion extends CrudEntity {
  // modelo real
  usuario?: { id: number; email: string; nombre: string; apellido: string };  // Luthier
  trabajos?: { id: number; nombre: string }[];  // Lista de trabajos
  detalles: string;  // Descripción completa
  fechaInicio: string;  // ISO date string
  fechaEntrega?: string;  // ISO date string, opcional
  precio?: number;
  
  // especificos para el formulario
  usuarioId?: number;
  trabajosNombres?: string;  // Para el form: "Ajuste, Limpieza"
}

@Injectable({
  providedIn: 'root'
})
export class ReparacionCrudService extends BaseCrudService<Reparacion> {
  protected baseUrl = `${environment.apiUrl}${environment.endpoints.reparaciones}`;

  constructor(http: HttpClient) {
    super(http);
  }

  private formatDateForBackend(dateString: string | null | undefined): string | null {
    if (!dateString) return null;
    
    // Convertir "2025-06-27" -> "2025-06-27T09:00:00"
    // 09:00:00 como hora por defecto
    return dateString + 'T09:00:00';
  }

  protected override buildHttpParams(filters: any, page: number, size: number): HttpParams {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    
    Object.keys(filters).forEach(key => {
      const value = filters[key];
      
      if (value !== null && value !== undefined && value !== '') {
        
        // Para filtros: Convertir a 00:00:00 (inicio del día)
        if (key === 'fechaInicio' || key === 'fechaEntrega') {
          const dateTime = value + 'T00:00:00';
          params = params.set(key, dateTime);
        }
        else if (key === 'trabajos') {
          const trabajosArray = value.split(',').map((t: string) => t.trim());
          trabajosArray.forEach((trabajo: string) => {
            params = params.append('trabajos', trabajo);
          });
        }
        else {
          params = params.set(key, value.toString());
        }
      }
    });
    
    return params;
  }

  getPage(filters: any, page: number, size: number): Observable<PageResponse<Reparacion>> {
    const params = this.buildHttpParams(filters, page, size);
    
    console.log('Filtros enviados:', filters);
    console.log('URL final:', `${this.baseUrl}/page?${params.toString()}`);
    
    return this.http.get<PageResponse<Reparacion>>(`${this.baseUrl}/page`, { 
      params, 
      withCredentials: true 
    });
  }

  create(reparacion: Partial<Reparacion>): Observable<Reparacion> {
    const reparacionDTO = {
      usuarioId: reparacion.usuarioId,
      detalles: reparacion.detalles,
      fechaInicio: this.formatDateForBackend(reparacion.fechaInicio),
      fechaEntrega: this.formatDateForBackend(reparacion.fechaEntrega),
      precio: reparacion.precio,
      trabajos: reparacion.trabajosNombres?.split(',').map(t => t.trim()) || []
    };
    
    console.log('Enviando reparación al backend (fechas corregidas):', reparacionDTO);
    
    return this.http.post<Reparacion>(this.baseUrl, reparacionDTO, { withCredentials: true });
  }

  update(id: number, reparacion: Partial<Reparacion>): Observable<Reparacion> {
    const reparacionDTO = {
      usuarioId: reparacion.usuarioId,
      detalles: reparacion.detalles,
      fechaInicio: this.formatDateForBackend(reparacion.fechaInicio),
      fechaEntrega: this.formatDateForBackend(reparacion.fechaEntrega),
      precio: reparacion.precio,
      trabajos: reparacion.trabajosNombres?.split(',').map(t => t.trim()) || []
    };
    
    console.log('Actualizando reparación (fechas corregidas):', reparacionDTO);
    
    return this.http.put<Reparacion>(`${this.baseUrl}/${id}`, reparacionDTO, { withCredentials: true });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { withCredentials: true });
  }

  getById(id: number): Observable<Reparacion> {
    return this.http.get<Reparacion>(`${this.baseUrl}/${id}`, { withCredentials: true });
  }

  getUsuarios(): Observable<any[]> {
    return this.http.get<any[]>(`${environment.apiUrl}${environment.endpoints.usuarios}/page`, { 
      withCredentials: true 
    });
  }
}
