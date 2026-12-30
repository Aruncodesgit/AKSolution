
export interface BillItem {
  _id: string;
  pricingId: string;
  itemName: string;
  category: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface BillPayment {
  _id: string;
  paymentMethod: 'CASH' | 'UPI';
  amount: number;
  notes: string;
  paymentDate: string;
}

export interface BillResponse {
  _id: string;
  studioId: string;
  billNumber: string;
  customerName: string;
  customerPhone: string;
  items: BillItem[];
  subtotal: number;
  discount: number;
  grandTotal: number;
  payments: BillPayment[];
  amountPaid: number;
  balanceDue: number;
  paymentStatus: 'PAID' | 'PARTIAL' | 'UNPAID';
  notes: string;
  createdBy: string;
  createdAt: string;
  status: string;
  updatedAt: string;
}

export interface GetBillsResponse {
  success: boolean;
  message: string;
  data: BillResponse[];
  pagination: {
    currentPage: number;
    limit: number;
    totalBills: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
  statusCounts: {
    all: number;
    paid: number;
    partial: number;
    unpaid: number; 
  };
}

export interface SingleBillResponse {
  success: boolean;
  message: string;
  data: BillResponse;
}