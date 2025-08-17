import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="admin-sidebar" [class.collapsed]="isCollapsed">
      <div class="sidebar-content">
        
        <!-- Dashboard -->
        <div class="nav-section">
          <a 
            routerLink="/admin/dashboard" 
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: true }"
            class="nav-item">
            <i class="fas fa-tachometer-alt"></i>
            <span class="nav-text">Dashboard</span>
          </a>
        </div>
        
        <!-- GESTIÓN -->
        <div class="nav-section">
          <div class="nav-section-title" *ngIf="!isCollapsed">Gestión</div>
          
          <!-- Productos -->
          <a 
            *ngIf="permissions.canAccessProducts"
            routerLink="/admin/productos" 
            routerLinkActive="active"
            class="nav-item">
            <i class="fas fa-guitar"></i>
            <span class="nav-text">Productos</span>
          </a>
          
          <!-- Reparaciones -->
          <a 
            *ngIf="permissions.canAccessRepairs"
            routerLink="/admin/reparaciones" 
            routerLinkActive="active"
            class="nav-item">
            <i class="fas fa-tools"></i>
            <span class="nav-text">Reparaciones</span>
          </a>
          
          <!-- Usuarios -->
          <a 
            *ngIf="permissions.canAccessUsers"
            routerLink="/admin/usuarios" 
            routerLinkActive="active"
            class="nav-item">
            <i class="fas fa-users"></i>
            <span class="nav-text">Usuarios</span>
          </a>
        </div>

        <!-- Emails -->
        <div class="nav-section">
          <div class="nav-section-title" *ngIf="!isCollapsed">Emails</div>
          
          <!-- Newsletter -->
          <a 
            *ngIf="permissions.canAccessNewsletter"
            routerLink="/admin/newsletter" 
            routerLinkActive="active"
            class="nav-item">
            <i class="fas fa-envelope"></i>
            <span class="nav-text">Newsletter</span>
          </a>
        </div>

        <!-- FACTURACIÓN -->
        <div class="nav-section">
          <div class="nav-section-title" *ngIf="!isCollapsed">Facturación</div>
          
          <!-- PUNTO DE VENTA (CAJA) -->
          <a 
            *ngIf="permissions.canAccessBilling"
            routerLink="/admin/facturacion/caja" 
            routerLinkActive="active"
            class="nav-item">
            <i class="fas fa-cash-register"></i>
            <span class="nav-text">Punto de Venta</span>
          </a>
          
          <!-- Historial de Facturas -->
          <a 
            *ngIf="permissions.canAccessBilling"
            routerLink="/admin/facturacion/historial" 
            routerLinkActive="active"
            class="nav-item">
            <i class="fas fa-file-invoice-dollar"></i>
            <span class="nav-text">Historial de Facturas</span>
          </a>
        </div>
        

        <!-- Testing (solo development) -->
        <div class="nav-section" *ngIf="isDevelopment">
          <div class="nav-section-title" *ngIf="!isCollapsed">Testing</div>
          
          <a 
            *ngIf="permissions.canAccessAdminTest"
            routerLink="/admin/test" 
            routerLinkActive="active"
            class="nav-item">
            <i class="fas fa-flask"></i>
            <span class="nav-text">Admin Test</span>
          </a>
          
          <a 
            *ngIf="permissions.canAccessEmployeeTest"
            routerLink="/admin/employee-test" 
            routerLinkActive="active"
            class="nav-item">
            <i class="fas fa-vial"></i>
            <span class="nav-text">Employee Test</span>
          </a>
        </div>
        
      </div>
    </nav>
  `,
  styles: [`
    .admin-sidebar {
      position: fixed;
      top: 60px;
      left: 0;
      width: 250px;
      height: calc(100vh - 60px);
      background: #343a40;
      transition: width 0.3s ease;
      overflow-y: auto;
      z-index: 1025;
    }
    
    .admin-sidebar.collapsed {
      width: 70px;
    }
    
    .sidebar-content {
      padding: 1rem 0;
    }
    
    .nav-section {
      margin-bottom: 2rem;
    }
    
    .nav-section-title {
      color: #adb5bd;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding: 0 1.5rem;
      margin-bottom: 0.5rem;
    }
    
    .nav-item {
      display: flex;
      align-items: center;
      padding: 0.75rem 1.5rem;
      color: #dee2e6;
      text-decoration: none;
      transition: all 0.2s ease;
      border-left: 3px solid transparent;
    }
    
    .nav-item:hover {
      background: rgba(255, 255, 255, 0.1);
      color: #fff;
    }
    
    .nav-item.active {
      background: rgba(0, 123, 255, 0.1);
      color: #007bff;
      border-left-color: #007bff;
    }
    
    .nav-item i {
      width: 20px;
      text-align: center;
      margin-right: 0.75rem;
    }
    
    .collapsed .nav-text {
      display: none;
    }
    
    .collapsed .nav-section-title {
      display: none;
    }
    
    .collapsed .nav-item {
      justify-content: center;
      padding-left: 1rem;
      padding-right: 1rem;
    }
    
    .collapsed .nav-item i {
      margin-right: 0;
    }
  `]
})
export class AdminSidebarComponent implements OnChanges {
  @Input() isCollapsed = false;
  @Input() currentUser: any = null;
  
  permissions = {
    canAccessProducts: false,
    canAccessRepairs: false,
    canAccessUsers: false,
    canAccessBilling: false,
    canAccessAdminTest: false,
    canAccessEmployeeTest: false,
    canAccessNewsletter:false
  };
  
  isDevelopment = !environment.production;
  
  ngOnChanges(changes: SimpleChanges) {
    if (changes['currentUser']) {
      this.calculatePermissions();
    }
  }
  
  private calculatePermissions() {
    const userRole = this.currentUser?.rol;
    
    this.permissions = {
      canAccessProducts: this.hasRole(['ADMINISTRADOR', 'EMPLEADO', 'LUTHIER'], userRole),
      canAccessRepairs: this.hasRole(['ADMINISTRADOR', 'EMPLEADO', 'LUTHIER'], userRole),
      canAccessUsers: this.hasRole(['ADMINISTRADOR'], userRole),
      canAccessBilling: this.hasRole(['ADMINISTRADOR', 'EMPLEADO', 'LUTHIER'], userRole),
      canAccessNewsletter: this.hasRole(['ADMINISTRADOR', 'EMPLEADO', 'LUTHIER'], userRole),
      canAccessAdminTest: this.hasRole(['ADMINISTRADOR'], userRole),
      canAccessEmployeeTest: this.hasRole(['ADMINISTRADOR', 'EMPLEADO', 'LUTHIER'], userRole)
    };
    
    console.log('Permisos calculados para', userRole, ':', this.permissions);
  }
  
  private hasRole(roles: string[], userRole: string | undefined): boolean {
    return !!(userRole && roles.includes(userRole));
  }
}
