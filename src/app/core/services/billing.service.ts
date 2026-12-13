
import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { BillingSummaryResponse } from '../../models/response/billing-summary-response.model';

@Injectable({
  providedIn: 'root'
})
export class BillingService {

  private api = inject(ApiService);


  createBill(data: any) {
  return this.api.post<any>('billing/createBill', data);
}

  // Get billing summary
   getBillingSummary() {
  return this.api.get<BillingSummaryResponse>(
    'billing/getBillingSummary'
  );
}

}
