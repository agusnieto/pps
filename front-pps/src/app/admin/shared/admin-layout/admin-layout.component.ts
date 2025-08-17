import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AdminSidebarComponent } from '../admin-sidebar/admin-sidebar.component';
import { AuthService } from '../../../auth/services/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, AdminSidebarComponent],
  template: `
    <div class="admin-layout">
      <!-- Header -->
      <nav class="navbar navbar-expand-lg navbar-dark bg-primary fixed-top">
        <div class="container-fluid">
          <!-- Toggle sidebar -->
          <button 
            class="btn btn-outline-light btn-sm me-3"
            (click)="toggleSidebar()">
            <i class="fas fa-bars"></i>
          </button>
          
          <!-- Brand - NO redirigir a landing -->
          <span class="navbar-brand mb-0">
            <i class="fas fa-music me-2"></i>Admin Panel
          </span>
          
          <!-- User info -->
          <div class="navbar-nav ms-auto">
            <div class="nav-item dropdown">
              <a 
                class="nav-link dropdown-toggle" 
                href="#" 
                (click)="toggleUserDropdown($event)"
                [class.show]="userDropdownOpen">
                <i class="fas fa-user me-1"></i>
                {{ currentUser?.nombre || 'Usuario' }}
                <!-- propiedad calculada -->
                <span class="badge ms-2" [class]="roleBadgeClass">
                  {{ currentUser?.rol || 'Sin rol' }}
                </span>
              </a>
              
              <ul 
                class="dropdown-menu dropdown-menu-end"
                [class.show]="userDropdownOpen">
                <li>
                  <a class="dropdown-item" routerLink="/">
                    <i class="fas fa-home me-2"></i>Ir a Tienda
                  </a>
                </li>
                <li><hr class="dropdown-divider"></li>
                <li>
                  <a class="dropdown-item" href="#" (click)="logout($event)">
                    <i class="fas fa-sign-out-alt me-2"></i>Cerrar Sesión
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </nav>
      
      <!-- Sidebar -->
      <app-admin-sidebar 
        [isCollapsed]="sidebarCollapsed"
        [currentUser]="currentUser">
      </app-admin-sidebar>
      
      <!-- Main content -->
      <main class="admin-main" [class.sidebar-collapsed]="sidebarCollapsed">
        <div class="container-fluid py-4">
          <router-outlet></router-outlet>
        </div>
      </main>
      
      <!-- Backdrop para cerrar dropdown -->
      <div 
        *ngIf="userDropdownOpen" 
        class="dropdown-backdrop"
        (click)="closeUserDropdown()">
      </div>
    </div>
  `,
  styles: [`
    .admin-layout {
      min-height: 100vh;
    }
    
    .admin-main {
      margin-left: 250px;
      margin-top: 60px;
      transition: margin-left 0.3s ease;
    }
    
    .admin-main.sidebar-collapsed {
      margin-left: 70px;
    }
    
    .navbar {
      z-index: 1030;
    }
    
    .dropdown-menu.show {
      display: block;
    }
    
    .dropdown-backdrop {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 1025;
    }
    
    .navbar-brand {
      cursor: default;
    }
    
    @media (max-width: 768px) {
      .admin-main,
      .admin-main.sidebar-collapsed {
        margin-left: 0;
      }
    }
  `]
})
export class AdminLayoutComponent implements OnInit {
  sidebarCollapsed = false;
  currentUser: any = null;
  userDropdownOpen = false;
  roleBadgeClass = 'bg-secondary';
  
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}
  
  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      console.log('AdminLayout recibió usuario:', user);
      this.currentUser = user;
      this.calculateBadgeClass();
    });
  }
  
  toggleSidebar() {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }
  
  toggleUserDropdown(event: Event) {
    event.preventDefault();
    this.userDropdownOpen = !this.userDropdownOpen;
  }
  
  closeUserDropdown() {
    this.userDropdownOpen = false;
  }
  
  logout(event: Event) {
    event.preventDefault();
    this.authService.logout().subscribe(() => {
      this.router.navigate(['/login']);
    });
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
}
