
import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { LoginRequest, RegisterRequest } from '../../models/request';
 

@Injectable({
  providedIn: 'root'
})
export class StudioService {

  private api = inject(ApiService);

  // STUDIO REGISTRATION
  registerStudio(data: RegisterRequest) {
    return this.api.post('studio/register', data);
  }

  // STUDIO LOGIN
  login(data: LoginRequest) {
    return this.api.post('user/login', data);
  }

  // UPDATE STUDIO PROFILE
  updateProfile(data: any) {
    return this.api.put('studio/profile', data);
  }

}
