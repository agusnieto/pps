import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// GUARDS
import { AdminGuard } from '../auth/guards/admin.guard';
import { EmployeeGuard } from '../auth/guards/employee.guard';

// Layout
import { AdminLayoutComponent } from './shared/admin-layout/admin-layout.component';

// Pages
import { AdminDashboardComponent } from './components/dashboard/admin-dashboard.component';
import { AdminProductosComponent } from './components/productos/admin-productos.component';
import { AdminUsuariosComponent } from './components/usuarios/admin-usuarios.component';
import { AdminReparacionesComponent } from './components/reparaciones/admin-reparaciones.component';

// Facturacion
import { HistorialFacturasComponent } from './components/facturacion/historial/historial-facturas.component';
import { CajaComponent } from './components/facturacion/caja/caja.component';

// Newsletter
import { AdminNewsletterComponent } from './components/newsletter/newsletter.component';


const routes: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    children: [
      // Dashboard
      { 
        path: '', 
        redirectTo: 'dashboard', 
        pathMatch: 'full' 
      },
      { 
        path: 'dashboard', 
        component: AdminDashboardComponent,
        canActivate: [EmployeeGuard] // Cualquier empleado puede ver dashboard
      },
      
      // CRUD
      { 
        path: 'productos', 
        component: AdminProductosComponent,
        canActivate: [EmployeeGuard] // ADMIN + EMPLEADO + LUTHIER
      },
      { 
        path: 'reparaciones', 
        component: AdminReparacionesComponent,
        canActivate: [EmployeeGuard] // ADMIN + EMPLEADO + LUTHIER
      },
      { 
        path: 'usuarios', 
        component: AdminUsuariosComponent,
        canActivate: [AdminGuard] // Solo ADMINISTRADOR
      },
      { 
        path: 'facturacion/historial', 
        component: HistorialFacturasComponent,
        canActivate: [EmployeeGuard] // ADMIN + EMPLEADO + LUTHIER
      },
      { path: 'facturacion/caja',
        component: CajaComponent,
        canActivate: [EmployeeGuard]
      },
      { 
        path: 'newsletter', 
        component: AdminNewsletterComponent,
        canActivate: [EmployeeGuard] // ADMIN + EMPLEADO + LUTHIER
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }
