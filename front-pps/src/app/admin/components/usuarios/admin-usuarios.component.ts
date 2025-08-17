import { Component, OnInit } from "@angular/core";
import { CrudConfig } from "../../../shared/interfaces/crud.interfaces";
import { Usuario, UsuarioCrudService } from "../../services/usuario-crud.service";
import { GenericCrudComponent } from "../../../shared/components/generic-crud/generic-crud.component";
import { Subject } from 'rxjs';

export const USUARIO_CRUD_CONFIG: CrudConfig<Usuario> = {
  entityName: 'Usuario',
  entityNamePlural: 'Usuarios',
  
  columns: [
    // Badge ID 
    { 
      key: 'id', 
      label: 'ID', 
      formatter: (value: number) => `<span class="badge bg-secondary">#${value}</span>`,
      width: '8%' 
    },
    { key: 'email', label: 'Email', sortable: true, width: '25%' },
    { key: 'nombre', label: 'Nombre', width: '15%' },
    { key: 'apellido', label: 'Apellido', width: '15%' },
    { 
      key: 'rol', 
      label: 'Rol', 
      formatter: (value: any) => {
        if (!value) return 'Sin rol';
        const badgeClass = getRoleBadgeClass(value.nombre);
        return `<span class="badge ${badgeClass}">${value.nombre}</span>`;
      },
      width: '12%' 
    },
    // Fecha de creación
    { 
      key: 'fechaCreacion', 
      label: 'Creado', 
      formatter: (value: string) => value ? new Date(value).toLocaleDateString() : '-',
      width: '12%' 
    },
    { 
      key: 'fechaLogin', 
      label: 'Último Login', 
      formatter: (value: string) => {
        if (!value) return '<span class="text-muted">Nunca</span>';
        const fecha = new Date(value);
        const ahora = new Date();
        const diffDias = Math.floor((ahora.getTime() - fecha.getTime()) / (1000 * 60 * 60 * 24));
        
        if (diffDias === 0) return '<span class="text-success">Hoy</span>';
        if (diffDias === 1) return '<span class="text-warning">Ayer</span>';
        if (diffDias <= 7) return `<span class="text-info">Hace ${diffDias} días</span>`;
        return `<span class="text-muted">${fecha.toLocaleDateString()}</span>`;
      },
      width: '13%' 
    },
    { 
      key: 'activo', 
      label: 'Estado', 
      formatter: (value: boolean) => {
        if (value) {
          return '<span class="badge bg-success">Activo</span>';
        } else {
          return '<span class="badge bg-danger">Inactivo</span>';
        }
      },
      width: '10%' 
    }
  ],

  formFields: [
    { 
      key: 'email', 
      label: 'Email', 
      type: 'email', 
      required: true,
      placeholder: 'usuario@empresa.com',
      validation: { pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$' }
    },
    { 
      key: 'password', 
      label: 'Contraseña', 
      type: 'password', 
      required: true,
      placeholder: 'Mínimo 6 caracteres',
      validation: { min: 6 }
    },
    { 
      key: 'nombre', 
      label: 'Nombre', 
      type: 'text', 
      required: true,
      placeholder: 'Juan'
    },
    { 
      key: 'apellido', 
      label: 'Apellido', 
      type: 'text', 
      required: true,
      placeholder: 'Pérez'
    },
    { 
      key: 'rolId', 
      label: 'Rol', 
      type: 'select', 
      required: true,
      options: [
        { value: '', label: 'Seleccionar rol...' }
      ] // Se completa dinámicamente en ngOnInit
    }
  ],

  filters: [
    { 
      key: 'email', 
      label: 'Email', 
      type: 'email', 
      placeholder: 'Buscar por email...' 
    },
    { 
      key: 'nombre', 
      label: 'Nombre/Apellido', 
      type: 'text', 
      placeholder: 'Buscar por nombre o apellido...' 
    },
    { 
      key: 'rolId', 
      label: 'Rol', 
      type: 'select',
      options: [
        { value: '', label: 'Todos los Roles' }
      ] // Se carga dinámicamente en ngOnInit
    },
    { 
      key: 'fechaDesde', 
      label: 'Creado Desde', 
      type: 'date' 
    },
    { 
      key: 'fechaHasta', 
      label: 'Creado Hasta', 
      type: 'date' 
    },
    { 
      key: 'activo', 
      label: 'Estado', 
      type: 'select',
      options: [
        { value: '', label: 'Todos los Estados' },
        { value: 'true', label: 'Activos' },
        { value: 'false', label: 'Inactivos' }
      ]
    }
  ],

  // Mapeo específico para usuarios (convierte el objeto rol a rolId para el formulario)
  mapItemToForm: (usuario: Usuario) => {
    console.log('Mapeando usuario para formulario:', usuario);
    const result = {
      email: usuario.email || '',
      password: '', // Nunca pre-llenar password por seguridad
      nombre: usuario.nombre || '',
      apellido: usuario.apellido || '',
      rolId: usuario.rol?.id || ''
    };
    
    console.log('Resultado del mapeo usuario:', result);
    return result;
  },
  
  permissions: { canCreate: true, canEdit: true, canDelete: true, canView: true },
  defaultPageSize: 10,
  modalTitles: { create: 'Nuevo Usuario', edit: 'Editar Usuario' }
};

@Component({
  selector: 'app-admin-usuarios',
  standalone: true,
  imports: [GenericCrudComponent],
  template: `
    <app-generic-crud 
      [config]="config" 
      [service]="usuarioCrudService"
      [customActions]="customActions"
      [refreshTrigger]="refreshTrigger">
    </app-generic-crud>
  `
})
export class AdminUsuariosComponent implements OnInit {
  config = { ...USUARIO_CRUD_CONFIG };
  refreshTrigger = new Subject<void>();
  
  // ACCIONES PERSONALIZADAS para usuarios
  customActions = {
    showCustomActions: true,
    getCustomActions: (item: Usuario) => {
      const actions = [];
      
      // Botón Reactivar solo para usuarios inactivos
      if (!item.activo) {
        actions.push({
          label: 'Reactivar',
          icon: 'fas fa-power-off',
          cssClass: 'btn btn-success btn-sm',
          action: () => this.reactivarUsuario(item)
        });
      }
      
      return actions;
    }
  };
  
  constructor(public usuarioCrudService: UsuarioCrudService) {}
  
  ngOnInit() {
    // CARGAR roles para form Y filtros
    this.usuarioCrudService.getRoles().subscribe((roles: any) => {
      // Formulario de crear/editar
      const rolFormField = this.config.formFields.find(f => f.key === 'rolId');
      if (rolFormField) {
        rolFormField.options = roles.map((rol: any) => ({ 
          value: rol.id, 
          label: rol.nombre 
        }));
      }
      
      // Filtro de roles - mantener "Todos los Roles" y agregar el resto
      const rolFilterField = this.config.filters?.find(f => f.key === 'rolId');
      if (rolFilterField) {
        rolFilterField.options = [
          { value: '', label: 'Todos los Roles' },
          ...roles.map((rol: any) => ({ 
            value: rol.id, 
            label: rol.nombre 
          }))
        ];
      }
    });
  }

  reactivarUsuario(usuario: Usuario) {
    if (confirm(`¿Reactivar usuario ${usuario.email}?`)) {
      // Crear DTO con todos los datos del usuario + activo = true
      const usuarioDTO = {
        email: usuario.email,
        password: '', // Password vacía (el backend mantiene la existente)
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        rolId: usuario.rol?.id,
        activo: true // Activar usuario
      };

      console.log('Reactivando usuario:', usuarioDTO);

      this.usuarioCrudService.update(usuario.id!, usuarioDTO).subscribe({
        next: (usuarioActualizado) => {
          console.log('Usuario reactivado:', usuarioActualizado);
          this.refreshTrigger.next(); // Trigger para refrescar la tabla
        },
        error: (error) => {
          console.error('Error al reactivar usuario:', error);
          alert('Error al reactivar usuario');
        }
      });
    }
  }
}

// Función helper fuera de la clase para uso en formatters
function getRoleBadgeClass(rolNombre: string): string {
  switch (rolNombre) {
    case 'ADMINISTRADOR': return 'bg-danger';   // Rojo
    case 'EMPLEADO': return 'bg-success';       // Verde
    case 'LUTHIER': return 'bg-warning';        // Amarillo
    default: return 'bg-secondary';             // Gris
  }
}
