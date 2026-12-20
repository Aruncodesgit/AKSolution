
export interface DailyCashClosingModel {
  _id: string;
  studioId: string;
  closingDate: string;

  openingCash: number;
  cashIncome: number;
  cashExpenses: number;

  cashDepositedToBank: number;
  cashReceivedFromBank: number;
  ownerWithdrawal: number;
  cashAdjustment: number;

  expectedCash: number;
  actualCash: number;
  difference: number;
  closingCash: number;

  notes?: string;
  closedBy: string;

  createdAt: string;
  updatedAt: string;
}

export interface DailyCashClosingResponse {
  success: boolean;
  message: string;
  data: DailyCashClosingModel;
}

export interface DailyCashClosingHistoryResponse {
  success: boolean;
  message: string;
  data: DailyCashClosingModel[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
