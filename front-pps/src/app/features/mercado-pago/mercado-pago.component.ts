import { Component, AfterViewInit, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

// Declarar MercadoPago para TypeScript
declare var MercadoPago: any;

@Component({
  selector: 'app-mercado-pago',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './mercado-pago.component.html',
  styleUrl: './mercado-pago.component.css'
})
export class MercadoPagoComponent implements OnInit, AfterViewInit {
  
  testForm: FormGroup;
  isProcessing = false;
  paymentResult: any = null;
  
  // Datos de prueba hardcodeados
  private testData = {
    facturaDTO: {
      usuarioId: 5, // Empleado de prueba
      sedeId: 1,    // Sede principal
      formaPagoId: 7, // MercadoPago (según tu data.sql)
      clienteNombre: "Juan",
      clienteApellido: "Pérez", 
      clienteEmail: "juan.perez@test.com",
      clienteTelefono: "11-1234-5678",
      productos: [
        {
          productoId: 1,
          cantidad: 1,
          precio: 25000
        }
      ],
      reparacionIds: [] // Sin reparaciones para el test
    }
  };

  constructor(
    private fb: FormBuilder,
    private http: HttpClient
  ) {
    this.testForm = this.fb.group({
      amount: [25000, [Validators.required, Validators.min(1)]],
      description: ['Test Payment - Guitarra Les Paul', Validators.required]
    });
  }

  ngOnInit() {
    console.log('MercadoPago Test Component inicializado');
  }

  ngAfterViewInit() {
    // Cargar SDK y inicializar Payment Brick
    this.loadMercadoPagoScript().then(() => {
      this.initPaymentBrick();
    });
  }

  private loadMercadoPagoScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      // Verificar si ya está cargado
      if (typeof MercadoPago !== 'undefined') {
        resolve();
        return;
      }

      // Crear script tag
      const script = document.createElement('script');
      script.src = 'https://sdk.mercadopago.com/js/v2';
      script.onload = () => {
        console.log('MercadoPago SDK cargado');
        resolve();
      };
      script.onerror = () => {
        console.error('Error cargando MercadoPago SDK');
        reject();
      };
      
      document.head.appendChild(script);
    });
  }

  private async initPaymentBrick() {
    try {
      const mp = new MercadoPago(environment.key, {
        locale: 'es-AR'
      });
      
      const bricksBuilder = mp.bricks();
      
      const settings = {
        initialization: {
          amount: this.testForm.get('amount')?.value,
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
            ticket: "all",
            bankTransfer: "all",
            maxInstallments: 6
          },
        },
        callbacks: {
          onReady: () => {
            console.log('Payment Brick listo para usar');
            this.isProcessing = false;
          },
          onSubmit: async ({ selectedPaymentMethod, formData }: { selectedPaymentMethod: any, formData: any }) => {
            console.log('Datos del Payment Brick:', { selectedPaymentMethod, formData });
            return this.processPayment(formData);
          },
          onError: (error: any) => {
            console.error('Error en Payment Brick:', error);
            this.isProcessing = false;
          },
        },
      };

      // Crear el Payment Brick
      const paymentBrickController = await bricksBuilder.create(
        "payment",
        "paymentBrick_container", 
        settings
      );

      console.log('Payment Brick creado exitosamente');

    } catch (error) {
      console.error('Error inicializando Payment Brick:', error);
    }
  }

  private async processPayment(formData: any): Promise<void> {
    try {
      this.isProcessing = true;
      console.log('Procesando pago...');
      console.log('Form data del brick:', formData);

      // Construir PaymentDTO para tu backend
      const paymentDTO = {
        factura: this.testData.facturaDTO,
        token: formData.token,
        paymentMethodId: formData.payment_method_id,
        installments: formData.installments || 1,
        email: formData.payer.email,
        amount: this.testForm.get('amount')?.value
      };

      console.log('Enviando a backend:', paymentDTO);

      // Llamar a tu endpoint
      const response = await this.http.post<any>(
        `${environment.apiUrl}/payments/process`, 
        paymentDTO
      ).toPromise();

      console.log('Respuesta del backend:', response);
      
      this.paymentResult = response;
      this.isProcessing = false;

      // Mostrar resultado al usuario
      if (response.success) {
        alert(`🎉 ¡Pago EXITOSO!
        Payment ID: ${response.paymentId}
        Factura ID: ${response.factura?.id}
        Estado: ${response.status}`);
      } else {
        alert(`Pago rechazado: ${response.errorMessage}`);
      }

    } catch (error) {
      console.error('Error procesando pago:', error);
      this.isProcessing = false;
      alert('Error técnico procesando el pago');
      throw error; // Para que Payment Brick lo maneje
    }
  }

  resetTest() {
    this.paymentResult = null;
    this.isProcessing = false;
    // Reinicializar Payment Brick si es necesario
    setTimeout(() => {
      this.initPaymentBrick();
    }, 100);
  }
}
