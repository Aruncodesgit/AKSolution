
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [

  // AUTHENTICATION
  {
    path: 'register',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./views/shared/register/register')
        .then(m => m.Register)
  },
  {
    path: 'login',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./views/shared/login/login')
        .then(m => m.Login)
  },

  // SUPER ADMIN
  {
    path: 'super-admin',
    loadChildren: () =>
      import('./views/super-admin/super-admin.routes')
        .then(m => m.SUPER_ADMIN_ROUTES)
  },

  // STUDIO OWNER
  {
    path: 'studio-owner',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./views/studio-owner/studio-owner.routes')
        .then(m => m.STUDIO_OWNER_ROUTES)
  },

  // DEFAULT ROUTE
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  // INVALID ROUTES
  {
    path: '**',
    redirectTo: 'login'
  }

];
