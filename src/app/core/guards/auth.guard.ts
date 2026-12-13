
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {

  const authService = inject(AuthService);
  const router = inject(Router);

  // User is already authenticated
  if (authService.isLoggedIn()) {

    // If user tries to open login or register, redirect to dashboard
    if (state.url === '/login' || state.url === '/register') {
      return router.createUrlTree(['/studio-owner/dashboard']);
    }

    return true;
  }

  // User is not authenticated
  if (state.url === '/login' || state.url === '/register') {
    return true;
  }

  return router.createUrlTree(['/login']);
};
