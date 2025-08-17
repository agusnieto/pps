import { Routes } from '@angular/router';
import { LandingComponent } from './features/landing/landing.component';
import { CatalogComponent } from './features/catalog/catalog.component';
import { CartComponent } from './features/cart/cart.component';
import { CheckoutComponent } from './features/checkout/checkout.component';
import { RepairRequestComponent } from './features/repair-request/repair-request.component';
import { LoginComponent } from './auth/login/login.component';
import { ContactoComponent } from './features/contacto/contacto.component';
import { FaqComponent } from './features/faq/faq.component';

// GUARDS EXISTENTES
import { AdminGuard } from './auth/guards/admin.guard';
import { EmployeeGuard } from './auth/guards/employee.guard';

import { TestAdminComponent } from './admin/test-admin/test-admin.component';
import { TestEmployeeComponent } from './admin/test-admin/test-employee.component';
import { MercadoPagoComponent } from './features/mercado-pago/mercado-pago.component';

export const routes: Routes = [
  // PUBLIC
  { path: '', component: LandingComponent },
  { path: 'catalog', component: CatalogComponent },
  { path: 'cart', component: CartComponent },
  { path: 'contacto', component: ContactoComponent },
  { path: 'faq', component: FaqComponent },
  { path: 'checkout', component: CheckoutComponent },
  { path: 'repair-request', component: RepairRequestComponent },
  { path: 'login', component: LoginComponent },

  // TEST
  { path: 'admin/test', component: TestAdminComponent, canActivate: [AdminGuard] },
  { path: 'admin/employee-test', component: TestEmployeeComponent, canActivate: [EmployeeGuard] },

  // ADMIN (lazy loading)
  { 
    path: 'admin', 
    loadChildren: () => import('./admin/admin-routing.module').then(m => m.AdminRoutingModule)
  },

  // MERCADO PAGO
  { path: 'mercado-pago-test', component: MercadoPagoComponent },

  // FALLBACK
  { path: '**', redirectTo: '' }
];
