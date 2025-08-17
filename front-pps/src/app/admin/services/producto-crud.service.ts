import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BaseCrudService, CrudEntity, PageResponse } from '../../shared/interfaces/crud.interfaces';


export interface Producto extends CrudEntity {
  nombre: string;
  precio: number;
  stock: number;
  comentarios?: string;
  fotoUrl?: string;
  marca?: { id: number; nombre: string };
  categorias?: string[];
  // especificos para el formulario
  marcaNombre?: string;
  categoriasNombres?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProductoCrudService extends BaseCrudService<Producto> {
  protected baseUrl = `${environment.apiUrl}${environment.endpoints.productos}`;

  constructor(http: HttpClient) {
    super(http);
  }

getPage(filters: any, page: number, size: number): Observable<PageResponse<Producto>> {
  const params = this.buildHttpParams(filters, page, size);
  
  return this.http.get<PageResponse<Producto>>(`${this.baseUrl}/page`, { 
    params, 
    withCredentials: true 
  });
}

  create(producto: Partial<Producto>): Observable<Producto> {
    const productoDTO = {
      nombre: producto.nombre,
      precio: producto.precio,
      stock: producto.stock,
      comentarios: producto.comentarios,
      fotoUrl: producto.fotoUrl,
      marca: producto.marcaNombre,
      categorias: producto.categoriasNombres?.split(',').map(c => c.trim()) || []
    };
    
    console.log('Enviando al backend:', productoDTO);
    
    return this.http.post<Producto>(this.baseUrl, productoDTO, { withCredentials: true });
  }

  update(id: number, producto: Partial<Producto>): Observable<Producto> {
    const productoDTO = {
      nombre: producto.nombre,
      precio: producto.precio,
      stock: producto.stock,
      comentarios: producto.comentarios,
      fotoUrl: producto.fotoUrl,
      marca: producto.marcaNombre,
      categorias: producto.categoriasNombres?.split(',').map(c => c.trim()) || []
    };
    
    console.log('Actualizando producto:', productoDTO);
    
    return this.http.put<Producto>(`${this.baseUrl}/${id}`, productoDTO, { withCredentials: true });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { withCredentials: true });
  }

  getById(id: number): Observable<Producto> {
    return this.http.get<Producto>(`${this.baseUrl}/${id}`, { withCredentials: true });
  }
}
