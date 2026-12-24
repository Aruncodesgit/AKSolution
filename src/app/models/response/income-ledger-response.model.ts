
import {
  IncomeSourceModule,
  IncomePaymentMethod
} from '../request';

export interface IncomeReceivedBy {
  _id: string;
  name: string;
}

export interface IncomeLedgerTransaction {
  _id: string;
  studioId: string;
  sourceModule: IncomeSourceModule;
  referenceId: string;
  referenceNumber: string;
  paymentId: string;
  transactionType: 'INCOME' | 'REFUND';
  amount: number;
  paymentMethod: IncomePaymentMethod;
  transactionDate: string;
  notes: string;
  receivedBy: IncomeReceivedBy;
  createdAt: string;
  updatedAt: string;
  __v?: number;
}

export interface IncomeLedgerResponse {
  success: boolean;
  data: IncomeLedgerTransaction[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
 