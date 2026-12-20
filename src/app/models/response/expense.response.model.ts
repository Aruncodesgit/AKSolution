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