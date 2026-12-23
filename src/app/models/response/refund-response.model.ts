
export interface RefundRecord {
  _id: string;
  studioId: string;
  sourceModule: string;
  referenceId: string;
  referenceNumber: string;
  paymentId: string;
  transactionType: 'REFUND';
  amount: number;
  paymentMethod: string;
  transactionDate: string;
  notes: string;
  receivedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface RefundHistoryResponse {
  success: boolean;
  message: string;
  data: {
    refunds: RefundRecord[];
    summary: {
      totalRefunds: number;
      totalTransactions: number;
      cash: number;
      upi: number;
    };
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
    refund: RefundRecord & {
      originalPayment: {
        paymentId: string;
        amount: number;
        paymentMethod: string;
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
