import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../services/dashboard.service';
import { Chart, registerables } from 'chart.js';

export interface ServiciosPorLuthier {
  luthierNombre: string;
  cantidadServicios: number;
  ingresoTotal: number;
  serviciosEntregados: number;
  serviciosEnProceso: number;
}

export interface ReparacionDashboard {
  id: number;
  detalles: string;
  fechaInicio: string;
  fechaEntrega: string | null;
  precio: number;
  activo: boolean;
  usuario: {
    id: number;
    nombre: string;
    apellido: string;
    rol: string;
  };
}

@Component({
  selector: 'app-servicio-por-luthier',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './servicio-por-luthier.component.html',
  styleUrl: './servicio-por-luthier.component.css'
})
export class ServicioPorLuthierComponent implements OnInit, OnDestroy {
  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;
  
  private chart?: Chart;
  
  // Estados del componente
  isLoading = true;
  hasError = false;
  
  // Datos procesados
  luthierData: ServiciosPorLuthier[] = [];
  
  // Estadísticas generales
  totalServicios = 0;
  totalLuthiers = 0;
  ingresoTotal = 0;

  constructor(private dashboardService: DashboardService) {
    Chart.register(...registerables);
  }

  ngOnInit() {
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

    this.dashboardService.getServiciosPorLuthier().subscribe({
      next: (data) => {
        console.log('Datos de servicios por luthier recibidos:', data);
        this.luthierData = data;
        this.calculateStats();
        this.createChart();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error cargando servicios por luthier:', error);
        this.hasError = true;
        this.isLoading = false;
      }
    });
  }

  private calculateStats() {
    this.totalLuthiers = this.luthierData.length;
    this.totalServicios = this.luthierData.reduce((total, luthier) => total + luthier.cantidadServicios, 0);
    this.ingresoTotal = this.luthierData.reduce((total, luthier) => total + luthier.ingresoTotal, 0);
  }

  private createChart() {
    if (this.chart) {
      this.chart.destroy();
    }

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    // Preparar datos para el chart
    const labels = this.luthierData.map(luthier => luthier.luthierNombre);
    const serviciosData = this.luthierData.map(luthier => luthier.cantidadServicios);
    const ingresosData = this.luthierData.map(luthier => luthier.ingresoTotal);

    // Colores para cada luthier
    const colors = this.generateLuthierColors(this.luthierData.length);

    setTimeout(() => {
      this.chart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [
            {
              label: 'Servicios Completados',
              data: serviciosData,
              backgroundColor: colors.map(color => color.replace('0.8', '0.7')),
              borderColor: colors,
              borderWidth: 2,
              borderRadius: 6,
              borderSkipped: false,
              yAxisID: 'y'
            },
            {
              label: 'Ingresos ($)',
              data: ingresosData,
              type: 'line' as const,
              backgroundColor: 'rgba(255, 193, 7, 0.1)',
              borderColor: 'rgba(255, 193, 7, 1)',
              borderWidth: 3,
              fill: false,
              tension: 0.4,
              pointBackgroundColor: 'rgba(255, 193, 7, 1)',
              pointBorderColor: '#ffffff',
              pointBorderWidth: 2,
              pointRadius: 6,
              pointHoverRadius: 8,
              yAxisID: 'y1'
            }
          ]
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
              position: 'top',
              labels: {
                usePointStyle: true,
                padding: 20,
                font: {
                  size: 12,
                  weight: 'bold'
                }
              }
            },
            tooltip: {
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              titleColor: '#ffffff',
              bodyColor: '#ffffff',
              borderColor: '#ffc107',
              borderWidth: 1,
              cornerRadius: 8,
              displayColors: true,
              callbacks: {
                title: (context: any) => {
                  return `${context[0].label}`;
                },
                label: (context: any) => {
                  const index = context.dataIndex;
                  const luthierData = this.luthierData[index];
                  
                  if (context.datasetIndex === 0) {
                    // Dataset de servicios
                    return [
                      `Servicios: ${context.parsed.y}`,
                      `Entregados: ${luthierData.serviciosEntregados}`,
                      `En proceso: ${luthierData.serviciosEnProceso}`
                    ];
                  } else {
                    // Dataset de ingresos
                    return `Ingresos: $${context.parsed.y.toLocaleString()}`;
                  }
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
                font: {
                  weight: 'bold'
                }
              }
            },
            y: {
              type: 'linear',
              display: true,
              position: 'left',
              beginAtZero: true,
              grid: {
                color: 'rgba(0, 0, 0, 0.1)'
              },
              ticks: {
                color: '#6c757d',
                callback: function(value: any) {
                  return Number(value).toLocaleString();
                }
              },
              title: {
                display: true,
                text: 'Cantidad de Servicios',
                color: '#495057',
                font: {
                  weight: 'bold'
                }
              }
            },
            y1: {
              type: 'linear',
              display: true,
              position: 'right',
              beginAtZero: true,
              grid: {
                drawOnChartArea: false,
              },
              ticks: {
                color: '#ffc107',
                callback: function(value: any) {
                  return '$' + Number(value).toLocaleString();
                }
              },
              title: {
                display: true,
                text: 'Ingresos ($)',
                color: '#ffc107',
                font: {
                  weight: 'bold'
                }
              }
            }
          }
        }
      });

      console.log('Chart de servicios por luthier creado exitosamente');
    }, 100);
  }

  private generateLuthierColors(count: number): string[] {
    const luthierColors = [
      'rgba(255, 87, 34, 0.8)',    // Deep Orange - Trabajos manuales
      'rgba(76, 175, 80, 0.8)',    // Green - Productividad
      'rgba(103, 58, 183, 0.8)',   // Deep Purple - Creatividad
      'rgba(233, 30, 99, 0.8)',    // Pink - Energía
      'rgba(0, 150, 136, 0.8)',    // Teal - Profesionalismo
      'rgba(255, 152, 0, 0.8)',    // Orange - Calidez
      'rgba(63, 81, 181, 0.8)',    // Indigo - Confianza
      'rgba(139, 69, 19, 0.8)',    // Saddle Brown - Madera/Instrumentos
    ];

    const colors: string[] = [];
    for (let i = 0; i < count; i++) {
      colors.push(luthierColors[i % luthierColors.length]);
    }
    return colors;
  }

  // Helper para mostrar el luthier más productivo
  getLuthierMasProductivo(): ServiciosPorLuthier | null {
    return this.luthierData.length > 0 ? 
      this.luthierData.reduce((prev, current) => 
        (prev.cantidadServicios > current.cantidadServicios) ? prev : current
      ) : null;
  }
}
