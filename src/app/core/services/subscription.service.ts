import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { CheckoutDetailsResponse } from '../../models/response/checkout-response.model';

@Injectable({
  providedIn: 'root'
})
export class SubscriptionService {

  private api = inject(ApiService);

  getCheckoutDetails(plan: string, billingCycle: string) {
  return this.api.get<CheckoutDetailsResponse>(
    `subscription/checkout-details?plan=${plan}&billingCycle=${billingCycle}`
  );
}
}