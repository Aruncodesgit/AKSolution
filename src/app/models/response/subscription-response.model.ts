
export interface Subscription {

  recordType: 'PAID' | 'TRIAL';
  subscriptionId: string;

  studio?: {
    _id: string;
    studioCode: string;
    studioName: string;
  };

  owner?: {
    name?: string;
    email?: string;
    phone?: string;
  };

  plan: string;
  billingCycle?: string;
  durationDays?: number;

  originalAmount?: number;
  billingDiscountPercentage?: number;
  billingDiscountAmount?: number;

  couponCode?: string | null;
  couponDiscountAmount?: number;
  totalDiscountAmount?: number;
  previousSubscriptionCredit?: number;

  finalAmount?: number;

  startDate: string;
  expiryDate: string;

  status: string;
  paymentStatus?: string;

  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  remainingPendingDays?: number;
  createdAt?: string;
  activatedAt?: string;

  studioSubscriptionStatus?: string;

}
