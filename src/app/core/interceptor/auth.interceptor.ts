
import { inject } from '@angular/core';
import {
  HttpInterceptorFn,
  HttpErrorResponse
} from '@angular/common/http';

import { Router } from '@angular/router';

import {
  BehaviorSubject,
  catchError,
  filter,
  finalize,
  switchMap,
  take,
  throwError
} from 'rxjs';

import { AuthService } from '../services/auth.service';

let isRefreshing = false;

const refreshTokenSubject = new BehaviorSubject<string | null>(null);

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const authService = inject(AuthService);
  const router = inject(Router);

  const isAuthRequest =
    req.url.includes('/user/login') ||
    req.url.includes('/user/refresh') ||
    req.url.includes('/user/logout');

  let authRequest = req.clone({
    withCredentials: true
  });

  const accessToken = authService.getAccessToken();

  if (accessToken && !isAuthRequest) {
    authRequest = authRequest.clone({
      setHeaders: {
        Authorization: `Bearer ${accessToken}`
      }
    });
  }

  return next(authRequest).pipe(

    catchError((error: HttpErrorResponse) => {

      if (error.status !== 401 || isAuthRequest) {
        return throwError(() => error);
      }

      if (!isRefreshing) {

        isRefreshing = true;
        refreshTokenSubject.next(null);

        return authService.refreshToken().pipe(

          switchMap(response => {

            const newToken = response.data.accessToken;

            refreshTokenSubject.next(newToken);

            const retryRequest = req.clone({
              withCredentials: true,
              setHeaders: {
                Authorization: `Bearer ${newToken}`
              }
            });

            return next(retryRequest);
          }),

          catchError(refreshError => {

            refreshTokenSubject.next('');

            authService.clearAuthData();

            router.navigateByUrl('/login');

            return throwError(() => refreshError);
          }),

          finalize(() => {
            isRefreshing = false;
          })
        );

      } else {

        return refreshTokenSubject.pipe(

          filter(token => token !== null),
          take(1),

          switchMap(token => {

            if (!token) {
              return throwError(() => error);
            }

            const retryRequest = req.clone({
              withCredentials: true,
              setHeaders: {
                Authorization: `Bearer ${token}`
              }
            });

            return next(retryRequest);
          })
        );
      }
    })
  );
};
