export interface Coupon {
  _id: string;
  code: string;
  title: string;
  description: string;
  discountType: 'FIXED' | 'PERCENTAGE';
  discountValue: number;
  maxDiscountAmount: number | null;
  applicablePlans: string[];
  startDate: string;
  expiryDate: string;
}

export interface CouponResponse {
  success: boolean;
  message: string;
  data: Coupon[];
}

export interface ValidateCouponRequest {
  code: string;
}

export interface ValidatedCoupon {
  couponId: string;
  code: string;
  title: string;
  discountType: 'FIXED' | 'PERCENTAGE';
  discountValue: number;
  maxDiscountAmount: number | null;
}

export interface ValidateCouponResponse {
  success: boolean;
  message: string;
  data: ValidatedCoupon;
}


export interface AdminListCoupon {
  _id: string;
  code: string;
  title: string;
  description: string;
  discountType: 'FIXED' | 'PERCENTAGE';
  discountValue: number;
  maxDiscountAmount: number | null;
  applicablePlans: string[];
  eligibleStudioIds: string[];
  startDate: string;
  expiryDate: string;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
  createdAt?: string;
}