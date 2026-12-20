
import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';

import {
  IncomeLedgerFilterRequest
} from '../../models/request';

import {
  IncomeLedgerResponse,
  IncomeSummaryResponse
} from '../../models/response/income-ledger-response.model';

@Injectable({
  providedIn: 'root'
})
export class IncomeLedgerService {

  private api = inject(ApiService);

  getIncomeLedger(filters: IncomeLedgerFilterRequest = {}) {

    const params = new URLSearchParams();

    params.set('page', String(filters.page ?? 1));
    params.set('limit', String(filters.limit ?? 10));

    if (filters.sourceModule) {
      params.set('sourceModule', filters.sourceModule);
    }

    if (filters.paymentMethod) {
      params.set('paymentMethod', filters.paymentMethod);
    }

    if (filters.startDate) {
      params.set('startDate', filters.startDate);
    }

    if (filters.endDate) {
      params.set('endDate', filters.endDate);
    }

    return this.api.get<IncomeLedgerResponse>(
      `income-ledger/getIncomeLedger?${params.toString()}`
    );
  }

  getIncomeSummary() {
    return this.api.get<IncomeSummaryResponse>(
      'income-ledger/getIncomeSummary'
    );
  }
}
