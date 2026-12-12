
import { Routes } from '@angular/router';

export const routes: Routes = [

  // AUTHENTICATION
  {
    path: 'register',
    loadComponent: () =>
      import('./views/shared/register/register')
        .then(m => m.Register)
  },
  {
    path: 'login',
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
