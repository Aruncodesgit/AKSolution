
import { Injectable, inject, signal } from '@angular/core';
import { ApiService } from './api.service';
import { SocketService } from './socket.service';

import { AuthUser } from '../../models/common/user.model';
import { ApiResponse } from '../../models/response/api-response.model';
import { AuthStudio, LoginData } from '../../models/response/login-response.model';
import { Observable, tap } from 'rxjs';
import { LoginRequest } from '../../models/request';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private api = inject(ApiService);
  private socketService = inject(SocketService);

  // Authentication data
  private accessToken: string | null = null;

  currentUser = signal<AuthUser | null>(null);
  currentStudio = signal<AuthStudio | null>(null);
  isLoggedIn = signal(false);

  // LOGIN
  login(data: LoginRequest): Observable<ApiResponse<LoginData>> {

    return this.api.post<ApiResponse<LoginData>>(
      'user/login',
      data
    ).pipe(
      tap(response => {
        this.setAuthData(response.data);
      })
    );
  }

  // LOGOUT
  logout(): Observable<ApiResponse<null>> {

    return this.api.post<ApiResponse<null>>(
      'user/logout',
      {}
    ).pipe(
      tap(() => {
        this.clearAuthData();
      })
    );
  }

  // REFRESH ACCESS TOKEN
  refreshToken(): Observable<ApiResponse<LoginData>> {

    return this.api.post<ApiResponse<LoginData>>(
      'user/refresh',
      {}
    ).pipe(
      tap(response => {
        this.setAuthData(response.data);
      })
    );
  }

  // GET LOGGED-IN USER PROFILE
  getProfile(): Observable<ApiResponse<{
    user: AuthUser;
    studio: AuthStudio;
  }>> {

    return this.api.get<ApiResponse<{
      user: AuthUser;
      studio: AuthStudio;
    }>>('user/profile').pipe(
      tap(response => { 
        this.currentUser.set(response.data.user);
        this.currentStudio.set(response.data.studio);
        this.isLoggedIn.set(true);
      })
    );
  }

  // SET AUTHENTICATION DATA
  public setAuthData(data: LoginData): void {

    this.accessToken = data.accessToken;

    this.currentUser.set(data.user);
    this.currentStudio.set(data.studio);

    this.isLoggedIn.set(true);

    // Connect or update Socket.IO connection
    this.socketService.connect(data.accessToken);
  }

  // GET ACCESS TOKEN
  getAccessToken(): string | null {
    return this.accessToken;
  }

  // CLEAR AUTHENTICATION DATA
  clearAuthData(): void {

    // Disconnect Socket.IO
    this.socketService.disconnect();

    this.accessToken = null;

    this.currentUser.set(null);
    this.currentStudio.set(null);

    this.isLoggedIn.set(false);
  }
}
