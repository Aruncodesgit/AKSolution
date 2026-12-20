
import {
  CashAccountType,
  CashTransactionType
} from '../request'

export interface CashBalance {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
}

export interface CashSummary {
  cash: CashBalance;
  bank: CashBalance;
  totalAvailableBalance: number;
}

export interface CashManagementTransaction {
  _id: string;
  studioId: string;
  transactionType: CashTransactionType;
  accountType: CashAccountType;
  amount: number;
  fromAccount?: CashAccountType;
  toAccount?: CashAccountType;
  bankName?: string;
  accountNumber?: string;
  transactionDate: string;
  description?: string;
  adjustmentType?: 'INCREASE' | 'DECREASE';
  recordedBy: string;
  createdAt: string;
  updatedAt: string;
}
 
export interface CashTransactionsResponse {
  success: boolean;
  data: CashManagementTransaction[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CashManagementActionResponse {
  success: boolean;
  message: string;
  data: CashManagementTransaction;
}
