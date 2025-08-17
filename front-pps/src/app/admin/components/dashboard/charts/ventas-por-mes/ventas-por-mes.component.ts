import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService, VentasPorMes } from '../../services/dashboard.service';
import { Chart, registerables } from 'chart.js';

@Component({
  selector: 'app-ventas-por-mes',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ventas-por-mes.component.html',
  styleUrl: './ventas-por-mes.component.css'
})
export class VentasPorMesComponent implements OnInit, OnDestroy {
  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;
  
  ventasData: VentasPorMes[] = [];
  isLoading = true;
  hasError = false;
  
  // Chart instance
  private chart: Chart | null = null;
  
  // Summary data
  totalVentas = 0;
  totalFacturas = 0;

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

    this.dashboardService.getVentasPorMes().subscribe({
      next: (data) => {
        console.log('📊 Datos de ventas por mes:', data);
        this.ventasData = data;
        this.calculateSummary();
        this.createChart();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Error cargando ventas por mes:', error);
        this.hasError = true;
        this.isLoading = false;
      }
    });
  }

  private calculateSummary() {
    this.totalVentas = this.ventasData.reduce((sum, item) => sum + item.totalVentas, 0);
    this.totalFacturas = this.ventasData.reduce((sum, item) => sum + item.cantidadFacturas, 0);
  }

  private createChart() {
    // Destruir chart anterior si existe
    if (this.chart) {
      this.chart.destroy();
    }

    // Esperar que el canvas esté disponible
    setTimeout(() => {
      if (!this.chartCanvas || this.ventasData.length === 0) return;

      const ctx = this.chartCanvas.nativeElement.getContext('2d');
      if (!ctx) return;

      // Preparar datos
      const labels = this.ventasData.map(item => item.mes);
      const data = this.ventasData.map(item => item.totalVentas);

      // Crear gradiente
      const gradient = ctx.createLinearGradient(0, 0, 0, 200);
      gradient.addColorStop(0, 'rgba(0, 123, 255, 0.8)');
      gradient.addColorStop(1, 'rgba(0, 123, 255, 0.1)');

      this.chart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: 'Ventas ($)',
            data: data,
            backgroundColor: gradient,
            borderColor: '#007bff',
            borderWidth: 3,
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#007bff',
            pointBorderColor: '#ffffff',
            pointBorderWidth: 2,
            pointRadius: 6,
            pointHoverRadius: 8
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: {
            intersect: false,
            mode: 'index'
          },
          plugins: {
            legend: {
              display: false
            },
            tooltip: {
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              titleColor: '#ffffff',
              bodyColor: '#ffffff',
              borderColor: '#007bff',
              borderWidth: 1,
              cornerRadius: 8,
              displayColors: false,
              callbacks: {
                title: (context: any) => {
                  return context[0].label;
                },
                label: (context: any) => {
                  const index = context.dataIndex;
                  const ventas = this.ventasData[index];
                  return [
                    `Ventas: $${context.parsed.y.toLocaleString()}`,
                    `Facturas: ${ventas.cantidadFacturas}`
                  ];
                }
              }
            }
          },
          scales: {
            x: {
              grid: {
                display: false
              },
              ticks: {
                color: '#6c757d',
                maxTicksLimit: 6
              }
            },
            y: {
              beginAtZero: true,
              grid: {
                color: 'rgba(0, 0, 0, 0.1)'
              },
              ticks: {
                color: '#6c757d',
                callback: function(value: any) {
                  return '$' + Number(value).toLocaleString();
                }
              }
            }
          }
        }
      });

      console.log('Chart creado exitosamente');
    }, 100);
  }
}
