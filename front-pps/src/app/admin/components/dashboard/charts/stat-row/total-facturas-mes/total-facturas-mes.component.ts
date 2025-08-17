import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../../services/dashboard.service';
import { Subscription } from 'rxjs';

export interface EstadisticaFacturasMes {
  totalFacturas: number;
  montoTotal: number;
  promedioFactura: number;
  mesActual: string;
}

@Component({
  selector: 'app-total-facturas-mes',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './total-facturas-mes.component.html',
  styleUrl: './total-facturas-mes.component.css'
})
export class TotalFacturasMesComponent implements OnInit, OnDestroy {
  
  // Estados del componente
  isLoading = true;
  hasError = false;
  
  // Datos de la estadística
  estadistica: EstadisticaFacturasMes = {
    totalFacturas: 0,
    montoTotal: 0,
    promedioFactura: 0,
    mesActual: ''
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

    this.subscription = this.dashboardService.getFacturasMesActual().subscribe({
      next: (data) => {
        console.log('Estadísticas facturas mes actual:', data);
        this.estadistica = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error cargando estadísticas facturas:', error);
        this.hasError = true;
        this.isLoading = false;
      }
    });
  }

  // Helper para obtener la clase del ícono basado en el estado
  getIconClass(): string {
    if (this.isLoading) return 'bi bi-arrow-clockwise';
    if (this.hasError) return 'bi bi-exclamation-triangle text-danger';
    return 'bi bi-receipt text-primary';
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
}
