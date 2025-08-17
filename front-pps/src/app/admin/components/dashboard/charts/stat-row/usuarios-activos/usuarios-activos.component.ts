import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../../services/dashboard.service';
import { Subscription } from 'rxjs';

export interface EstadisticaUsuariosActivos {
  totalUsuarios: number;
  usuariosActivos: number; // Login en últimos 30 días
  usuariosInactivos: number;
  porcentajeActividad: number;
  promedioUltimoLogin: number; // días
  usuarioMasFrecuente: string;
}

@Component({
  selector: 'app-usuarios-activos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './usuarios-activos.component.html',
  styleUrl: './usuarios-activos.component.css'
})
export class UsuariosActivosComponent implements OnInit, OnDestroy {
  
  // Estados del componente
  isLoading = true;
  hasError = false;
  
  // Datos de la estadística
  estadistica: EstadisticaUsuariosActivos = {
    totalUsuarios: 0,
    usuariosActivos: 0,
    usuariosInactivos: 0,
    porcentajeActividad: 0,
    promedioUltimoLogin: 0,
    usuarioMasFrecuente: ''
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

    this.subscription = this.dashboardService.getUsuariosActivos().subscribe({
      next: (data) => {
        console.log('Estadísticas usuarios activos:', data);
        this.estadistica = data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error cargando usuarios activos:', error);
        this.hasError = true;
        this.isLoading = false;
      }
    });
  }

  // Helper para obtener la clase del ícono basado en el estado
  getIconClass(): string {
    if (this.isLoading) return 'bi bi-arrow-clockwise';
    if (this.hasError) return 'bi bi-exclamation-triangle text-danger';
    return 'bi bi-people text-success';
  }

  // Helper para formatear números
  formatNumber(num: number): string {
    return new Intl.NumberFormat('es-AR').format(num);
  }

  // Helper para formatear porcentaje
  formatPercentage(num: number): string {
    return `${Math.round(num)}%`;
  }

  // Helper para formatear días
  formatDays(days: number): string {
    if (days === 0) return 'Hoy';
    if (days === 1) return '1 día';
    if (days < 7) return `${Math.round(days)} días`;
    if (days < 30) return `${Math.round(days / 7)} sem`;
    return `${Math.round(days / 30)} mes`;
  }

  // Helper para obtener el color del indicador de actividad
  getActivityClass(): string {
    if (this.estadistica.porcentajeActividad >= 80) return 'text-success';
    if (this.estadistica.porcentajeActividad >= 60) return 'text-warning';
    return 'text-danger';
  }

  // Helper para obtener mensaje de actividad
  getActivityMessage(): string {
    if (this.estadistica.porcentajeActividad >= 80) return 'Excelente';
    if (this.estadistica.porcentajeActividad >= 60) return 'Buena';
    return 'Mejorar';
  }

  // Helper para obtener ícono de actividad
  getActivityIcon(): string {
    if (this.estadistica.porcentajeActividad >= 80) return 'bi bi-emoji-smile-fill';
    if (this.estadistica.porcentajeActividad >= 60) return 'bi bi-emoji-neutral-fill';
    return 'bi bi-emoji-frown-fill';
  }
}
