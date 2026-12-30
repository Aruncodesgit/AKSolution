
import { RefundType } from '../request';

export interface CancelledRecordResponse {
  _id: string;
  referenceNumber: string;
  customerName: string;
  customerPhone: string;
  amountPaid: number;
  paymentCount: number;
  cancelledAt: string;
}

export interface CancelledRecordsResponse {
  success: boolean;
  message: string;
  data: CancelledRecordResponse[];
}

export interface RefundPaymentDetail {
  paymentId: string;
  amount: number;
  paymentMethod: 'CASH' | 'UPI';
  paymentDate: string;
  alreadyRefunded: number;
  remainingRefundable: number;
  refundCount: number;
}

export interface RefundPaymentDetailsResponse {
  success: boolean;
  message: string;
  data: {
    referenceId: string;
    sourceModule: string;
    referenceNumber: string;
    customerName: string;
    customerPhone: string;
    totalBillAmount: number;
    totalPaid: number;
    totalRefunded: number;
    totalRefundable: number;
    payments: RefundPaymentDetail[];
  };
}

export interface CreatedRefund {
  _id: string;
  sourceModule: string;
  referenceId: string;
  referenceNumber: string;
  paymentId: string;
  transactionType: 'REFUND';
  amount: number;
  paymentMethod: 'CASH' | 'UPI';
  transactionDate: string;
  receivedBy: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRefundResponse {
  success: boolean;
  message: string;
  data: {
    refunds: CreatedRefund[];
    totalRefundAmount: number;
  };
}

export interface RefundHistoryResponse {
  success: boolean;
  message: string;
  data: {
    refunds: CreatedRefund[];
    pagination: {
      currentPage: number;
      limit: number;
      totalRecords: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
    };
  };
}

export interface RefundDetailsResponse {
  success: boolean;
  message: string;
  data: {
    refund: CreatedRefund & {
      originalPayment: {
        paymentId: string;
        amount: number;
        paymentMethod: 'CASH' | 'UPI';
        transactionDate: string;
      } | null;
      refundSummary: {
        originalAmount: number;
        totalRefunded: number;
        remainingRefundable: number;
        refundCount: number;
      };
    };
  };
}

export type RefundRecord = CreatedRefund;