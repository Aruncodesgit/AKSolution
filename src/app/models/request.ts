export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  studioName: string;
  email: string;
  password: string;
}


export interface PricingRequest {
  deliveryType: 'INSTANT' | 'LATER';
  serviceType: string;
  itemName: string;
  price: number;
  description?: string;
}


// Event booking payload
export interface EventBooking {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;

  eventName: string;
  eventType: string;

  eventStartDate: string;
  eventEndDate: string;

  venue: string;
  address?: string;
  notes?: string;

  totalAmount: number;
  advanceAmount: number;
  paymentMode?: 'CASH' | 'UPI';
}

// Event payment payload
export interface EventPayment {
  amount: number;
  paymentMode: 'CASH' | 'UPI';
}

// Event list filters
export interface EventFilters {
    search?: string;
  status?: string;
  paymentStatus?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
  eventType?: string;
  assignedTo?: string;
}

export interface AlbumPricingRequest {
  albumSize: string;
  photoSource: 'CUSTOMER_PHOTOS' | 'STUDIO_OUTDOOR';
  padPrice: number;
  regularSheetPrice: number;
  creationSheetPrice: number;
  specialSheetPrice: number;
  description: string;
  isActive: boolean;
}


export type CashAccountType = 'CASH' | 'BANK';

export type CashTransactionType = 
  | 'OWNER_WITHDRAWAL'
  | 'CASH_ADJUSTMENT' 

export interface OpeningBalanceRequest {
  accountType: CashAccountType;
  amount: number;
  transactionDate: string;
  bankName?: string;
  accountNumber?: string;
  description?: string;
}

export interface CashTransactionRequest {
  transactionType: CashTransactionType;
  accountType?: CashAccountType;
  amount: number;
  transactionDate: string;
  fromAccount?: CashAccountType;
  toAccount?: CashAccountType;
  bankName?: string;
  accountNumber?: string;
  adjustmentType?: 'INCREASE' | 'DECREASE';
  description?: string;
}

export interface CashTransactionsFilterRequest {
  page?: number;
  limit?: number;
  transactionType?: CashTransactionType | '';
  accountType?: CashAccountType | '';
}

export interface CreateDailyCashClosingRequest {
  closingDate: string;
  actualCash: number;
  notes?: string;
}



export type IncomeSourceModule =
  | 'STUDIO_BILLING'
  | 'ALBUM_BILLING'
  | 'EVENT_BOOKING';

export type IncomePaymentMethod = 'CASH' | 'UPI';

export interface IncomeLedgerFilterRequest {
  page?: number;
  limit?: number;
  sourceModule?: IncomeSourceModule | '';
  paymentMethod?: IncomePaymentMethod | '';
  startDate?: string;
  endDate?: string;
}


export interface CreateExpenseRequest {
  category: string;
  amount: number;
  paymentMethod: 'CASH' | 'UPI';
  expenseDate: string;
  description?: string;
}

export interface ExpenseFilters {
  search?: string;
  category?: string;
  paymentMethod?: 'CASH' | 'UPI';
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}



export type RefundType = 'STUDIO' | 'ALBUM' | 'EVENT';

export interface CreateRefundPaymentRequest {
  paymentId: string;
  refundAmount: number;
  paymentMethod: 'CASH' | 'UPI';
}

export interface CreateRefundRequest {
  type: RefundType;
  referenceId: string;
  payments: CreateRefundPaymentRequest[];
  notes?: string;
}




export interface CreateEmployeeRequest {
  name: string;
  email: string;
  phone?: string;
  password: string;
  permissions: string[];
}

export interface UpdateEmployeeRequest {
  name?: string;
  email?: string;
  phone?: string;
  preferredLanguage?: 'en' | 'kn';
  isActive?: boolean;
}

export interface UpdateEmployeePermissionsRequest {
  permissions: string[];
}


export interface CreateCheckoutRequest {
  plan: string;
  billingCycle: string;
  couponCode?: string;
}
