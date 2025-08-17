import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../../services/dashboard.service';
import { Subscription } from 'rxjs';

export interface EstadisticaReparacionesPendientes {
  totalPendientes: number;
  valorTotalPendiente: number;
  tiempoPromedioEspera: number; // días
  reparacionMasAntigua: number; // días desde ingreso
  luthierMasOcupado: string;
}

@Component({
  selector: 'app-reparaciones-pendientes',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reparaciones-pendientes.component.html',
  styleUrl: './reparaciones-pendientes.component.css'
})
export class ReparacionesPendientesComponent implements OnInit, OnDestroy {
  
  // Estados del componente
  isLoading = true;
  hasError = false;
  
  // Datos de la estadística
  estadistica: EstadisticaReparacionesPendientes = {
    totalPendientes: 0,
    valorTotalPendiente: 0,
    tiempoPromedioEspera: 0,
    reparacionMasAntigua: 0,
    luthierMasOcupado: ''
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

    this.subscription = this.dashboardService.getReparacionesPendientes().subscribe({
      next: (data) => {
        console.log('Estadísticas reparaciones pendientes:', data);
        this.estadistica = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error cargando reparaciones pendientes:', error);
        this.hasError = true;
        this.isLoading = false;
      }
    });
  }

  // Helper para obtener la clase del ícono basado en el estado
  getIconClass(): string {
    if (this.isLoading) return 'bi bi-arrow-clockwise';
    if (this.hasError) return 'bi bi-exclamation-triangle text-danger';
    return 'bi bi-tools text-warning';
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

  // Helper para formatear días
  formatDays(days: number): string {
    if (days === 0) return 'Hoy';
    if (days === 1) return '1 día';
    return `${Math.round(days)} días`;
  }

  // Helper para obtener el color del indicador de urgencia
  getUrgencyClass(): string {
    if (this.estadistica.reparacionMasAntigua <= 3) return 'text-success';
    if (this.estadistica.reparacionMasAntigua <= 7) return 'text-warning';
    return 'text-danger';
  }

  // Helper para obtener mensaje de urgencia
  getUrgencyMessage(): string {
    if (this.estadistica.reparacionMasAntigua <= 3) return 'Al día';
    if (this.estadistica.reparacionMasAntigua <= 7) return 'Atención';
    return 'Urgente';
  }
}
