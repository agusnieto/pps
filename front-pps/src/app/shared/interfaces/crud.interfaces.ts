import { Observable } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';

// lo tiene que implementar cualquier cosa que use el CRUD generico
export interface CrudEntity {
  id?: number;
  activo?: boolean;
  fechaCreacion?: string;
  fechaModificacion?: string;
}

export interface FormField {
  key: string;              
  label: string;            
  type: 'text' | 'number' | 'select' | 'textarea' | 'password' | 'email' | 'date';
  required?: boolean;
  placeholder?: string;
  options?: { value: any; label: string }[];
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
}

export interface TableColumn<T> {
  key: keyof T | string;         
  label: string;                 
  sortable?: boolean;
  formatter?: (value: any, item: T) => string;
  width?: string;                
}

export interface FilterConfig {
  key: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'date' | 'boolean' | 'email';
  placeholder?: string;
  options?: { value: any; label: string }[];
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export interface CrudConfig<T extends CrudEntity> {
  entityName: string;           
  entityNamePlural: string;     
  columns: TableColumn<T>[];
  formFields: FormField[];
  filters?: FilterConfig[];
  permissions: {
    canCreate: boolean;
    canEdit: boolean;
    canDelete: boolean;
    canView: boolean;
  };
  defaultPageSize?: number;
  modalTitles?: {
    create: string;
    edit: string;
  };
  mapItemToForm?: (item: T) => any;
}

// service base generico
export abstract class BaseCrudService<T extends CrudEntity> {
  protected abstract baseUrl: string;
  
  constructor(protected http: HttpClient) {}
  
  abstract getPage(filters: any, page: number, size: number): Observable<PageResponse<T>>;
  abstract create(entity: Partial<T>): Observable<T>;
  abstract update(id: number, entity: Partial<T>): Observable<T>;
  abstract delete(id: number): Observable<void>;
  abstract getById(id: number): Observable<T>;
  
  protected buildHttpParams(filters: any, page: number, size: number): HttpParams {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());
    
    Object.keys(filters).forEach(key => {
      if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
        params = params.set(key, filters[key].toString());
      }
    });
    
    return params;
  }
}
