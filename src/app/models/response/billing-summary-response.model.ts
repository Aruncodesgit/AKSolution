

export interface BillingSummary {
  today: {
    totalCollection: number;
    cashCollection: number;
    upiCollection: number;
    totalBills: number;
  };

  allTime: {
    totalSales: number;
    outstandingBalance: number;
    totalBills: number;
  };
}

export interface BillingSummaryResponse {
  success: boolean;
  message: string;
  data: BillingSummary;
}
