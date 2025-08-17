import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { 
  CrudEntity, 
  CrudConfig, 
  BaseCrudService, 
  FormField, 
  TableColumn, 
  FilterConfig 
} from '../../interfaces/crud.interfaces';

@Component({
  selector: 'app-generic-crud',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="container-fluid">
      
      <!-- HEADER -->
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2 class="mb-0">Gestión de {{ config.entityNamePlural }}</h2>
        <button 
          *ngIf="config.permissions.canCreate"
          class="btn btn-primary"
          (click)="abrirModalCrear()">
          <i class="fas fa-plus me-2"></i>Nuevo {{ config.entityName }}
        </button>
      </div>

      <!-- FILTROS -->
      <div class="card mb-4" *ngIf="config.filters && config.filters.length > 0">
        <div class="card-header d-flex justify-content-between align-items-center">
          <h5 class="mb-0">
            <i class="fas fa-filter me-2"></i>Filtros
          </h5>
          <button 
            class="btn btn-sm btn-outline-secondary"
            (click)="toggleFiltros()">
            {{ mostrarFiltros ? 'Ocultar' : 'Mostrar' }}
          </button>
        </div>
        
        <div class="card-body" [class.d-none]="!mostrarFiltros">
          <form [formGroup]="filtrosForm" class="row g-3">
            
            <div 
              *ngFor="let filter of config.filters" 
              [class]="getFilterColumnClass(filter.type)">
              
              <label class="form-label">{{ filter.label }}</label>
              
              <!-- Campo texto -->
              <input 
                *ngIf="filter.type === 'text'"
                type="text"
                class="form-control"
                [formControlName]="filter.key"
                [placeholder]="filter.placeholder || ''">
              
              <!-- Campo email -->
              <input 
                *ngIf="filter.type === 'email'"
                type="email"
                class="form-control"
                [formControlName]="filter.key"
                [placeholder]="filter.placeholder || ''">
              
              <!-- Campo numero -->
              <input 
                *ngIf="filter.type === 'number'"
                type="number"
                class="form-control"
                [formControlName]="filter.key"
                [placeholder]="filter.placeholder || ''">
              
              <!-- Campo date -->
              <input 
                *ngIf="filter.type === 'date'"
                type="date"
                class="form-control"
                [formControlName]="filter.key">
              
              <!-- Campo select -->
              <select 
                *ngIf="filter.type === 'select'"
                class="form-select"
                [formControlName]="filter.key">
                <option value="">{{ filter.placeholder || 'Seleccionar...' }}</option>
                <option 
                  *ngFor="let option of filter.options" 
                  [value]="option.value">
                  {{ option.label }}
                </option>
              </select>
              
              <!-- Campo booleano -->
              <select 
                *ngIf="filter.type === 'boolean'"
                class="form-select"
                [formControlName]="filter.key">
                <option value="">Todos</option>
                <option value="true">Sí</option>
                <option value="false">No</option>
              </select>
              
            </div>
            
            <!-- Botones de filtro -->
            <div class="col-12">
              <button 
                type="button" 
                class="btn btn-primary me-2"
                (click)="aplicarFiltros()">
                <i class="fas fa-search me-2"></i>Filtrar
              </button>
              <button 
                type="button" 
                class="btn btn-outline-secondary"
                (click)="limpiarFiltros()">
                <i class="fas fa-eraser me-2"></i>Limpiar
              </button>
            </div>
            
          </form>
        </div>
      </div>

      <!-- LOADING -->
      <div *ngIf="cargando" class="text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Cargando...</span>
        </div>
        <p class="mt-2">Cargando {{ config.entityNamePlural.toLowerCase() }}...</p>
      </div>

      <!-- ERROR -->
      <div *ngIf="error" class="alert alert-danger" role="alert">
        <i class="fas fa-exclamation-triangle me-2"></i>
        {{ error }}
      </div>

      <!-- TABLA -->
      <div *ngIf="!cargando && !error" class="card">
        <div class="card-body p-0">
          
          <div class="px-3 py-2 bg-light border-bottom">
            <small class="text-muted">
              Mostrando {{ items.length }} de {{ totalItems }} {{ config.entityNamePlural.toLowerCase() }}
            </small>
          </div>
          
          <div class="table-responsive">
            <table class="table table-hover mb-0">
              
              <thead class="table-light">
                <tr>
                  <th 
                    *ngFor="let column of config.columns" 
                    [style.width]="column.width || 'auto'"
                    [class.cursor-pointer]="column.sortable">
                    {{ column.label }}
                    <i *ngIf="column.sortable" class="fas fa-sort ms-1 text-muted"></i>
                  </th>
                  <th width="120">Acciones</th>
                </tr>
              </thead>
              
              <tbody>
                <tr *ngFor="let item of items; trackBy: trackByFn">
                  
                  <td *ngFor="let column of config.columns">
                    <span [innerHTML]="formatValue(item, column)"></span>
                  </td>
                  
                  <td>
                    <div class="btn-group btn-group-sm">
                      <button 
                        *ngIf="config.permissions.canEdit"
                        class="btn btn-outline-primary btn-sm"
                        (click)="abrirModalEditar(item)"
                        title="Editar">
                        <i class="fas fa-edit"></i>
                      </button>
                      <button 
                        *ngIf="config.permissions.canDelete && canDelete(item)"
                        class="btn btn-outline-danger btn-sm"
                        (click)="confirmarEliminar(item)"
                        title="Eliminar">
                        <i class="fas fa-trash"></i>
                      </button>
                      <!-- Boton para mostrar cuando NO se puede eliminar -->
                      <button 
                        *ngIf="config.permissions.canDelete && !canDelete(item)"
                        class="btn btn-outline-secondary btn-sm"
                        disabled
                        title="Ya eliminado">
                        <i class="fas fa-ban"></i>
                      </button>
                      <!-- acciones personalizadas -->
                      <ng-container *ngIf="customActions?.showCustomActions">
                        <button 
                          *ngFor="let action of customActions?.getCustomActions(item) || []"
                          [class]="action.cssClass"
                          (click)="action.action()"
                          [title]="action.label">
                          <i [class]="action.icon"></i>
                        </button>
                      </ng-container>
                    </div>
                  </td>
                  
                </tr>
                
                <tr *ngIf="items.length === 0">
                  <td [colSpan]="config.columns.length + 1" class="text-center py-4 text-muted">
                    <i class="fas fa-inbox fa-2x mb-2"></i>
                    <p class="mb-0">No se encontraron {{ config.entityNamePlural.toLowerCase() }}</p>
                  </td>
                </tr>
                
              </tbody>
            </table>
          </div>
          
        </div>
      </div>

      <!-- PAGINACION -->
      <nav *ngIf="totalPaginas > 1" class="mt-4">
        <ul class="pagination justify-content-center">
          
          <li class="page-item" [class.disabled]="paginaActual === 0">
            <button class="page-link" (click)="irAPagina(paginaActual - 1)">
              <i class="fas fa-chevron-left"></i>
            </button>
          </li>
          
          <li 
            *ngFor="let pagina of obtenerPaginasVisibles()" 
            class="page-item"
            [class.active]="pagina === paginaActual">
            <button class="page-link" (click)="irAPagina(pagina)">
              {{ pagina + 1 }}
            </button>
          </li>
          
          <li class="page-item" [class.disabled]="paginaActual === totalPaginas - 1">
            <button class="page-link" (click)="irAPagina(paginaActual + 1)">
              <i class="fas fa-chevron-right"></i>
            </button>
          </li>
          
        </ul>
      </nav>

    </div>

    <!-- MODAL FORM -->
    <div 
      class="modal fade" 
      [class.show]="mostrarModal"
      [style.display]="mostrarModal ? 'block' : 'none'"
      tabindex="-1">
      
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          
          <div class="modal-header">
            <h5 class="modal-title">
              {{ modoEdicion ? config.modalTitles?.edit : config.modalTitles?.create }}
            </h5>
            <button class="btn-close" (click)="cerrarModal()"></button>
          </div>
          
          <div class="modal-body">
            <form [formGroup]="formularioModal" class="row g-3">
              
              <div 
                *ngFor="let field of config.formFields" 
                [class]="getFieldColumnClass(field.type)">
                
                <label class="form-label">
                  {{ field.label }}
                  <span *ngIf="field.required" class="text-danger">*</span>
                </label>
                
                <!-- Campo texto, email, password -->
                <input 
                  *ngIf="field.type === 'text' || field.type === 'email' || field.type === 'password'"
                  [type]="field.type"
                  class="form-control"
                  [class.is-invalid]="isFieldInvalid(field.key)"
                  [formControlName]="field.key"
                  [placeholder]="field.placeholder || ''">
                
                <!-- Campo num -->
                <input 
                  *ngIf="field.type === 'number'"
                  type="number"
                  class="form-control"
                  [class.is-invalid]="isFieldInvalid(field.key)"
                  [formControlName]="field.key"
                  [placeholder]="field.placeholder || ''"
                  [min]="field.validation?.min || null"
                  [max]="field.validation?.max || null">
                
                <!-- Campo date -->
                <input 
                  *ngIf="field.type === 'date'"
                  type="date"
                  class="form-control"
                  [class.is-invalid]="isFieldInvalid(field.key)"
                  [formControlName]="field.key">
                
                <!-- Campo textarea -->
                <textarea 
                  *ngIf="field.type === 'textarea'"
                  class="form-control"
                  [class.is-invalid]="isFieldInvalid(field.key)"
                  [formControlName]="field.key"
                  [placeholder]="field.placeholder || ''"
                  rows="3">
                </textarea>
                
                <!-- Campo select -->
                <select 
                  *ngIf="field.type === 'select'"
                  class="form-select"
                  [class.is-invalid]="isFieldInvalid(field.key)"
                  [formControlName]="field.key">
                  <option value="">Seleccionar...</option>
                  <option 
                    *ngFor="let option of field.options" 
                    [value]="option.value">
                    {{ option.label }}
                  </option>
                </select>
                
                <div *ngIf="isFieldInvalid(field.key)" class="invalid-feedback">
                  {{ getFieldError(field.key, field.label) }}
                </div>
                
              </div>
              
            </form>
          </div>
          
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="cerrarModal()">
              Cancelar
            </button>
            <button 
              class="btn btn-primary"
              [disabled]="formularioModal.invalid || guardando"
              (click)="guardarItem()">
              <span *ngIf="guardando" class="spinner-border spinner-border-sm me-2"></span>
              {{ modoEdicion ? 'Actualizar' : 'Crear' }}
            </button>
          </div>
          
        </div>
      </div>
    </div>

    <!-- Modal cuando se va -->
    <div 
      *ngIf="mostrarModal" 
      class="modal-backdrop fade show"
      (click)="cerrarModal()">
    </div>
  `,
  styles: [`
    .cursor-pointer {
      cursor: pointer;
    }
    
    .modal {
      background: rgba(0, 0, 0, 0.5);
    }
    
    .btn-group-sm .btn {
      font-size: 0.75rem;
    }
    
    .table th {
      border-top: none;
      font-weight: 600;
      background-color: #f8f9fa;
    }
  `]
})
export class GenericCrudComponent<T extends CrudEntity> implements OnInit, OnDestroy {
  
  @Input() config!: CrudConfig<T>;
  @Input() service!: BaseCrudService<T>;
  @Input() customActions?: {
    showCustomActions: boolean;
    getCustomActions: (item: T) => Array<{
      label: string;
      icon: string;
      cssClass: string;
      action: () => void;
    }>;
  };
  @Input() refreshTrigger?: Subject<void>;
  
  items: T[] = [];
  totalItems = 0;
  totalPaginas = 0;
  paginaActual = 0;
  tamanioPagina = 10;
  
  cargando = false;
  error: string | null = null;
  
  mostrarFiltros = true;
  mostrarModal = false;
  modoEdicion = false;
  itemEditando: T | null = null;
  guardando = false;
  
  filtrosForm!: FormGroup;
  formularioModal!: FormGroup;
  
  private destroy$ = new Subject<void>();
  
  constructor(private fb: FormBuilder) {}
  
  ngOnInit() {
    this.inicializarForms();
    this.tamanioPagina = this.config.defaultPageSize || 10;
    this.cargarItems();
    if (this.refreshTrigger) {
      this.refreshTrigger.pipe(takeUntil(this.destroy$)).subscribe(() => {
        this.cargarItems();
      });
    }
  }
  
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  inicializarForms() {
    // Form de filtros
    const filtrosControls: any = {};
    this.config.filters?.forEach(filter => {
      filtrosControls[filter.key] = [''];
    });
    this.filtrosForm = this.fb.group(filtrosControls);
    
    // Form del modal
    const modalControls: any = {};
    this.config.formFields.forEach(field => {
      const validators = [];
      if (field.required) validators.push(Validators.required);
      if (field.validation?.min !== undefined) validators.push(Validators.min(field.validation.min));
      if (field.validation?.max !== undefined) validators.push(Validators.max(field.validation.max));
      if (field.validation?.pattern) validators.push(Validators.pattern(field.validation.pattern));
      
      if (field.type === 'select' && field.options && field.options.length > 0) {
        modalControls[field.key] = [field.options[0].value, validators];
      } else {
        modalControls[field.key] = ['', validators];
      }
    });
    this.formularioModal = this.fb.group(modalControls);
  }
  
  cargarItems() {
    this.cargando = true;
    this.error = null;
    
    const filtros = this.filtrosForm.value;
    
    this.service.getPage(filtros, this.paginaActual, this.tamanioPagina)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.items = response.content;
          this.totalItems = response.totalElements;
          this.totalPaginas = response.totalPages;
          this.cargando = false;
        },
        error: (err) => {
          console.error('Error al cargar datos:', err);
          this.error = `Error al cargar ${this.config.entityNamePlural.toLowerCase()}`;
          this.cargando = false;
        }
      });
  }
  
  toggleFiltros() {
    this.mostrarFiltros = !this.mostrarFiltros;
  }
  
  aplicarFiltros() {
    this.paginaActual = 0;
    this.cargarItems();
  }
  
  limpiarFiltros() {
    // En lugar de reset() que pone null, restaurar valores por defecto
    const defaultValues: any = {};
    
    this.config.filters?.forEach(filter => {
      if (filter.type === 'select' && filter.options && filter.options.length > 0) {
        // Para selects, usar el primer valor (normalmente "Todos...")
        defaultValues[filter.key] = filter.options[0].value;
      } else {
        // Para text, email, date, etc. usar string ""
        defaultValues[filter.key] = '';
      }
    });
    
    this.filtrosForm.patchValue(defaultValues);
    this.paginaActual = 0;
    this.cargarItems();
  }
  
  getFilterColumnClass(type: string): string {
    return type === 'textarea' ? 'col-12' : 'col-md-6 col-lg-4';
  }
  
  abrirModalCrear() {
    this.modoEdicion = false;
    this.itemEditando = null;
    this.formularioModal.reset();
    this.mostrarModal = true;
  }
  
  abrirModalEditar(item: T) {
    this.modoEdicion = true;
    this.itemEditando = item;
    
    //mapeo personalizado en lugar del directo
    const formData = this.mapItemToFormData(item);
    this.formularioModal.patchValue(formData);
    
    this.mostrarModal = true;
  }
  
  cerrarModal() {
    this.mostrarModal = false;
    this.formularioModal.reset();
    this.itemEditando = null;
  }
  
  guardarItem() {
    if (this.formularioModal.invalid) return;
    
    this.guardando = true;
    const formValue = this.formularioModal.value;
    
    const operacion = this.modoEdicion 
      ? this.service.update(this.itemEditando!.id!, formValue)
      : this.service.create(formValue);
    
    operacion
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.guardando = false;
          this.cerrarModal();
          this.cargarItems();
        },
        error: (err) => {
          console.error('Error al guardar:', err);
          this.guardando = false;
        }
      });
  }
  
  confirmarEliminar(item: T) {
    if (confirm(`¿Estás seguro de eliminar este ${this.config.entityName.toLowerCase()}?`)) {
      this.service.delete(item.id!)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => this.cargarItems(),
          error: (err) => {
            console.error('Error al eliminar:', err);
          }
        });
    }
  }
  
  formatValue(item: T, column: TableColumn<T>): string {
    const value = this.getNestedValue(item, column.key as string);
    
    if (column.formatter) {
      return column.formatter(value, item);
    }
    
    return value?.toString() || '';
  }
  
  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }
  
  trackByFn(index: number, item: T): any {
    return item.id || index;
  }
  
  irAPagina(pagina: number) {
    if (pagina >= 0 && pagina < this.totalPaginas && pagina !== this.paginaActual) {
      this.paginaActual = pagina;
      this.cargarItems();
    }
  }
  
  obtenerPaginasVisibles(): number[] {
    const paginas: number[] = [];
    const rango = 2;
    
    let inicio = Math.max(0, this.paginaActual - rango);
    let fin = Math.min(this.totalPaginas - 1, this.paginaActual + rango);
    
    if (fin - inicio < 4) {
      if (inicio === 0) {
        fin = Math.min(this.totalPaginas - 1, inicio + 4);
      } else if (fin === this.totalPaginas - 1) {
        inicio = Math.max(0, fin - 4);
      }
    }
    
    for (let i = inicio; i <= fin; i++) {
      paginas.push(i);
    }
    
    return paginas;
  }
  
  isFieldInvalid(fieldKey: string): boolean {
    const field = this.formularioModal.get(fieldKey);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }
  
  getFieldError(fieldKey: string, fieldLabel: string): string {
    const field = this.formularioModal.get(fieldKey);
    if (!field || !field.errors) return '';
    
    if (field.errors['required']) return `${fieldLabel} es requerido`;
    if (field.errors['min']) return `${fieldLabel} debe ser mayor a ${field.errors['min'].min}`;
    if (field.errors['max']) return `${fieldLabel} debe ser menor a ${field.errors['max'].max}`;
    if (field.errors['pattern']) return `${fieldLabel} tiene un formato inválido`;
    
    return 'Campo inválido';
  }
  
  getFieldColumnClass(type: string): string {
    return type === 'textarea' ? 'col-12' : 'col-md-6';
  }

  private mapItemToFormData(item: T): any {
    // IF hay callback personalizado, usarlo
    if (this.config.mapItemToForm) {
      return this.config.mapItemToForm(item);
    }
    
    // Sino, mapeo automatico
    const formData: any = {};
    this.config.formFields.forEach(field => {
      formData[field.key] = this.getNestedValue(item, field.key);
    });
    
    return formData;
  }

  canDelete(item: T): boolean {
  // Si el item tiene propiedad 'activo', check que sea true
    if ('activo' in item) {
      return item.activo === true;
    }
    
    // Si no tiene 'activo', siempre se puede eliminar
    return true;
  }
}
