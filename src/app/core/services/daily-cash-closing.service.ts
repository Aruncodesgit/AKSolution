
import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';

import {
  CreateDailyCashClosingRequest
} from '../../models/request';
import { DailyCashClosingHistoryResponse, DailyCashClosingResponse } from '../../models/response/daily-cash-closing-response.model';
 

@Injectable({
  providedIn: 'root'
})
export class DailyCashClosingService {

  private api = inject(ApiService);

  // Create daily cash closing
  createDailyCashClosing(data: CreateDailyCashClosingRequest) {
    return this.api.post<DailyCashClosingResponse>(
      'daily-cash-closing/createDailyCashClosing',
      data
    );
  }

  // Get closing for a particular date
  getDailyCashClosing(closingDate: string) {
    return this.api.get<DailyCashClosingResponse>(
      `daily-cash-closing/getDailyCashClosing?closingDate=${closingDate}`
    );
  }

  // Get daily cash closing history
  getDailyCashClosingHistory(page: number = 1, limit: number = 10) {
    return this.api.get<DailyCashClosingHistoryResponse>(
      `daily-cash-closing/getDailyCashClosingHistory?page=${page}&limit=${limit}`
    );
  }
}
