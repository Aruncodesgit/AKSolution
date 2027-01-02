
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

export const permissionGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const currentUser = authService.currentUser();

  if (!currentUser) {
    return router.parseUrl('/login');
  }

  // Super Admin access
  if (currentUser.role === 'SUPER_ADMIN') {
    return true;
  }

  // Studio Owner has access to all modules
  if (currentUser.role === 'STUDIO_OWNER' || currentUser.role === 'EMPLOYEE') {
    return true;
  }

  const requiredPermission = route.data['permission'] as string;

  if (currentUser.permissions?.includes(requiredPermission)) {
    return true;
  }

  return router.parseUrl('/unauthorized');
};
