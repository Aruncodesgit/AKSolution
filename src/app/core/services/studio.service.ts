import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class StudioService {

  private api = inject(ApiService);

  updateProfile(data: any) {
    return this.api.put('studio/profile', data);
  }
}