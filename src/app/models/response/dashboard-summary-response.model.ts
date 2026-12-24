export interface MonthlySummary {
  month: number;
  collection: number;
  expenses: number;
  refunds: number;
  sales: number;
  outstandingAmount: number;
}

export interface DashboardSummaryResponse {
  success: boolean;
  message: string;

  data: {
    collection: {
      today: number;
      monthly: number;
      total: number;
      cash: number;
      upi: number;
    };

    expenses: {
      today: number;
      monthly: number;
      total: number;
      cash: number;
      upi: number;
    };

    refunds: {
      today: number;
      monthly: number;
      total: number;
      cash: number;
      upi: number;
    };
    counts: {
        studioBilling: number;
        albumBilling: number;
        eventBooking: number;
        total: number;
    },
    sales: {
      total: number;
      studioBilling: number;
      albumBilling: number;
      eventBooking: number;
    };

    outstandingAmount: number;
    netCollection: number;
    netOperatingBalance: number; 
    monthlySummary: MonthlySummary[]; 
  };
}