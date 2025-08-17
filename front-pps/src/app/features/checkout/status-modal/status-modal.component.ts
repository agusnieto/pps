import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

export interface PaymentResult {
  success: boolean;
  paymentId: string;
  status: string;
  factura?: any;
  errorMessage?: string;
}

@Component({
  selector: 'app-status-modal',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <!-- Status Modal Backdrop -->
    <div class="modal-backdrop" 
         *ngIf="showModal" 
         (click)="handleBackdropClick($event)"
         [class.show]="showModal">
      
      <!-- Modal container -->
      <div class="modal-container" 
           (click)="$event.stopPropagation()"
           [class.success]="paymentResult?.success"
           [class.error]="!paymentResult?.success">
        
        <!-- Status Icon -->
        <div class="status-icon-container">
          <div class="status-icon" [ngClass]="getStatusIconClass()">
            <i [class]="getIconClass()"></i>
          </div>
        </div>

        <!-- Modal Header -->
        <div class="modal-header">
          <h2 class="status-title">{{ getTitle() }}</h2>
          <p class="status-subtitle">{{ getSubtitle() }}</p>
        </div>

        <!-- Modal Body -->
        <div class="modal-body">
          
          <!-- Success Details -->
          <div class="payment-details" *ngIf="paymentResult?.success && paymentResult?.factura">
            <div class="details-card">
              <h6><i class="bi bi-receipt-cutoff"></i> Detalles de tu compra</h6>
              
              <div class="detail-row">
                <span class="detail-label">Factura #:</span>
                <span class="detail-value">#{{ paymentResult?.factura?.id }}</span>
              </div>
              
              <div class="detail-row">
                <span class="detail-label">Pago ID:</span>
                <span class="detail-value">{{ paymentResult?.paymentId }}</span>
              </div>
              
              <div class="detail-row">
                <span class="detail-label">Total pagado:</span>
                <span class="detail-value total-amount">\${{ calculateTotal() | number:'1.0-0' }}</span>
              </div>
              
              <div class="detail-row">
                <span class="detail-label">Método de pago:</span>
                <span class="detail-value">{{ paymentResult?.factura?.formaPago?.nombre }}</span>
              </div>
              
              <div class="detail-row">
                <span class="detail-label">Retiro en:</span>
                <span class="detail-value">{{ paymentResult?.factura?.sede?.nombre }}</span>
              </div>
              
              <div class="detail-row">
                <span class="detail-label">Dirección:</span>
                <span class="detail-value">{{ paymentResult?.factura?.sede?.direccion }}</span>
              </div>
            </div>

            <!-- Products List -->
            <div class="products-card" *ngIf="paymentResult?.factura?.detalles?.length > 0">
              <h6><i class="bi bi-bag-check"></i> Productos</h6>
              <div class="product-list">
                <div class="product-item" *ngFor="let detalle of paymentResult?.factura.detalles">
                  <div class="product-info">
                    <span class="product-name">{{ getProductName(detalle) }}</span>
                    <span class="product-quantity">x{{ detalle.cantidad }}</span>
                  </div>
                  <span class="product-price">\${{ detalle.precio * detalle.cantidad | number:'1.0-0' }}</span>
                </div>
              </div>
            </div>

            <!-- Next Steps -->
            <div class="next-steps-card">
              <h6><i class="bi bi-info-circle"></i> Próximos pasos</h6>
              <ul class="steps-list">
                <li><i class="bi bi-check2"></i> Guardá el número de factura: <strong>#{{ paymentResult?.factura?.id }}</strong></li>
                <li><i class="bi bi-clock"></i> Retirá tus productos en <strong>{{ paymentResult?.factura?.sede?.nombre }}</strong></li>
                <li><i class="bi bi-calendar3"></i> Horarios: Lun-Sáb 9:00-18:00hs</li>
              </ul>
            </div>
          </div>

          <!-- Error Details -->
          <div class="error-details" *ngIf="!paymentResult?.success">
            <div class="error-card">
              <h6><i class="bi bi-exclamation-triangle"></i> ¿Qué pasó?</h6>
              <p class="error-message">{{ getErrorMessage() }}</p>
              
              <div class="error-suggestions">
                <h6>Podés intentar:</h6>
                <ul>
                  <li>Verificar los datos de tu tarjeta</li>
                  <li>Usar otra tarjeta o método de pago</li>
                  <li>Contactar a tu banco si el problema persiste</li>
                  <li>Intentar nuevamente en unos minutos</li>
                </ul>
              </div>
            </div>
          </div>

        </div>

        <!-- Modal Footer -->
        <div class="modal-footer">
          <div class="footer-actions">
            
            <!-- Success Actions -->
            <ng-container *ngIf="paymentResult?.success">
              <button type="button" 
                      class="btn btn-success btn-lg"
                      (click)="handleGoHome()">
                <i class="bi bi-house-door"></i>
                Ir al inicio
              </button>
              
              <button type="button" 
                      class="btn btn-outline-success"
                      (click)="handlePrintReceipt()">
                <i class="bi bi-printer"></i>
                Imprimir comprobante
              </button>
            </ng-container>
            
            <!-- Error Actions -->
            <ng-container *ngIf="!paymentResult?.success">
              <button type="button" 
                      class="btn btn-primary btn-lg"
                      (click)="handleRetry()">
                <i class="bi bi-arrow-repeat"></i>
                Intentar nuevamente
              </button>
              
              <button type="button" 
                      class="btn btn-outline-secondary"
                      (click)="handleGoBack()">
                <i class="bi bi-arrow-left"></i>
                Volver al carrito
              </button>
            </ng-container>
          </div>
        </div>

        <!-- Close Button -->
        <button type="button" 
                class="btn-close-custom" 
                (click)="closeModal()">
          <i class="bi bi-x-lg"></i>
        </button>

      </div>
    </div>
  `,
  styleUrl: './status-modal.component.css'
})
export class StatusModalComponent {
  @Input() showModal = false;
  @Input() paymentResult: PaymentResult | null = null;

  @Output() modalClose = new EventEmitter<void>();
  @Output() retryPayment = new EventEmitter<void>();
  @Output() goToHome = new EventEmitter<void>();
  @Output() goToCart = new EventEmitter<void>();

  // ===== UI HELPER METHODS =====

  getStatusIconClass(): string {
    if (!this.paymentResult) return 'status-pending';
    return this.paymentResult.success ? 'status-success' : 'status-error';
  }

  getIconClass(): string {
    if (!this.paymentResult) return 'bi bi-hourglass-split';
    return this.paymentResult.success ? 'bi bi-check-circle-fill' : 'bi bi-x-circle-fill';
  }

  getTitle(): string {
    if (!this.paymentResult) return 'Procesando...';
    return this.paymentResult.success ? '¡Pago exitoso!' : 'Error en el pago';
  }

  getSubtitle(): string {
    if (!this.paymentResult) return 'Verificando tu pago...';
    
    if (this.paymentResult.success) {
      return '¡Tu compra se procesó correctamente! Ya podés retirar tus productos.';
    } else {
      return 'Hubo un problema al procesar tu pago. No te preocupes, podés intentar nuevamente.';
    }
  }

  calculateTotal(): number {
    if (!this.paymentResult?.factura?.detalles) return 0;
    
    return this.paymentResult.factura.detalles.reduce((total: number, detalle: any) => {
      return total + (detalle.precio * detalle.cantidad);
    }, 0);
  }

  getProductName(detalle: any): string {
    return detalle.producto?.nombre || `Producto ID: ${detalle.productoId || detalle.producto_id}`;
  }

  getErrorMessage(): string {
    if (!this.paymentResult?.errorMessage) return 'Error desconocido';
    
    const errorCode = this.paymentResult.errorMessage.split(': ')[1] || this.paymentResult.errorMessage;
    
    switch(errorCode) {
      case 'cc_rejected_other_reason': 
        return 'Tu tarjeta fue rechazada. Te recomendamos contactar a tu banco para obtener más información.';
      case 'cc_rejected_call_for_authorize': 
        return 'Necesitás autorizar el pago con tu banco. Llamá al número que figura en tu tarjeta.';
      case 'cc_rejected_insufficient_amount': 
        return 'No tenés fondos suficientes en tu tarjeta. Verificá tu saldo o usá otra tarjeta.';
      case 'cc_rejected_bad_filled_security_code': 
        return 'El código de seguridad (CVV) es incorrecto. Verificá el código de 3 dígitos en el reverso de tu tarjeta.';
      case 'cc_rejected_bad_filled_date': 
        return 'La fecha de vencimiento es incorrecta. Verificá el mes y año de vencimiento de tu tarjeta.';
      case 'cc_rejected_bad_filled_other': 
        return 'Hay un error en los datos de tu tarjeta. Verificá que el número, fecha y código sean correctos.';
      default: 
        return 'Ocurrió un error inesperado. Por favor, intentá nuevamente en unos minutos.';
    }
  }

  // ===== EVENT HANDLERS =====

  handleBackdropClick(event: Event) {
    // No cerrar en backdrop para que el usuario lea bien el resultado
    event.stopPropagation();
  }

  closeModal() {
    this.modalClose.emit();
  }

  handleGoHome() {
    this.goToHome.emit();
  }

  handleRetry() {
    this.retryPayment.emit();
  }

  handleGoBack() {
    this.goToCart.emit();
  }

  handlePrintReceipt() {
    
    const content = this.generateReceiptContent();
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(content);
      printWindow.document.close();
      printWindow.print();
    }
  }

  private generateReceiptContent(): string {
    const factura = this.paymentResult?.factura;
    
    return `
      <html>
        <head>
          <title>Comprobante de Compra #${factura?.id}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .detail { margin: 10px 0; }
            .total { font-weight: bold; font-size: 1.2em; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Comprobante de Compra</h1>
          </div>
          
          <div class="detail"><strong>Factura #:</strong> ${factura?.id}</div>
          <div class="detail"><strong>Fecha:</strong> ${new Date().toLocaleDateString()}</div>
          <div class="detail"><strong>Pago ID:</strong> ${this.paymentResult?.paymentId}</div>
          <div class="detail"><strong>Cliente:</strong> ${factura?.clienteNombre} ${factura?.clienteApellido || ''}</div>
          
          <h3>Productos:</h3>
          ${factura?.detalles?.map((detalle: any) => 
            `<div class="detail">${this.getProductName(detalle)} x${detalle.cantidad} - ${detalle.precio * detalle.cantidad}</div>`
          ).join('')}
          
          <div class="total">Total: ${this.calculateTotal()}</div>
          
          <div style="margin-top: 30px;">
            <strong>Retiro en:</strong> ${factura?.sede?.nombre}<br>
            <strong>Dirección:</strong> ${factura?.sede?.direccion}<br>
            <strong>Horarios:</strong> Lun-Sáb 9:00-18:00hs
          </div>
        </body>
      </html>
    `;
  }
}
