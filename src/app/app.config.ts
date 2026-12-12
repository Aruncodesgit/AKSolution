
import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  isDevMode,
  provideAppInitializer,
  inject
} from '@angular/core';

import { provideRouter } from '@angular/router';
import {
  provideHttpClient,
  withInterceptors
} from '@angular/common/http';

import { firstValueFrom, catchError, of } from 'rxjs';

import { routes } from './app.routes';
import { provideServiceWorker } from '@angular/service-worker';

import { authInterceptor } from './core/interceptor/auth.interceptor';
import { AuthService } from './core/services/auth.service';

export const appConfig: ApplicationConfig = {
  providers: [

    provideBrowserGlobalErrorListeners(),

    provideRouter(routes),

    provideHttpClient(
      withInterceptors([authInterceptor])
    ),

    provideAppInitializer(() => {

      const authService = inject(AuthService);

      return firstValueFrom(
        authService.refreshToken().pipe(
          catchError(() => {
            authService.clearAuthData();
            return of(null);
          })
        )
      );

    }),

    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),

  ],
};
