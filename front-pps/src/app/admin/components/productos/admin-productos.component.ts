import { Component } from '@angular/core';
import { GenericCrudComponent } from '../../../shared/components/generic-crud/generic-crud.component';
import { ProductoCrudService, Producto } from '../../services/producto-crud.service';
import { CrudConfig } from '../../../shared/interfaces/crud.interfaces';

export const PRODUCTO_CRUD_CONFIG: CrudConfig<Producto> = {
  entityName: 'Producto',
  entityNamePlural: 'Productos',
  
  columns: [
    { key: 'nombre', label: 'Nombre', sortable: true, width: '20%' },
    { 
      key: 'precio', 
      label: 'Precio', 
      formatter: (value) => `$${value?.toLocaleString() || 0}`, 
      width: '12%' 
    },
    { key: 'stock', label: 'Stock', width: '8%' },
    { 
      key: 'marca', 
      label: 'Marca', 
      formatter: (value: any) => value?.nombre || 'Sin marca',
      width: '15%' 
    },
    { 
      key: 'categorias', 
      label: 'Categorías', 
      formatter: (value: any[]) => {
        if (!value || !Array.isArray(value)) return 'Sin categorías';
        return value.map(cat => typeof cat === 'string' ? cat : cat.nombre).join(', ');
      },
      width: '25%' 
    },
    // Columna Estado con badge
    { 
      key: 'activo', 
      label: 'Estado', 
      formatter: (value: boolean) => {
        if (value === true) {
          return '<span class="badge bg-success">Activo</span>';
        } else {
          return '<span class="badge bg-danger">Eliminado</span>';
        }
      },
      width: '10%' 
    }
  ],
  
  formFields: [
    { key: 'nombre', label: 'Nombre', type: 'text', required: true, placeholder: 'Ej: Guitarra Acústica' },
    { key: 'precio', label: 'Precio', type: 'number', required: true, validation: { min: 0 } },
    { key: 'stock', label: 'Stock', type: 'number', required: true, validation: { min: 0 } },
    { key: 'comentarios', label: 'Comentarios', type: 'textarea', placeholder: 'Comentarios del producto...' },
    { key: 'fotoUrl', label: 'URL de Foto', type: 'text', placeholder: 'https://ejemplo.com/imagen.jpg' },
    { key: 'marcaNombre', label: 'Marca', type: 'text', placeholder: 'Ej: Yamaha (se crea automáticamente)' },
    { key: 'categoriasNombres', label: 'Categorías', type: 'text', placeholder: 'Separadas por comas: Guitarra, Acústica' }
  ],
  
  filters: [
    { key: 'nombre', label: 'Buscar por nombre', type: 'text', placeholder: 'Nombre del producto...' },
    { key: 'nombreMarca', label: 'Marca', type: 'text', placeholder: 'Nombre de marca...' },
    { key: 'precioMin', label: 'Precio mínimo', type: 'number' },
    { key: 'precioMax', label: 'Precio máximo', type: 'number' },
    { key: 'stockMin', label: 'Stock mínimo', type: 'number' },
    // Filtro de estado
    { 
      key: 'activo', 
      label: 'Estado', 
      type: 'select',
      placeholder: 'Filtrar por estado...',
      options: [
        { value: '', label: 'Todos' },
        { value: 'true', label: 'Solo Activos' },
        { value: 'false', label: 'Solo Eliminados' }
      ]
    }
  ],
  
  mapItemToForm: (producto: Producto) => {
    
    const result = {
      nombre: producto.nombre,
      precio: producto.precio,
      stock: producto.stock,
      comentarios: producto.comentarios,
      fotoUrl: producto.fotoUrl,
      marcaNombre: producto.marca?.nombre || '',
      categoriasNombres: producto.categorias?.map((cat: any) => 
        typeof cat === 'string' ? cat : cat.nombre
      ).join(', ') || ''
    };
    
    return result;
  },
  
  permissions: { canCreate: true, canEdit: true, canDelete: true, canView: true },
  defaultPageSize: 10,
  modalTitles: { create: 'Nuevo Producto', edit: 'Editar Producto' }
};

@Component({
  selector: 'app-admin-productos',
  standalone: true,
  imports: [GenericCrudComponent],
  template: `
    <app-generic-crud 
      [config]="config" 
      [service]="productoCrudService">
    </app-generic-crud>
  `
})
export class AdminProductosComponent {
  config = PRODUCTO_CRUD_CONFIG;
  
  constructor(public productoCrudService: ProductoCrudService) {}
}
