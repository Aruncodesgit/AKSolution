import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { CheckoutDetailsResponse , CreateCheckoutResponse, PendingCheckoutResponse } from '../../models/response/checkout-response.model';
import { CreateCheckoutRequest } from '../../models/request';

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

  createCheckout(data: CreateCheckoutRequest) {
    return this.api.post<CreateCheckoutResponse>(
      'subscription/create-checkout',
      data
    );
  }


  getPendingCheckout(plan: string, billingCycle: string) {
  return this.api.get<PendingCheckoutResponse>(
    `subscription/pending-checkout?plan=${plan}&billingCycle=${billingCycle}`
  );
}
}