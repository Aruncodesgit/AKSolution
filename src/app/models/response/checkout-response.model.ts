export interface CheckoutDetails {
  plan: string;
  billingCycle: string;
  monthlyPrice: number;
  durationDays: number;
  originalAmount: number;
  billingDiscountPercentage: number;
  billingDiscountAmount: number;
  couponDiscountAmount: number;
  totalDiscountAmount: number;
  finalAmount: number;
  startDate: string;
  expiryDate: string;
}

export interface CheckoutDetailsResponse {
  success: boolean;
  message: string;
  data: CheckoutDetails;
}


export interface CreateCheckoutResponse {
  success: boolean;
  message: string;
  data: {
    subscriptionId: string;
    plan: string;
    billingCycle: string;
    durationDays: number;
    originalAmount: number;
    billingDiscountPercentage: number;
    billingDiscountAmount: number;
    couponCode: string | null;
    couponDiscountAmount: number;
    totalDiscountAmount: number;
    finalAmount: number;
    startDate: string;
    expiryDate: string;
    status: string;
    paymentStatus: string;
  };
}



export interface PendingCheckoutResponse {
  success: boolean;
  message: string;
  data: {
    _id: string;
    studioId: string;
    plan: string;
    billingCycle: string;
    durationDays: number;
    originalAmount: number;
    billingDiscountPercentage: number;
    billingDiscountAmount: number;
    couponId: string | null;
    couponCode: string | null;
    couponDiscountAmount: number;
    totalDiscountAmount: number;
    finalAmount: number;
    startDate: string;
    expiryDate: string;
    status: string;
    paymentStatus: string;
  } | null;
}