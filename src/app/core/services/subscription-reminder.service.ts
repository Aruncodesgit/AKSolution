import { Injectable, inject } from '@angular/core'; 
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class SubscriptionReminderService {

  private apiService = inject(ApiService);

  getSubscriptionReminder() {
    return this.apiService.get(
      'subscription/subscription-reminder'
    );
  }
}