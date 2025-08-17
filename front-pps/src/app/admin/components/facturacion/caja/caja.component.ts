import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

// Servicios existentes
import { FacturaService } from '../services/factura.service';
import { ProductoService } from '../../../../core/services/producto.service';

// Interfaces existentes  
import { 
  CrearFacturaDTO, 
  DetalleFacturaDTO,
  FormaPago,
  Sede,
  Producto 
} from '../shared/interfaces/factura.interfaces';
import { ReparacionService } from '../../../../core/services/reparacion.service';

@Component({
  selector: 'app-caja',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './caja.component.html',
  styleUrl: './caja.component.css'
})
export class CajaComponent implements OnInit, OnDestroy {

  // ============= FORMS =============
  productoForm!: FormGroup;
  reparacionForm!: FormGroup;
  pagoForm!: FormGroup;

  // ============= DATOS PRINCIPALES =============
  productosEnFactura: DetalleFacturaDTO[] = [];
  reparacionesEnFactura: number[] = []; // Solo IDs
  
  // ============= ESTADO UI =============
  cargandoProducto = false;
  cargandoPago = false;
  error: string | null = null;
  
  // ============= DATOS PARA DROPDOWNS =============
  sedes: Sede[] = [];
  formasPago: FormaPago[] = [];
  
  // ============= TOTALES =============
  totalProductos = 0;
  totalServicios = 0;
  totalGeneral = 0;

  private destroy$ = new Subject<void>();

  // ============= CACHES =============
  private reparacionesCache = new Map<number, any>();
  private productosCache = new Map<number, Producto>();

  constructor(
    private fb: FormBuilder,
    private facturaService: FacturaService,
    private productoService: ProductoService,
    private reparacionService: ReparacionService
  ) {}

  ngOnInit() {
    this.inicializarForms();
    this.cargarDatosIniciales();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ============= INICIALIZACIÓN =============

  inicializarForms() {
    // Form para agregar productos
    this.productoForm = this.fb.group({
      codigoProducto: ['', [Validators.required, Validators.pattern(/^\d+$/)]]
    });

    // Form para agregar reparaciones  
    this.reparacionForm = this.fb.group({
      idReparacion: ['', [Validators.required, Validators.pattern(/^\d+$/)]]
    });

    // Form para procesar pago
    this.pagoForm = this.fb.group({
      sedeId: ['', Validators.required],
      formaPagoId: ['', Validators.required],
      clienteCelular: [''],
      clienteEmail: ['', Validators.email]
    });
  }

  cargarDatosIniciales() {
    // Cargar sedes
    this.facturaService.getSedes()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (sedes) => {
          this.sedes = sedes;
          console.log('Sedes cargadas:', sedes.length);
        },
        error: (err) => console.error('Error cargando sedes:', err)
      });

