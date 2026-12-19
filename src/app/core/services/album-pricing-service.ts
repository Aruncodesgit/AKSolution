import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';  
import { AlbumPricingRequest } from '../../models/request';
import { AlbumPricingResponse, SingleAlbumPricingResponse } from '../../models/response/album-pricing-response.model';

@Injectable({
  providedIn: 'root'
})
export class AlbumPricingService {

  private api = inject(ApiService);

  // Add album pricing
  addPricing(data: AlbumPricingRequest) {
    return this.api.post<SingleAlbumPricingResponse>(
      'album-pricing/addPricing', data
    );
  }

  // Update album pricing
  updatePricing(id: string, data: AlbumPricingRequest) {
    return this.api.put<SingleAlbumPricingResponse>(
      `album-pricing/updatePricing/${id}`, data
    );
  }

  // Get album pricing
  getPricing() {
    return this.api.get<AlbumPricingResponse>(
      'album-pricing/getPricing'
    );
  }

}