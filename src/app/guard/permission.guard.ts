import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router'; 
import { AuthService } from '../core/services/auth.service';

export const permissionGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const currentUser = authService.currentUser();

  if (!currentUser) {
    router.navigate(['/login']);
    return false;
  }

  // Studio owner has access to all modules
  if (currentUser.role === 'STUDIO_OWNER') {
    return true;
  }

  const requiredPermission = route.data['permission'] as string;

  if (currentUser.permissions?.includes(requiredPermission)) {
    return true;
  }

  // Employee does not have permission
  router.navigate(['/unauthorized']);
  return false;
};