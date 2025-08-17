import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { FacturaService } from '../services/factura.service';
import { 
  Factura, 
  FacturaFiltros, 
  Usuario, 
  Sede, 
  FormaPago 
} from '../shared/interfaces/factura.interfaces';

@Component({
  selector: 'app-historial-facturas',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './historial-facturas.component.html',
  styleUrl: './historial-facturas.component.css'
})
export class HistorialFacturasComponent implements OnInit, OnDestroy {
  
  // Datos principales
  facturas: Factura[] = [];
  totalFacturas = 0;
  totalPaginas = 0;
  paginaActual = 0;
  tamanioPagina = 10;
  
  // Estado de la UI
  cargando = false;
  error: string | null = null;
  mostrarFiltros = true;
  
  // Forms
  filtrosForm!: FormGroup;
  
  // Datos para dropdowns
  usuarios: Usuario[] = [];
  sedes: Sede[] = [];
  formasPago: FormaPago[] = [];
  
  // Modal de detalles
  mostrarModalDetalle = false;
  facturaDetalle: Factura | null = null;
  
  private destroy$ = new Subject<void>();
  
  constructor(
    private facturaService: FacturaService,
    private fb: FormBuilder
  ) {}
  
  ngOnInit() {
    this.inicializarForm();
    this.cargarDatosIniciales();
    this.cargarFacturas();
  }
  
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  inicializarForm() {
    this.filtrosForm = this.fb.group({
      usuarioId: [''],
      sedeId: [''],
      formaPagoId: [''],
      fechaDesde: [''],
      fechaHasta: [''],
      activo: [''] // '' = todos, 'true' = activos, 'false' = cancelados
    });
  }
  
  cargarDatosIniciales() {
    // Cargar usuarios para filtro
    this.facturaService.getUsuarios()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.usuarios = response.content || response;
          console.log('Usuarios cargados:', this.usuarios.length);
        },
        error: (err) => console.error('Error cargando usuarios:', err)
      });
    
    // Cargar sedes para filtro
    this.facturaService.getSedes()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (sedes) => {
          this.sedes = sedes;
          console.log('Sedes cargadas:', this.sedes.length);
        },
        error: (err) => console.error('Error cargando sedes:', err)
      });
    
    // Cargar formas de pago para filtro
    this.facturaService.getFormasPago()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (formasPago) => {
          this.formasPago = formasPago;
          console.log('Formas de pago cargadas:', this.formasPago.length);
        },
        error: (err) => console.error('Error cargando formas de pago:', err)
      });
  }
  
  cargarFacturas() {
    this.cargando = true;
    this.error = null;
    
    const filtros: FacturaFiltros = this.filtrosForm.value;
    
    // Convertir strings vacíos a undefined
    Object.keys(filtros).forEach(key => {
      if (filtros[key as keyof FacturaFiltros] === '') {
        filtros[key as keyof FacturaFiltros] = undefined as any;
      }
    });
    
    this.facturaService.getPage(filtros, this.paginaActual, this.tamanioPagina)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.facturas = response.content;
          this.totalFacturas = response.totalElements;
          this.totalPaginas = response.totalPages;
          this.cargando = false;
          console.log('Facturas cargadas:', this.facturas.length);
        },
        error: (err) => {
          console.error('Error al cargar facturas:', err);
          this.error = 'Error al cargar el historial de facturas';
          this.cargando = false;
        }
      });
  }
  
  // ============= FILTROS =============
  
  toggleFiltros() {
    this.mostrarFiltros = !this.mostrarFiltros;
  }
  
  aplicarFiltros() {
    this.paginaActual = 0;
    this.cargarFacturas();
  }
  
  limpiarFiltros() {
    this.filtrosForm.reset();
    this.paginaActual = 0;
    this.cargarFacturas();
  }
  
  // ============= ACCIONES =============
  
  cancelarFactura(factura: Factura) {
    if (!factura.activo) {
      alert('Esta factura ya está cancelada');
      return;
    }
    
    const mensaje = `¿Cancelar factura #${factura.id}?\n\n` +
                   `⚠️ ATENCIÓN: Esta acción:\n` +
                   `• Devolverá el stock de los productos\n` +
                   `• Desmarcará las reparaciones como entregadas\n` +
                   `• No se puede deshacer\n\n` +
                   `¿Continuar?`;
    
    if (confirm(mensaje)) {
      this.facturaService.cancelar(factura.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            console.log('Factura cancelada exitosamente');
            this.cargarFacturas(); // Recargar tabla
          },
          error: (err) => {
            console.error('Error al cancelar factura:', err);
            alert('Error al cancelar la factura');
          }
        });
    }
  }
  
  verDetalle(factura: Factura) {
    this.facturaDetalle = factura;
    this.mostrarModalDetalle = true;
  }
  
  cerrarModalDetalle() {
    this.mostrarModalDetalle = false;
    this.facturaDetalle = null;
  }
  
  // ============= PAGINACIÓN =============
  
  irAPagina(pagina: number) {
    if (pagina >= 0 && pagina < this.totalPaginas && pagina !== this.paginaActual) {
      this.paginaActual = pagina;
      this.cargarFacturas();
    }
  }
  
  obtenerPaginasVisibles(): number[] {
    const paginas: number[] = [];
    const rango = 2;
    
    let inicio = Math.max(0, this.paginaActual - rango);
    let fin = Math.min(this.totalPaginas - 1, this.paginaActual + rango);
    
    // Ajustar rango si es muy pequeño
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
  
  // ============= HELPERS =============
  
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
  
  calcularTotal(factura: Factura): number {
    return this.facturaService.calcularTotal(factura);
  }
  
  getDescripcionContenido(factura: Factura): string {
    return this.facturaService.getDescripcionContenido(factura);
  }
  
  getUsuarioDisplay(usuario: Usuario): string {
    return `${usuario.id} - ${usuario.apellido}, ${usuario.nombre}`;
  }
  
  getEstadoBadgeClass(activo: boolean): string {
    const resultado = activo ? 'bg-success' : 'bg-danger';
    return resultado;
  }

  getEstadoTexto(activo: boolean): string {
    const resultado = activo ? 'Facturado' : 'Cancelado';
    return resultado;
  }
  
  trackByFacturaId(index: number, factura: Factura): number {
    return factura.id;
  }

  /**
  * Verificar si una factura es del día actual (solo hoy se puede cancelar)
  */
  esDiaActual(fechaISO: string): boolean {
    const fechaFactura = new Date(fechaISO);
    const hoy = new Date();

    return fechaFactura.getDate() === hoy.getDate() &&
            fechaFactura.getMonth() === hoy.getMonth() &&
            fechaFactura.getFullYear() === hoy.getFullYear();
  }

  /**
  * Verificar si una factura se puede cancelar
  * Debe estar activa Y ser del día actual
  */
  puedeCancelar(factura: Factura): boolean {
    return factura.activo && this.esDiaActual(factura.fecha);
  }

  /**
  * Obtener el título/tooltip del botón cancelar
  */
  getTituloCancelar(factura: Factura): string {
    if (!factura.activo) {
        return 'Factura ya cancelada';
    }
    
    if (!this.esDiaActual(factura.fecha)) {
        return 'Solo se pueden cancelar facturas del día actual';
    }
    
    return 'Cancelar factura';
  }
}
