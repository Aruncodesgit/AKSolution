export interface CheckoutDetails {
  plan: string;
  billingCycle: string;
  monthlyPrice: number;
  durationDays: number;
  originalAmount: number;
  billingDiscountPercentage: number;
  billingDiscountAmount: number;
  couponDiscountAmount: number;
  previousSubscriptionCredit: number;
  previousSubscriptionId: string | null;
  remainingPendingDays: number;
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
    previousSubscriptionCredit: number;
    previousSubscriptionId: string | null;
    remainingPendingDays: number;
    totalDiscountAmount: number;
    finalAmount: number;
    startDate: string;
    expiryDate: string;
    status: string;
    paymentStatus: string;
  } | null;
}

export interface CreatePaymentOrderResponse {
  success: boolean;
  message: string;
  data: {
    subscriptionId: string;
    razorpayOrderId: string;
    amount: number;
    currency: string;
    keyId: string;
  };
}

export interface VerifyPaymentRequest {
  subscriptionId: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface VerifyPaymentResponse {
  success: boolean;
  message: string;
  data?: any;
}