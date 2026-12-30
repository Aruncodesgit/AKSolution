
import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';

import {
  CreateRefundRequest
} from '../../models/request';

import {
  CancelledRecordsResponse,
  RefundPaymentDetailsResponse,
  CreateRefundResponse,
  RefundHistoryResponse,
  RefundDetailsResponse
} from '../../models/response/refund-response.model';

@Injectable({
  providedIn: 'root'
})
export class RefundService {

  private api = inject(ApiService);

  // Get cancelled bills/bookings
  getCancelledRecords(type: 'STUDIO' | 'ALBUM' | 'EVENT') {
    return this.api.get<CancelledRecordsResponse>(
      `refund/cancelled-records?type=${type}`
    );
  }

  // Get original payment details
  getPaymentDetails(
    referenceId: string,
    type: 'STUDIO' | 'ALBUM' | 'EVENT'
  ) {
    return this.api.get<RefundPaymentDetailsResponse>(
      `refund/payment-details/${referenceId}?type=${type}`
    );
  }

  // Create refund
  createRefund(data: CreateRefundRequest) {
    return this.api.post<CreateRefundResponse>(
      'refund/createRefund',
      data
    );
  }

  // Get refund history
  getRefundHistory(
    page: number = 1,
    limit: number = 10,
    sourceModule: string = '',
    paymentMethod: string = '',
    startDate: string = '',
    endDate: string = ''
  ) {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString()
    });

    if (sourceModule) {
      params.set('sourceModule', sourceModule);
    }

    if (paymentMethod) {
      params.set('paymentMethod', paymentMethod);
    }

    if (startDate) {
      params.set('startDate', startDate);
    }

    if (endDate) {
      params.set('endDate', endDate);
    }

    return this.api.get<RefundHistoryResponse>(
      `refund/history?${params.toString()}`
    );
  }

  // Get individual refund details
  getRefundById(refundId: string) {
    return this.api.get<RefundDetailsResponse>(
      `refund/getRefundById/${refundId}`
    );
  }
}
