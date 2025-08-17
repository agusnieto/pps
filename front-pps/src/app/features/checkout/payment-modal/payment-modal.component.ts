import { Component, Input, Output, EventEmitter, AfterViewInit, OnDestroy, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

// Declarar MercadoPago para TypeScript
declare var MercadoPago: any;

@Component({
  selector: 'app-payment-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './payment-modal.component.html',
  styleUrl: './payment-modal.component.css'
})
export class PaymentModalComponent implements AfterViewInit, OnDestroy {
  
  @Input() showModal: boolean = false;
  @Input() facturaData: any;
  @Input() totalAmount: number = 0;
  
  @Output() paymentSuccess = new EventEmitter<any>();
  @Output() paymentError = new EventEmitter<any>();
  @Output() modalClose = new EventEmitter<void>();

  isProcessing = false;
  paymentBrickController: any = null;

  constructor(private http: HttpClient) {}

  ngAfterViewInit() {
    // Solo inicializar si el modal está visible
    if (this.showModal) {
      this.initPaymentBrick();
    }
  }

  ngOnChanges() {
    // Reinicializar cuando showModal cambia a true
    if (this.showModal) {
      setTimeout(() => {
        this.initPaymentBrick();
      }, 100);
    }
  }

  ngOnDestroy() {
    this.destroyPaymentBrick();
  }

  // Método público para inicializar desde el padre
  initializePaymentBrick() {
    if (this.showModal) {
      setTimeout(() => {
        this.initPaymentBrick();
      }, 100); // Pequeño delay para que el DOM esté listo
    }
  }

  private async initPaymentBrick() {
    try {
      // Verificar si ya está cargado MercadoPago
      if (typeof MercadoPago === 'undefined') {
        await this.loadMercadoPagoScript();
      }

      // Destruir brick anterior si existe
      this.destroyPaymentBrick();

      const mp = new MercadoPago(environment.key, {
        locale: 'es-AR'
      });
      
      const bricksBuilder = mp.bricks();
      
      const settings = {
        initialization: {
          amount: this.totalAmount,
          payer: {
            firstName: "",
            lastName: "",
            email: "",
          },
        },
        customization: {
          visual: {
            style: {
              theme: "default",
            },
          },
          paymentMethods: {
            creditCard: "all",
            debitCard: "all",
            maxInstallments: 1
          },
        },
        callbacks: {
          onReady: () => {
            console.log('Payment Brick listo en modal');
            this.isProcessing = false;
          },
          onSubmit: async ({ selectedPaymentMethod, formData }: { selectedPaymentMethod: any, formData: any }) => {
            console.log('Procesando pago desde modal:', { selectedPaymentMethod, formData });
            return this.processPayment(formData);
          },
          onError: (error: any) => {
            console.error('Error en Payment Brick:', error);
            this.isProcessing = false;
          },
        },
      };

      // Crear el Payment Brick en el modal
      this.paymentBrickController = await bricksBuilder.create(
        "payment",
        "modalPaymentBrick_container", 
        settings
      );

      console.log('Payment Brick modal creado exitosamente');

    } catch (error) {
      console.error('Error inicializando Payment Brick en modal:', error);
    }
  }

  private loadMercadoPagoScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      // Verificar si ya está cargado
      if (typeof MercadoPago !== 'undefined') {
        resolve();
        return;
      }

      // Verificar si el script ya existe
      const existingScript = document.querySelector('script[src="https://sdk.mercadopago.com/js/v2"]');
      if (existingScript) {
        existingScript.addEventListener('load', () => resolve());
        return;
      }

      // Crear script tag
      const script = document.createElement('script');
      script.src = 'https://sdk.mercadopago.com/js/v2';
      script.onload = () => {
        console.log('MercadoPago SDK cargado en modal');
        resolve();
      };
      script.onerror = () => {
        console.error('Error cargando MercadoPago SDK');
        reject();
      };
      
      document.head.appendChild(script);
    });
  }

  private async processPayment(formData: any): Promise<void> {
    try {
      this.isProcessing = true;
      console.log('Procesando pago desde modal...');

      // Construir PaymentDTO con los datos de factura del checkout
      const paymentDTO = {
        factura: {
          ...this.facturaData,
          // Sobrescribir con datos del Payment Brick
          clienteNombre: formData.payer?.first_name || 'Cliente',
          clienteApellido: formData.payer?.last_name || null,
          clienteEmail: formData.payer?.email,
          clienteDocumento: formData.payer?.identification?.number || null,
        },
        token: formData.token,
        paymentMethodId: formData.payment_method_id,
        installments: formData.installments || 1,
        email: formData.payer?.email,
        amount: this.totalAmount
      };

      console.log('Enviando pago desde modal:', paymentDTO);

      // Llamar al backend
      const response = await this.http.post<any>(
        `${environment.apiUrl}${environment.endpoints.payments}/process`, 
        paymentDTO,
        { withCredentials: true }
      ).toPromise();

      console.log('Respuesta del pago:', response);
      
      this.isProcessing = false;

      // AUTO-CERRAR EL MODAL
      if (response.success) {
        console.log('Pago exitoso - cerrando modal automáticamente');
        this.paymentSuccess.emit(response);
        // El modal se cierra automáticamente desde el padre
      } else {
        console.log('Pago falló - cerrando modal automáticamente');
        this.paymentError.emit(response);
        // El modal se cierra automáticamente desde el padre
      }

    } catch (error) {
      console.error('Error procesando pago desde modal:', error);
      this.isProcessing = false;
      
      // AUTO-CERRAR EN CASO DE ERROR TECNICO
      this.paymentError.emit({
        success: false,
        errorMessage: 'Error técnico procesando el pago'
      });
      
      throw error;
    }
  }

  // Cerrar modal
  closeModal() {
    this.destroyPaymentBrick();
    this.modalClose.emit();
  }

  // Destruir Payment Brick para evitar memory leaks
  private destroyPaymentBrick() {
    if (this.paymentBrickController) {
      try {
        // MercadoPago no tiene método destroy oficial, pero limpiamos el container
        const container = document.getElementById('modalPaymentBrick_container');
        if (container) {
          container.innerHTML = '';
        }
        this.paymentBrickController = null;
        console.log('Payment Brick destruido');
      } catch (error) {
        console.warn('Error destruyendo Payment Brick:', error);
      }
    }
  }

  // Metodo para obtener mensaje de error amigable
  getErrorMessage(statusDetail: string): string {
    switch(statusDetail) {
      case 'cc_rejected_other_reason': 
        return 'Tarjeta rechazada. Contactá a tu banco para más información.';
      case 'pending_contingency': 
        return 'Pago en revisión. Te notificaremos el resultado por email.';
      case 'cc_rejected_call_for_authorize': 
        return 'Llamá a tu banco para autorizar el pago.';
      case 'cc_rejected_insufficient_amount': 
        return 'Fondos insuficientes en tu tarjeta.';
      case 'cc_rejected_bad_filled_security_code': 
        return 'Código de seguridad incorrecto. Verificá el CVV.';
      case 'cc_rejected_bad_filled_date': 
        return 'Fecha de vencimiento incorrecta.';
      case 'cc_rejected_bad_filled_other': 
        return 'Datos de tarjeta incorrectos. Verificá la información.';
      default: 
        return 'Error procesando el pago. Por favor, intentá nuevamente.';
    }
  }
}