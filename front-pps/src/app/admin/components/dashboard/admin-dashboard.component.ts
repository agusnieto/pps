import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../auth/services/auth.service';
import { VentasPorMesComponent } from './charts/ventas-por-mes/ventas-por-mes.component';
import { ProductosPorMarcaComponent } from './charts/productos-por-marca/productos-por-marca.component';
import { TipoPagoComponent } from './charts/tipo-pago/tipo-pago.component';
import { ServicioPorLuthierComponent } from './charts/servicio-por-luthier/servicio-por-luthier.component';
import { TotalFacturasMesComponent } from './charts/stat-row/total-facturas-mes/total-facturas-mes.component';
import { ReparacionesPendientesComponent } from './charts/stat-row/reparaciones-pendientes/reparaciones-pendientes.component';
import { StockBajoComponent } from './charts/stat-row/stock-bajo/stock-bajo.component';
import { UsuariosActivosComponent } from './charts/stat-row/usuarios-activos/usuarios-activos.component';


@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    VentasPorMesComponent,
    ProductosPorMarcaComponent,
    TipoPagoComponent,
    ServicioPorLuthierComponent,
    TotalFacturasMesComponent,
    ReparacionesPendientesComponent,
    StockBajoComponent,
    UsuariosActivosComponent
  ],
  template: `
    <div class="dashboard-content">

      <!-- Charts Grid - Bootstrap 2x2 Layout -->
      <div class="container-fluid px-0 mb-4">

        <!-- Primera fila: Ventas por Mes + Productos por Marca -->
        <div class="row g-3 mb-3">
          <div class="col-lg-6 col-md-12">
            <div class="chart-item h-100">
              <app-ventas-por-mes></app-ventas-por-mes>
            </div>
          </div>
          <div class="col-lg-6 col-md-12">
            <div class="chart-item h-100">
              <app-productos-por-marca></app-productos-por-marca>
            </div>
          </div>
        </div>

        <!-- Segunda fila: Métodos de Pago + Servicios por Luthier -->
        <div class="row g-3">
          <div class="col-lg-6 col-md-12">
            <div class="chart-item h-100">
              <app-tipo-pago></app-tipo-pago>
            </div>
          </div>
          <div class="col-lg-6 col-md-12">
            <div class="chart-item h-100">
              <app-servicio-por-luthier></app-servicio-por-luthier>
            </div>
          </div>
        </div>

       </div>

        <!-- Dashboard Stats Row -->
        <div class="stats-row">
          <app-total-facturas-mes></app-total-facturas-mes>

          <app-reparaciones-pendientes></app-reparaciones-pendientes>

          <app-stock-bajo></app-stock-bajo>

          <app-usuarios-activos></app-usuarios-activos>
        </div>

    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 2rem;
      min-height: calc(100vh - 100px);
      background-color: #f8f9fa;
    }

    .dashboard-header {
      margin-bottom: 2rem;
    }

    .dashboard-header h2 {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 0.5rem;
      color: #495057;
      font-weight: 700;
    }

    .dashboard-header h2 i {
      color: #007bff;
      font-size: 1.5rem;
    }

    /* === BOOTSTRAP CHARTS LAYOUT === */
    .chart-item {
      min-height: 420px; /* Más altura para mejor visualización */
    }

    /* Asegurar que todos los charts tengan la misma altura */
    .chart-item .chart-container {
      height: 100% !important;
      min-height: 420px;
    }

    /* === STATS ROW === */
    .stats-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      margin-top: 3rem;
    }

    .stat-card {
      background: white;
      border-radius: 0.5rem;
      padding: 1.5rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
      border: 1px solid #dee2e6;
      transition: transform 0.2s ease;
    }

    .stat-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 0.25rem 0.5rem rgba(0, 0, 0, 0.1);
    }

    .stat-icon {
      width: 50px;
      height: 50px;
      border-radius: 0.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: #f8f9fa;
    }

    .stat-icon i {
      font-size: 1.5rem;
    }

    .stat-content h6 {
      margin: 0 0 0.25rem 0;
      font-size: 0.875rem;
      font-weight: 600;
      color: #6c757d;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .stat-number {
      margin: 0 0 0.25rem 0;
      font-size: 1.5rem;
      font-weight: 700;
      color: #495057;
    }

    .stat-content small {
      font-size: 0.75rem;
    }

    /* === RESPONSIVE === */
    @media (max-width: 992px) {
      /* En tablets: cada chart ocupa toda la fila */
      .chart-item {
        min-height: 380px;
      }
      
      .chart-item .chart-container {
        min-height: 380px;
      }
    }

    @media (max-width: 768px) {
      .dashboard-container {
        padding: 1rem;
      }

      .chart-item {
        min-height: 350px;
      }
      
      .chart-item .chart-container {
        min-height: 350px;
      }

      .stats-row {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (max-width: 480px) {
      .chart-item {
        min-height: 320px;
      }
      
      .chart-item .chart-container {
        min-height: 320px;
      }

      .stats-row {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  currentUser: any = null;
  stats = {
    productos: '...',
    reparaciones: '...',
    usuarios: '...'
  };
  
  permissions = {
    canAccessProducts: false,
    canAccessRepairs: false,
    canAccessUsers: false
  };
  
  roleBadgeClass = 'bg-secondary';
  
  constructor(private authService: AuthService) {}
  
  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      console.log('Dashboard recibió usuario:', user);
      this.currentUser = user;
      this.calculatePermissions();
      this.calculateBadgeClass();
    });
  }
  
  private calculatePermissions() {
    const userRole = this.currentUser?.rol;
    
    this.permissions = {
      canAccessProducts: this.hasRole(['ADMINISTRADOR', 'EMPLEADO', 'LUTHIER'], userRole),
      canAccessRepairs: this.hasRole(['ADMINISTRADOR', 'EMPLEADO', 'LUTHIER'], userRole),
      canAccessUsers: this.hasRole(['ADMINISTRADOR'], userRole)
    };
  }
  
  private calculateBadgeClass() {
    const rol = this.currentUser?.rol;
    switch (rol) {
      case 'ADMINISTRADOR': 
        this.roleBadgeClass = 'bg-danger';
        break;
      case 'EMPLEADO': 
        this.roleBadgeClass = 'bg-success';
        break;
      case 'LUTHIER': 
        this.roleBadgeClass = 'bg-warning text-dark';
        break;
      default: 
        this.roleBadgeClass = 'bg-secondary';
    }
  }
  
  private hasRole(roles: string[], userRole: string | undefined): boolean {
    return !!(userRole && roles.includes(userRole));
  }
}
