
import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';

import {
  CreateRefundRequest, 
} from '../../models/request';

import { 
  RefundHistoryResponse,
  RefundDetailsResponse
} from '../../models/response/refund-response.model';

@Injectable({
  providedIn: 'root'
})
export class RefundService {

  private api = inject(ApiService);

  // Create Refund
  createRefund(data: CreateRefundRequest) {
    return this.api.post<any>(
      'refund/createRefund', data
    );
  }

  // Get Refund History
  getRefundHistory(params?: {
    page?: number;
    limit?: number;
    startDate?: string;
    endDate?: string;
    paymentMethod?: string;
  }) {
    const queryParams = new URLSearchParams();

    if (params?.page) queryParams.set('page', params.page.toString());
    if (params?.limit) queryParams.set('limit', params.limit.toString());
    if (params?.startDate) queryParams.set('startDate', params.startDate);
    if (params?.endDate) queryParams.set('endDate', params.endDate);
    if (params?.paymentMethod) queryParams.set('paymentMethod', params.paymentMethod);

    const query = queryParams.toString();

    return this.api.get<RefundHistoryResponse>(
      `refund/history${query ? `?${query}` : ''}`
    );
  }

  // Get Refund Details
  getRefundDetails(id: string) {
    return this.api.get<RefundDetailsResponse>(
      `refund/${id}`
    );
  }

}
