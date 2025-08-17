import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService, ProductosPorMarca } from '../../services/dashboard.service';
import { Chart, registerables } from 'chart.js';

@Component({
  selector: 'app-productos-por-marca',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './productos-por-marca.component.html',
  styleUrl: './productos-por-marca.component.css'
})
export class ProductosPorMarcaComponent implements OnInit, OnDestroy {
  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;
  
  productosData: ProductosPorMarca[] = [];
  isLoading = true;
  hasError = false;
  
  // Chart instance
  private chart: Chart | null = null;
  
  // Summary data
  totalProductos = 0;
  totalMarcas = 0;
  stockTotal = 0;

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

    this.dashboardService.getProductosPorMarca().subscribe({
      next: (data) => {
        console.log('📦 Datos de productos por marca:', data);
        this.productosData = data;
        this.calculateSummary();
        this.createChart();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Error cargando productos por marca:', error);
        this.hasError = true;
        this.isLoading = false;
      }
    });
  }

  private calculateSummary() {
    this.totalProductos = this.productosData.reduce((sum, item) => sum + item.cantidadProductos, 0);
    this.totalMarcas = this.productosData.length;
    this.stockTotal = this.productosData.reduce((sum, item) => sum + item.stockTotal, 0);
  }

  private createChart() {
    // Destruir chart anterior si existe
    if (this.chart) {
      this.chart.destroy();
    }

    // Esperar que el canvas esté disponible
    setTimeout(() => {
      if (!this.chartCanvas || this.productosData.length === 0) return;

      const ctx = this.chartCanvas.nativeElement.getContext('2d');
      if (!ctx) return;

      // Preparar datos
      const labels = this.productosData.map(item => item.marca);
      const data = this.productosData.map(item => item.cantidadProductos);

      // Colores dinámicos para cada barra
      const backgroundColors = this.generateColors(data.length);
      const borderColors = backgroundColors.map(color => color.replace('0.8', '1'));

      this.chart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [{
            label: 'Productos',
            data: data,
            backgroundColor: backgroundColors,
            borderColor: borderColors,
            borderWidth: 2,
            borderRadius: 8,
            borderSkipped: false,
          }]
        },
        options: {
          indexAxis: 'y', // Horizontal bar chart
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
              displayColors: true,
              callbacks: {
                title: (context: any) => {
                  return `Marca: ${context[0].label}`;
                },
                label: (context: any) => {
                  const index = context.dataIndex;
                  const marcaData = this.productosData[index];
                  return [
                    `Productos: ${context.parsed.x}`,
                    `Stock total: ${marcaData.stockTotal.toLocaleString()}`,
                    `Valor inventario: $${marcaData.valorInventario.toLocaleString()}`
                  ];
                }
              }
            }
          },
          scales: {
            x: {
              beginAtZero: true,
              grid: {
                color: 'rgba(0, 0, 0, 0.1)'
              },
              ticks: {
                color: '#6c757d',
                callback: function(value: any) {
                  return Number(value).toLocaleString();
                }
              }
            },
            y: {
              grid: {
                display: false
              },
              ticks: {
                color: '#495057',
                font: {
                  weight: 'bold' as const
                }
              }
            }
          }
        }
      });

      console.log('Chart de productos por marca creado exitosamente');
    }, 100);
  }

  private generateColors(count: number): string[] {
    const baseColors = [
      'rgba(0, 123, 255, 0.8)',   // Blue
      'rgba(40, 167, 69, 0.8)',   // Green
      'rgba(255, 193, 7, 0.8)',   // Yellow
      'rgba(220, 53, 69, 0.8)',   // Red
      'rgba(23, 162, 184, 0.8)',  // Cyan
      'rgba(108, 117, 125, 0.8)', // Gray
      'rgba(253, 126, 20, 0.8)',  // Orange
      'rgba(111, 66, 193, 0.8)',  // Purple
      'rgba(32, 201, 151, 0.8)',  // Teal
      'rgba(233, 30, 99, 0.8)'    // Pink
    ];

    const colors: string[] = [];
    for (let i = 0; i < count; i++) {
      colors.push(baseColors[i % baseColors.length]);
    }
    return colors;
  }
}
