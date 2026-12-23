import { inject, Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { DashboardSummaryResponse } from '../../models/response/dashboard-summary-response.model';

export interface DashboardSummaryParams {
  type: 'TODAY' | 'MONTH' | 'YEAR';
  month?: number;
  year?: number;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  private api = inject(ApiService);

  getDashboardSummary(params: DashboardSummaryParams) {

    const queryParams = new URLSearchParams();

    queryParams.set('type', params.type);

    if (params.month !== undefined) {
      queryParams.set('month', params.month.toString());
    }

    if (params.year !== undefined) {
      queryParams.set('year', params.year.toString());
    }

    return this.api.get<DashboardSummaryResponse>(
      `dashboard/getDashboardSummary?${queryParams.toString()}`
    );
  }
}