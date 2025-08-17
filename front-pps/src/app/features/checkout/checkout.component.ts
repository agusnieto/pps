import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { CarritoService } from '../../core/services/carrito.service';
import { CheckoutService, FacturaRequest, DetalleFacturaRequest, Sede, FormaPago } from '../../core/services/checkout.service';
import { Carrito } from '../../core/models/carrito.model';
import { PaymentModalComponent } from './payment-modal/payment-modal.component';
import { environment } from '../../../environments/environment';
import { StatusModalComponent, PaymentResult } from './status-modal/status-modal.component';


// Declarar MercadoPago para TypeScript
declare var MercadoPago: any;

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, PaymentModalComponent, StatusModalComponent], // ← AGREGAR StatusModalComponent
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css'
})
export class CheckoutComponent implements OnInit, AfterViewInit {
  checkoutForm: FormGroup;
  carrito: Carrito = { items: [], total: 0, cantidadTotal: 0 };
  sedes: Sede[] = [];
  formasPago: FormaPago[] = [];
  procesandoCompra = false;

  // Variables del modal de pago
  showPaymentModal = false;
  facturaData: any;

  // Modal status brick
  showStatusModal = false;
  paymentResult: PaymentResult | null = null;

  constructor(
    private fb: FormBuilder,
    private carritoService: CarritoService,
    private checkoutService: CheckoutService,
    private router: Router
  ) {
    this.checkoutForm = this.fb.group({      
      clienteTelefono: [''],
      clienteCelular: [''],
    });
  }

  ngOnInit() {
    this.carritoService.carrito$.subscribe(carrito => {
      this.carrito = carrito;
    });

  }

  ngAfterViewInit() {
    this.initBrandBrick();
  }

  private async initBrandBrick() {
    try {
      // Cargar MercadoPago SDK si no está disponible
      if (typeof MercadoPago === 'undefined') {
        await this.loadMercadoPagoScript();
      }

      const mp = new MercadoPago(environment.key, {
        locale: 'es-AR'
      });
      
      const bricksBuilder = mp.bricks();
      
      const settings = {
        customization: {
          texts: {
            valueProp: 'payment_methods',
            align: 'center',
            useCustomFont: false,
            size: 'medium',
            fontWeight: 'semibold',
            color: 'secondary',
          },
          paymentMethods: {
            excludedPaymentMethods: [],
            excludedPaymentTypes: [],
            maxInstallments: 12,
            interestFreeInstallments: false,
          },
          visual: {
            backgroundColor: 'white', 
            hideMercadoPagoLogo: false,
            border: true,
            borderColor: 'light',
            contentAlign: 'center',
            borderWidth: '1px',
            borderRadius: '8px',
            verticalPadding: '12px',
            horizontalPadding: '16px',
          },
        },
        callbacks: {
          onReady: () => {
          },
        },
      };

      await bricksBuilder.create('brand', 'checkoutBrandBrick_container', settings);

    } catch (error) {
    }
  }

  private loadMercadoPagoScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (typeof MercadoPago !== 'undefined') {
        resolve();
        return;
      }

      const existingScript = document.querySelector('script[src="https://sdk.mercadopago.com/js/v2"]');
      if (existingScript) {
        existingScript.addEventListener('load', () => resolve());
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://sdk.mercadopago.com/js/v2';
      script.onload = () => resolve();
      script.onerror = () => reject();
      document.head.appendChild(script);
    });
  }

  onConfirmarCompra() {
    if (this.carrito.items.length > 0) {
      
      this.facturaData = this.buildFacturaData();
      
      this.showPaymentModal = true;
    } else {
      alert('No hay productos en el carrito.');
    }
  }

  private buildFacturaData(): any {
    const productos: DetalleFacturaRequest[] = this.carrito.items.map(item => ({
      productoId: item.producto.id,
      cantidad: item.cantidad,
      precio: item.producto.precio
    }));

    return {
      usuarioId: 5,               // Hardcodeado
      sedeId: 1,                  // Hardcodeado
      formaPagoId: 7,             // Hardcodeado
      clienteTelefono: this.checkoutForm.get('clienteTelefono')?.value || null,
      clienteCelular: this.checkoutForm.get('clienteCelular')?.value || null,
      // Estos se llenan con datos del Payment Brick:
      clienteNombre: null,
      clienteApellido: null, 
      clienteEmail: null,
      clienteDocumento: null,
      productos: productos,
      reparacionIds: []
    };
  }

  onPaymentSuccess(paymentData: any) {
    this.showPaymentModal = false;
    
    this.paymentResult = {
      success: true,
      paymentId: paymentData.paymentId,
      status: paymentData.status,
      factura: paymentData.factura
    };
    
    this.showStatusModal = true;
  }


  onPaymentError(error: any) {
    console.error('Error de pago en checkout:', error);
    
    this.showPaymentModal = false;
    this.procesandoCompra = false;
    
    this.paymentResult = {
      success: false,
      paymentId: error.paymentId || '',
      status: error.status || 'rejected',
      errorMessage: error.errorMessage || 'Error desconocido'
    };
    
    this.showStatusModal = true;
  }

  private getErrorMessage(errorMessage: string): string {
    if (errorMessage.includes('cc_rejected_other_reason')) {
      return 'Tarjeta rechazada. Contactá a tu banco para más información.';
    } else if (errorMessage.includes('cc_rejected_insufficient_amount')) {
      return 'Fondos insuficientes en tu tarjeta.';
    } else if (errorMessage.includes('cc_rejected_bad_filled_security_code')) {
      return 'Código de seguridad incorrecto. Verificá el CVV.';
    } else if (errorMessage.includes('cc_rejected_bad_filled_date')) {
      return 'Fecha de vencimiento incorrecta.';
    } else if (errorMessage.includes('cc_rejected_call_for_authorize')) {
      return 'Llamá a tu banco para autorizar el pago.';
    } else {
      return 'Error técnico procesando el pago.';
    }
  }

  onStatusModalClose() {
    this.showStatusModal = false;
    this.paymentResult = null;
  }

  onGoToCart() {
    
    this.showStatusModal = false;
    this.paymentResult = null;
    this.router.navigate(['/cart']);
  }

  onGoToHome() {
    
    this.carritoService.limpiarCarrito();
    this.showStatusModal = false;
    this.paymentResult = null;
    this.router.navigate(['/']);
  }

  onRetryPayment() {
    
    this.showStatusModal = false;
    this.paymentResult = null;
    
    setTimeout(() => {
      this.showPaymentModal = true;
    }, 300);
  }

  onModalClose() {
    this.showPaymentModal = false;
    this.procesandoCompra = false;
  }
}
