import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BaseCrudService, CrudEntity, PageResponse } from '../../shared/interfaces/crud.interfaces';

export interface Usuario extends CrudEntity {
  email: string;
  password?: string;
  nombre: string;
  apellido: string;
  rol?: { id: number; nombre: string };
  fechaCreacion?: string;
  fechaLogin?: string;
  // especificos para el formulario
  rolId?: number;
}

export interface Rol {
  id: number;
  nombre: string;
  activo: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class UsuarioCrudService extends BaseCrudService<Usuario> {
  protected baseUrl = `${environment.apiUrl}${environment.endpoints.usuarios}`;
  private rolesUrl = `${environment.apiUrl}${environment.endpoints.usuarios}/roles`;

  constructor(http: HttpClient) {
    super(http);
  }

  getPage(filters: any, page: number, size: number): Observable<PageResponse<Usuario>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (filters.email) {
      params = params.set('email', filters.email);
    }
    if (filters.nombre) {
      params = params.set('nombre', filters.nombre);
    }
    if (filters.rolId && filters.rolId !== '') {
      params = params.set('rolId', filters.rolId.toString());
    }
    if (filters.fechaDesde) {
      // Convertir fecha a LocalDateTime para el backend
      const fechaDesde = new Date(filters.fechaDesde).toISOString();
      params = params.set('fechaDesde', fechaDesde);
    }
    if (filters.fechaHasta) {
      // Convertir fecha a LocalDateTime para el backend  
      const fechaHasta = new Date(filters.fechaHasta).toISOString();
      params = params.set('fechaHasta', fechaHasta);
    }
    if (filters.activo !== undefined && filters.activo !== '') {
      params = params.set('activo', filters.activo.toString());
    }

    console.log('Filtros usuarios enviados al backend:', params.toString());
    
    return this.http.get<PageResponse<Usuario>>(`${this.baseUrl}/page`, { 
      params, 
      withCredentials: true 
    });
  }

  create(usuario: Partial<Usuario>): Observable<Usuario> {
    // DTO que espera el backend (UsuarioRegistroDTO)
    const usuarioDTO = {
      email: usuario.email,
      password: usuario.password,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      rolId: usuario.rolId
    };
    
    console.log('Creando usuario:', usuarioDTO);
    
    return this.http.post<Usuario>(this.baseUrl, usuarioDTO, { withCredentials: true });
  }

  update(id: number, usuario: Partial<Usuario>): Observable<Usuario> {
    // Para admin: usar el endpoint completo que acepta UsuarioAdminUpdateDTO
    const usuarioDTO = {
      email: usuario.email,
      password: usuario.password || '',
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      rolId: usuario.rolId,
      activo: usuario.activo !== undefined ? usuario.activo : true
    };
    
    console.log('Actualizando usuario (admin completo):', usuarioDTO);
    
    return this.http.put<Usuario>(`${this.baseUrl}/admin/${id}`, usuarioDTO, { withCredentials: true });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { withCredentials: true });
  }

  getById(id: number): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.baseUrl}/${id}`, { withCredentials: true });
  }

  // Método específico para obtener roles
  getRoles(): Observable<Rol[]> {
    console.log('Obteniendo roles desde:', this.rolesUrl);
    return this.http.get<Rol[]>(this.rolesUrl, { withCredentials: true });
  }
}
