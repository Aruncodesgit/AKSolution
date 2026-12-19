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