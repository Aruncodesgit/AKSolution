import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';

import {
  CreateExpenseRequest,
  ExpenseFilters
} from '../../models/request';
import { ExpenseResponse, ExpenseSummaryResponse } from '../../models/response/expense.response.model';
 

@Injectable({
  providedIn: 'root'
})
export class ExpenseService {

  private api = inject(ApiService);

  createExpense(payload: CreateExpenseRequest) {
    return this.api.post<ExpenseResponse<any>>(
      'expense/createExpense',
      payload
    );
  }

  getExpenses(filters: ExpenseFilters = {}) {

    const params = new URLSearchParams();

    params.set('page', String(filters.page ?? 1));
    params.set('limit', String(filters.limit ?? 10));

    if (filters.search) {
      params.set('search', filters.search);
    }

    if (filters.category) {
      params.set('category', filters.category);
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

    return this.api.get<ExpenseResponse<any[]>>(
      `expense/getExpenses?${params.toString()}`
    );
  }

  getExpenseSummary() {
    return this.api.get<ExpenseSummaryResponse>(
      'expense/getExpenseSummary'
    );
  }
}