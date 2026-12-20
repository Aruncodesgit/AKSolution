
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

    sales: {
      total: number;
      studioBilling: number;
      albumBilling: number;
      eventBooking: number;
    };

    outstandingAmount: number;

    netOperatingBalance: number;

    cashManagement: {
      cash: {
        totalIncome: number;
        totalExpenses: number;
        balance: number;
      };

      bank: {
        totalIncome: number;
        totalExpenses: number;
        balance: number;
      };

      totalAvailableBalance: number;
    };
  };
}
