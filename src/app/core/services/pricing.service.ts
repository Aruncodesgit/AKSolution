
import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { PricingRequest } from '../../models/request';
import { PricingResponse, SinglePricingResponse } from '../../models/response/pricing-response.model';
 

@Injectable({
  providedIn: 'root'
})
export class PricingService {

  private api = inject(ApiService);

  // Add pricing
  addPricing(data: PricingRequest) {
    return this.api.post<SinglePricingResponse>('pricing/addPrice', data);
  }

  // Update pricing
  updatePricing(id: string, data: PricingRequest) {
    return this.api.put<SinglePricingResponse>(
      `pricing/updatePrice/${id}`,
      data
    );
  }

  // Get all pricing
  getPricing() {
    return this.api.get<PricingResponse>('pricing/getPrice');
  }

}
