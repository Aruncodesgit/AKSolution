import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import {
  CouponResponse,
  ValidateCouponRequest,
  ValidateCouponResponse
} from '../../models/response/coupon-response.model';

@Injectable({
  providedIn: 'root'
})
export class CouponService {

  private api = inject(ApiService);

  getAvailableCoupons() {
    return this.api.get<CouponResponse>('coupon/my-coupons');
  }

  validateCoupon(data: ValidateCouponRequest) {
    return this.api.post<ValidateCouponResponse>('coupon/validate', data);
  }

  // Super Admin
  getCoupons() {
    return this.api.get<any>('coupon/list');
  }

  createCoupon(data: any) {
    return this.api.post<any>('coupon/create', data);
  }

  updateCoupon(id: string, data: any) {
    return this.api.put<any>(`coupon/update/${id}`, data);
  }

  updateCouponStatus(id: string, data: any) {
    return this.api.put<any>(`coupon/status/${id}`, data);
  }

}