    // Cargar formas de pago
    this.facturaService.getFormasPago()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (formasPago) => {
          this.formasPago = formasPago;
          console.log('Formas de pago cargadas:', formasPago.length);
        },
        error: (err) => console.error('Error cargando formas de pago:', err)
      });
  }

  // ============= PRODUCTOS =============

  agregarProducto() {
    if (this.productoForm.invalid) return;

    const codigo = this.productoForm.value.codigoProducto;
    this.validarYAgregarProducto(codigo);
  }

  validarYAgregarProducto(codigo: number) {
    this.cargandoProducto = true;
    this.error = null;

    this.productoService.getById(codigo)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (producto: Producto) => {
          // Verificar que esté activo y tenga stock
          if (!producto.activo) {
            this.error = 'Producto inactivo';
            this.cargandoProducto = false; // resetear
            return;
          }
          if (producto.stock <= 0) {
            this.error = 'Sin stock disponible';
            this.cargandoProducto = false; // resetear 
            return;
          }

          // Agregar a la lista
          this.agregarProductoALista(producto);
          this.productoForm.reset();
          this.cargandoProducto = false; // resetear
        },
        error: (err: any) => {
          console.error('Error buscando producto:', err);
          this.error = 'Producto no encontrado';
          this.cargandoProducto = false; // resetear en error
        }
    });
  }

  agregarProductoALista(producto: Producto) {
    // Guardar en cache para mostrar datos
    this.productosCache.set(producto.id, producto);
    
    // Verificar si ya existe en la lista
    const existente = this.productosEnFactura.find(p => p.productoId === producto.id);
    
    if (existente) {
      // Incrementar cantidad
      existente.cantidad++;
    } else {
      // Agregar nuevo con precio del producto (editable)
      const detalle: DetalleFacturaDTO = {
        productoId: producto.id,
        cantidad: 1,
        precio: producto.precio  // Precio inicial del producto
      };
      this.productosEnFactura.push(detalle);
    }

    this.calcularTotales();
    console.log('Producto agregado:', producto.nombre);
  }

  quitarProducto(index: number) {
    const producto = this.productosEnFactura[index];
    
    // Quitar del array
    this.productosEnFactura.splice(index, 1);
    
    // Si no hay más productos con este ID, limpiar cache
    const tieneOtroProducto = this.productosEnFactura.some(p => p.productoId === producto.productoId);
    if (!tieneOtroProducto) {
      this.productosCache.delete(producto.productoId);
    }
    
    this.calcularTotales();
    console.log('Producto removido');
  }

  actualizarCantidad(index: number, nuevaCantidad: any) {
    const cantidad = parseInt(nuevaCantidad) || 0;
    
    if (cantidad <= 0) {
        this.quitarProducto(index);
        return;
    }
    
    this.productosEnFactura[index].cantidad = cantidad;
    this.calcularTotales();
  }

  actualizarPrecio(index: number, nuevoPrecio: any) {
    const precio = parseFloat(nuevoPrecio) || 0;
    
    if (precio < 0) {
      this.error = 'El precio no puede ser negativo';
      return;
    }
    
    this.productosEnFactura[index].precio = precio;
    this.calcularTotales();
    console.log('Precio actualizado:', precio);
  }

  getPrecioOriginal(productoId: number): number {
    const producto = this.productosCache.get(productoId);
    return producto?.precio || 0;
  }

  // ============= REPARACIONES =============

  agregarReparacion() {
    if (this.reparacionForm.invalid) return;

    const idReparacion = this.reparacionForm.value.idReparacion;
    
    // Verificar que no esté ya agregada
    if (this.reparacionesEnFactura.includes(idReparacion)) {
      this.error = 'Reparación ya agregada';
      return;
    }

    // VALIDAR que la reparación existe
    this.reparacionService.getById(idReparacion)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (reparacion: any) => {
          console.log('Reparación encontrada:', reparacion);
          
          // Verificar que esté activa
          if (!reparacion.activo) {
            this.error = 'Reparación inactiva';
            return;
          }
          
          // Verificar que NO esté ya entregada/facturada
          if (reparacion.fechaEntrega) {
            this.error = 'Reparación ya entregada';
            return;
          }
          
          // Guardar en cache para cálculos
          this.reparacionesCache.set(idReparacion, reparacion);
          // Todo OK - Agregar a la lista
          this.reparacionesEnFactura.push(idReparacion);
          this.reparacionForm.reset();
          this.calcularTotales();
          console.log('Reparación agregada correctamente');
        },
        error: (err: any) => {
          console.error('Error buscando reparación:', err);
          this.error = 'Reparación no encontrada';
        }
    });
  }

  quitarReparacion(index: number) {
    const idReparacion = this.reparacionesEnFactura[index];
    
    // Quitar del array
    this.reparacionesEnFactura.splice(index, 1);
    
    // Quitar del cache también
    this.reparacionesCache.delete(idReparacion);
    
    // Recalcular totales
    this.calcularTotales();
    
    console.log('Reparación removida:', idReparacion);
  }

  // ============= CÁLCULOS =============

  calcularTotales() {
    // Total productos
    this.totalProductos = this.productosEnFactura.reduce((sum, detalle) => {
      const precio = detalle.precio || 0;
      return sum + (precio * detalle.cantidad);
    }, 0);

    // Total servicios - usar precios reales del cache
    this.totalServicios = this.reparacionesEnFactura.reduce((sum, idReparacion) => {
      const reparacion = this.reparacionesCache.get(idReparacion);
      const precio = reparacion?.precio || 500; // Fallback a 500 si no hay precio
      return sum + precio;
    }, 0);

    // Total general
    this.totalGeneral = this.totalProductos + this.totalServicios;
  }


  // ============= PROCESAR PAGO =============

  procesarFactura() {
    if (this.pagoForm.invalid) {
      this.error = 'Complete los datos obligatorios';
      return;
    }

    if (this.productosEnFactura.length === 0 && this.reparacionesEnFactura.length === 0) {
      this.error = 'Agregue al menos un producto o servicio';
      return;
    }

    this.cargandoPago = true;
    this.error = null;

    // Construir DTO SIN usuarioId
    const facturaDTO = {
      sedeId: this.pagoForm.value.sedeId,
      formaPagoId: this.pagoForm.value.formaPagoId,
      clienteCelular: this.pagoForm.value.clienteCelular || undefined,
      clienteEmail: this.pagoForm.value.clienteEmail || undefined,
      productos: this.productosEnFactura,
      reparacionIds: this.reparacionesEnFactura
    };

    // Usar método específico para caja
    this.facturaService.createDesdeCaja(facturaDTO)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (factura) => {
          console.log('Factura creada desde caja:', factura);
          this.limpiarCaja();
          // TODO: Mostrar modal de éxito o redireccionar
        },
        error: (err) => {
          console.error('Error creando factura:', err);
          this.error = 'Error al procesar la factura';
        },
        complete: () => {
          this.cargandoPago = false;
        }
      });
  }

  limpiarCaja() {
    this.productosEnFactura = [];
    this.reparacionesEnFactura = [];
    this.productosCache.clear();
    this.reparacionesCache.clear();
    this.productoForm.reset();
    this.reparacionForm.reset();
    this.pagoForm.reset();
    this.calcularTotales();
    console.log('Caja limpiada');
  }

  // ============= HELPERS =============

  getProductoNombre(productoId: number): string {
    const producto = this.productosCache.get(productoId);
    return producto?.nombre || `Producto #${productoId}`;
  }

  onEnterProducto(event: KeyboardEvent) {
    if (event.key === 'Enter') {
        event.preventDefault();
        this.agregarProducto();
    }
  }

  onEnterReparacion(event: KeyboardEvent) {
    if (event.key === 'Enter') {
        event.preventDefault();
        this.agregarReparacion();
    }
  }

  getReparacionNombre(reparacionId: number): string {
    const reparacion = this.reparacionesCache.get(reparacionId);
    return reparacion?.detalles || `Reparación #${reparacionId}`;
  }

  getReparacionPrecio(reparacionId: number): number {
    const reparacion = this.reparacionesCache.get(reparacionId);
    return reparacion?.precio || 500;
  }
}
