
import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';

import {
  OpeningBalanceRequest,
  CashTransactionRequest,
  CashTransactionsFilterRequest
} from '../../models/request';

import { 
  CashTransactionsResponse,
  CashManagementActionResponse
} from '../../models/response/cash-management-response.model';

@Injectable({
  providedIn: 'root'
})
export class CashManagementService {

  private api = inject(ApiService);

  // Get cash and bank balances 

  // Get cash management transactions
  getCashTransactions(
    filters: CashTransactionsFilterRequest = {}
  ) {

    const params = new URLSearchParams({
      page: (filters.page ?? 1).toString(),
      limit: (filters.limit ?? 10).toString()
    });

    if (filters.transactionType) {
      params.set('transactionType', filters.transactionType);
    }

    if (filters.accountType) {
      params.set('accountType', filters.accountType);
    }

    return this.api.get<CashTransactionsResponse>(
      `cash-management/getCashTransactions?${params.toString()}`
    );
  }

  // Add opening balance
  addOpeningBalance(data: OpeningBalanceRequest) {
    return this.api.post<CashManagementActionResponse>(
      'cash-management/addOpeningBalance',
      data
    );
  }

  // Create cash management transaction
  createCashTransaction(data: CashTransactionRequest) {
    return this.api.post<CashManagementActionResponse>(
      'cash-management/createCashTransaction',
      data
    );
  }

}
