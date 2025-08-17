import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../../services/dashboard.service';
import { Subscription } from 'rxjs';

export interface EstadisticaStockBajo {
  totalProductosStockBajo: number;
  valorInventarioEnRiesgo: number;
  productoSinStock: number;
  productoCritico: number; // stock <= 2
  marcaMasAfectada: string;
}

@Component({
  selector: 'app-stock-bajo',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stock-bajo.component.html',
  styleUrl: './stock-bajo.component.css'
})
export class StockBajoComponent implements OnInit, OnDestroy {
  
  // Estados del componente
  isLoading = true;
  hasError = false;
  
  // Datos de la estadística
  estadistica: EstadisticaStockBajo = {
    totalProductosStockBajo: 0,
    valorInventarioEnRiesgo: 0,
    productoSinStock: 0,
    productoCritico: 0,
    marcaMasAfectada: ''
  };

  private subscription?: Subscription;

  constructor(private dashboardService: DashboardService) {}

  ngOnInit() {
    this.loadData();
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  loadData() {
    this.isLoading = true;
    this.hasError = false;

    this.subscription = this.dashboardService.getProductosStockBajo().subscribe({
      next: (data) => {
        console.log('Estadísticas stock bajo:', data);
        this.estadistica = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error cargando productos stock bajo:', error);
        this.hasError = true;
        this.isLoading = false;
      }
    });
  }

  // Helper para obtener la clase del ícono basado en el estado
  getIconClass(): string {
    if (this.isLoading) return 'bi bi-arrow-clockwise';
    if (this.hasError) return 'bi bi-exclamation-triangle text-danger';
    return 'bi bi-box text-info';
  }

  // Helper para formatear moneda
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }

  // Helper para formatear números
  formatNumber(num: number): string {
    return new Intl.NumberFormat('es-AR').format(num);
  }

  // Helper para obtener el color del indicador de stock
  getStockStatusClass(): string {
    if (this.estadistica.productoSinStock > 0) return 'text-danger';
    if (this.estadistica.productoCritico > 0) return 'text-warning';
    if (this.estadistica.totalProductosStockBajo > 0) return 'text-info';
    return 'text-success';
  }

  // Helper para obtener mensaje de estado
  getStockStatusMessage(): string {
    if (this.estadistica.productoSinStock > 0) return 'Sin stock';
    if (this.estadistica.productoCritico > 0) return 'Crítico';
    if (this.estadistica.totalProductosStockBajo > 0) return 'Bajo stock';
    return 'Stock OK';
  }

  // Helper para obtener ícono de estado
  getStockStatusIcon(): string {
    if (this.estadistica.productoSinStock > 0) return 'bi bi-exclamation-triangle-fill';
    if (this.estadistica.productoCritico > 0) return 'bi bi-exclamation-circle-fill';
    if (this.estadistica.totalProductosStockBajo > 0) return 'bi bi-info-circle-fill';
    return 'bi bi-check-circle-fill';
  }
}
