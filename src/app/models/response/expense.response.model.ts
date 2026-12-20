export interface Expense {
  _id: string;
  studioId: string;

  category: string;
  amount: number;

  paymentMethod: 'CASH' | 'UPI';

  expenseDate: string;
  description?: string;

  recordedBy: {
    _id: string;
    name: string;
  };

  createdAt: string;
  updatedAt: string;
}

export interface ExpenseSummary {
  totalExpenses: number;
  cashExpenses: number;
  upiExpenses: number;
  todayExpenses: number;
}

export interface ExpenseResponse<T> {
  success: boolean;
  message?: string;
  data: T;

  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ExpenseSummaryResponse {
  success: boolean;
  message?: string;
  data: ExpenseSummary;
}