import { Component, OnInit } from "@angular/core";
import { CrudConfig } from "../../../shared/interfaces/crud.interfaces";
import { Reparacion, ReparacionCrudService } from "../../services/reparacion-crud.service";
import { GenericCrudComponent } from "../../../shared/components/generic-crud/generic-crud.component";

export const REPARACION_CRUD_CONFIG: CrudConfig<Reparacion> = {
  entityName: 'Reparación',
  entityNamePlural: 'Reparaciones',
  
  columns: [
    { 
      key: 'usuario', 
      label: 'Luthier', 
      formatter: (value: any) => value?.email || 'Sin asignar',
      width: '20%' 
    },
    { 
      key: 'trabajos', 
      label: 'Trabajos Realizados', 
      formatter: (value: any[]) => {
        if (!value || !Array.isArray(value)) return 'Sin trabajos';
        return value.map(trabajo => trabajo.nombre).join(', ');
      },
      width: '25%' 
    },
    { 
      key: 'detalles', 
      label: 'Detalles', 
      formatter: (value: string) => {
        if (!value) return '-';
        // Mostrar solo primeros 50 caracteres + "..."
        return value.length > 50 ? value.substring(0, 50) + '...' : value;
      },
      width: '20%' 
    },
    { 
      key: 'fechaInicio', 
      label: 'Ingreso', 
      formatter: (value: string) => value ? new Date(value).toLocaleDateString() : '-',
      width: '12%' 
    },
    { 
      key: 'precio', 
      label: 'Precio', 
      formatter: (value) => value ? `$${value.toLocaleString()}` : 'No definido',
      width: '13%' 
    },
    // ESTADO basado en fechas y activo
    { 
      key: 'activo', 
      label: 'Estado', 
      formatter: (value: boolean, item: Reparacion) => {
        if (!value) {
          return '<span class="badge bg-danger">Eliminada</span>';
        }
        if (item.fechaEntrega) {
          return '<span class="badge bg-success">Entregada</span>';
        }
        return '<span class="badge bg-warning">En Proceso</span>';
      },
      width: '10%' 
    }
  ],
  
  formFields: [
    { 
      key: 'usuarioId', 
      label: 'Luthier Asignado', 
      type: 'select', 
      required: true,
      options: []
    },
    { 
      key: 'detalles', 
      label: 'Detalles del Trabajo', 
      type: 'textarea', 
      required: true, 
      placeholder: 'Describe detalladamente el trabajo a realizar...' 
    },
    { 
      key: 'fechaInicio', 
      label: 'Fecha de Ingreso', 
      type: 'date', 
      required: true 
    },
    { 
      key: 'fechaEntrega', 
      label: 'Fecha de Entrega', 
      type: 'date' 
    },
    { 
      key: 'precio', 
      label: 'Precio Estimado', 
      type: 'number', 
      validation: { min: 0 },
      placeholder: 'Precio estimado del trabajo'
    },
    { 
      key: 'trabajosNombres', 
      label: 'Trabajos a Realizar', 
      type: 'text', 
      placeholder: 'Separados por comas: Ajuste, Limpieza, Cambio de cuerdas' 
    }
  ],
  
   filters: [
    { 
      key: 'usuario',
      label: 'Luthier (Nombre/Apellido)', 
      type: 'text', 
      placeholder: 'Buscar por nombre o apellido del luthier...' 
    },
    { 
      key: 'trabajos',
      label: 'Trabajo Realizado', 
      type: 'text', 
      placeholder: 'Buscar por trabajo (ej: Ajuste, Limpieza...)' 
    },
    { 
      key: 'fechaInicio', 
      label: 'Ingreso (Desde)', 
      type: 'date' 
    },
    { 
      key: 'fechaEntrega', 
      label: 'Retiro (Hasta)', 
      type: 'date' 
    },
    { 
      key: 'precioMin', 
      label: 'Precio Mínimo', 
      type: 'number' 
    },
    { 
      key: 'precioMax', 
      label: 'Precio Máximo', 
      type: 'number' 
    },
    { 
      key: 'activo', 
      label: 'Estado', 
      type: 'select',
      options: [
        { value: '', label: 'Todos' },
        { value: 'true', label: 'Solo Activas' },
        { value: 'false', label: 'Solo Eliminadas' }
      ]
    }
  ],
  
  mapItemToForm: (reparacion: Reparacion) => {
    console.log('Mapeando reparación para edición:', reparacion);
    
    const result = {
      usuarioId: reparacion.usuario?.id || '',
      detalles: reparacion.detalles || '',
      fechaInicio: reparacion.fechaInicio ? reparacion.fechaInicio.split('T')[0] : '', // Convert to YYYY-MM-DD
      fechaEntrega: reparacion.fechaEntrega ? reparacion.fechaEntrega.split('T')[0] : '',
      precio: reparacion.precio || '',
      trabajosNombres: reparacion.trabajos?.map(trabajo => trabajo.nombre).join(', ') || ''
    };
    
    console.log('Resultado del mapeo reparación:', result);
    return result;
  },
  
  permissions: { canCreate: true, canEdit: true, canDelete: true, canView: true },
  defaultPageSize: 10,
  modalTitles: { create: 'Nueva Reparación', edit: 'Editar Reparación' }
};

@Component({
  selector: 'app-admin-reparaciones',
  standalone: true,
  imports: [GenericCrudComponent],
  template: `
    <app-generic-crud 
      [config]="config" 
      [service]="reparacionCrudService">
    </app-generic-crud>
  `
})
export class AdminReparacionesComponent implements OnInit {
  config = { ...REPARACION_CRUD_CONFIG };
  
  constructor(public reparacionCrudService: ReparacionCrudService) {}
  
  ngOnInit() {
    this.reparacionCrudService.getUsuarios().subscribe((response: any) => {
      const usuarios = response.content || response;
      const usuarioField = this.config.formFields.find(f => f.key === 'usuarioId');
      if (usuarioField) {
        usuarioField.options = usuarios.map((usuario: any) => ({ 
          value: usuario.id, 
          label: `${usuario.email} (${usuario.nombre} ${usuario.apellido})` 
        }));
      }
    });
  }
}
