import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService, MetodosPago } from '../../services/dashboard.service';
import { Chart, registerables } from 'chart.js';

@Component({
  selector: 'app-tipo-pago',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './tipo-pago.component.html',
  styleUrl: './tipo-pago.component.css'
})
export class TipoPagoComponent implements OnInit, OnDestroy {
  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;
  
  metodosData: MetodosPago[] = [];
  isLoading = true;
  hasError = false;
  
  // Chart instance
  private chart: Chart | null = null;
  
  // Summary data
  totalFacturas = 0;
  montoTotal = 0;
  metodosUnicos = 0;

  constructor(private dashboardService: DashboardService) {}

  ngOnInit() {
    Chart.register(...registerables);
    this.loadData();
  }

  ngOnDestroy() {
    if (this.chart) {
      this.chart.destroy();
    }
  }

  loadData() {
    this.isLoading = true;
    this.hasError = false;

    this.dashboardService.getMetodosPago().subscribe({
      next: (data) => {
        console.log('Datos de métodos de pago:', data);
        this.metodosData = data;
        this.calculateSummary();
        this.createChart();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error cargando métodos de pago:', error);
        this.hasError = true;
        this.isLoading = false;
      }
    });
  }

  private calculateSummary() {
    this.totalFacturas = this.metodosData.reduce((sum, item) => sum + item.cantidadFacturas, 0);
    this.montoTotal = this.metodosData.reduce((sum, item) => sum + item.montoTotal, 0);
    this.metodosUnicos = this.metodosData.length;
  }

  private createChart() {
    // Destruir chart anterior si existe
    if (this.chart) {
      this.chart.destroy();
    }

    // Esperar que el canvas esté disponible
    setTimeout(() => {
      if (!this.chartCanvas || this.metodosData.length === 0) return;

      const ctx = this.chartCanvas.nativeElement.getContext('2d');
      if (!ctx) return;

      // Preparar datos
      const labels = this.metodosData.map(item => item.formaPago);
      const data = this.metodosData.map(item => item.montoTotal);
      const percentages = this.metodosData.map(item => item.porcentaje);

      // Colores específicos para métodos de pago
      const backgroundColors = this.getPaymentMethodColors(labels);
      const borderColors = backgroundColors.map(color => color.replace('0.8', '1'));

      this.chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: labels,
          datasets: [{
            data: data,
            backgroundColor: backgroundColors,
            borderColor: borderColors,
            borderWidth: 3,
            hoverOffset: 12
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: {
            intersect: false
          },
          cutout: '65%',
          plugins: {
            legend: {
                display: false,                
            },
            tooltip: {
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              titleColor: '#ffffff',
              bodyColor: '#ffffff',
              borderColor: '#007bff',
              borderWidth: 1,
              cornerRadius: 8,
              displayColors: true,
              callbacks: {
                title: (context: any) => {
                  return `${context[0].label}`;
                },
                label: (context: any) => {
                  const index = context.dataIndex;
                  const metodoData = this.metodosData[index];
                  return [
                    `Monto: $${context.parsed.toLocaleString()}`,
                    `Facturas: ${metodoData.cantidadFacturas}`,
                    `Porcentaje: ${metodoData.porcentaje.toFixed(1)}%`
                  ];
                }
              }
            }
          }
        }
      });

      console.log('Chart de métodos de pago creado exitosamente');
    }, 100);
  }

  private getPaymentMethodColors(labels: string[]): string[] {
    const colorMap: { [key: string]: string } = {
      'Efectivo': 'rgba(40, 167, 69, 0.8)',        // Verde
      'Mercado Pago': 'rgba(0, 123, 255, 0.8)',    // Azul
      'Tarjeta de Crédito': 'rgba(220, 53, 69, 0.8)', // Rojo
      'Tarjeta de Débito': 'rgba(255, 193, 7, 0.8)',  // Amarillo
      'Transferencia': 'rgba(23, 162, 184, 0.8)',   // Cyan
      'Cheque': 'rgba(108, 117, 125, 0.8)',         // Gris
      'Crypto': 'rgba(111, 66, 193, 0.8)',          // Púrpura
      'PayPal': 'rgba(253, 126, 20, 0.8)',          // Naranja
    };

    // Colores de fallback
    const fallbackColors = [
      'rgba(32, 201, 151, 0.8)',   // Teal
      'rgba(233, 30, 99, 0.8)',    // Pink
      'rgba(156, 39, 176, 0.8)',   // Purple
      'rgba(255, 152, 0, 0.8)',    // Deep Orange
      'rgba(96, 125, 139, 0.8)',   // Blue Grey
    ];

    return labels.map((label, index) => {
      // Buscar color específico para el método de pago
      const specificColor = Object.keys(colorMap).find(key => 
        label.toLowerCase().includes(key.toLowerCase())
      );
      
      if (specificColor) {
        return colorMap[specificColor];
      }
      
      // Usar color de fallback
      return fallbackColors[index % fallbackColors.length];
    });
  }

  // Método helper para mostrar el método más popular
  getMetodoMasPopular(): MetodosPago | null {
    return this.metodosData.length > 0 ? this.metodosData[0] : null;
  }
}
