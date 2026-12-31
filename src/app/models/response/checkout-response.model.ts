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