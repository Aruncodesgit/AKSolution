
import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { BillingSummaryResponse } from '../../models/response/billing-summary-response.model';
import { GetBillsResponse, SingleBillResponse } from '../../models/response/billing-response.model';
import { DashboardSummaryResponse } from '../../models/response/dashboard-summary-response.model';
@Injectable({
  providedIn: 'root'
})
export class BillingService {

  private api = inject(ApiService);


  createBill(data: any) {
    return this.api.post<any>('billing/createBill', data);
  }

  getBills(
    page: number = 1,
    limit: number = 10,
    search: string = '',
    paymentStatus: string = ''
  ) {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString()
    });

    if (search.trim()) {
      params.set('search', search.trim());
    }

    if (paymentStatus) {
      params.set('paymentStatus', paymentStatus);
    }

    return this.api.get<GetBillsResponse>(
      `billing/getBills?${params.toString()}`
    );
  }
  // Get billing summary
  // getBillingSummary() {
  //   return this.api.get<BillingSummaryResponse>(
  //     'billing/getBillingSummary'
  //   );
  // }

  addPayment(
    billId: string,
    data: {
      paymentMethod: 'CASH' | 'UPI';
      amount: number;
      notes?: string;
    }
  ) {
    return this.api.post<any>(
      `billing/addPayment/${billId}`,
      data
    );
  }

  getBillById(id: string) {
    return this.api.get<SingleBillResponse>(
      `billing/getBill/${id}`
    );
  }

  // getDashboardSummary() {
  //   return this.api.get<DashboardSummaryResponse>(
  //     'dashboard/getDashboardSummary'
  //   );
  // }

  cancelBill(billId: string) {
    return this.api.put<any>(
      `billing/cancelBill/${billId}`,
      {}
    );
  }
}
