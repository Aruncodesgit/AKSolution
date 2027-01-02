import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { CheckoutDetailsResponse, CreateCheckoutResponse, CreatePaymentOrderResponse, PendingCheckoutResponse, VerifyPaymentRequest, VerifyPaymentResponse } from '../../models/response/checkout-response.model';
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

  createPaymentOrder(subscriptionId: string) {
    return this.api.post<CreatePaymentOrderResponse>(
      'subscription/create-payment-order',
      { subscriptionId }
    );
  }

  verifyPayment(data: VerifyPaymentRequest) {
    return this.api.post<VerifyPaymentResponse>(
      'subscription/verify-payment',
      data
    );
  }

   // Super Admin
  getSuperAdminSubscriptionDetails(
    page: number = 1,
    studioName: string = '',
    studioCode: string = ''
  ) {
    const params = new URLSearchParams();

    params.set('page', page.toString());

    if (studioName.trim()) {
      params.set('studioName', studioName.trim());
    }

    if (studioCode.trim()) {
      params.set('studioCode', studioCode.trim());
    }

    return this.api.get<any>(
      `subscription/admin/details?${params.toString()}`
    );
  }

}