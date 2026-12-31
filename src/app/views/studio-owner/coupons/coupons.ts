import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
 
import { Coupon } from '../../../models/response/coupon-response.model';
import { CouponService } from '../../../core/services/coupon.service';

type CouponTab = 'ALL' | 'ACTIVE' | 'EXPIRED';

@Component({
  selector: 'app-coupons',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './coupons.html',
  styleUrl: './coupons.scss'
})
export class Coupons implements OnInit {

  private couponService = inject(CouponService);
  private cdr = inject(ChangeDetectorRef)
  coupons: Coupon[] = [];

  activeTab: CouponTab = 'ALL';

  currentPage = 1;
  itemsPerPage = 6;

  isLoading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.getAvailableCoupons();
  }

  getAvailableCoupons(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.couponService.getAvailableCoupons().subscribe({

      next: (response) => {
        this.coupons = response.data || [];
        this.currentPage = 1;
        this.isLoading = false;
        this.cdr.detectChanges()
      },

      error: (error) => {
        this.isLoading = false;
        this.errorMessage =
          error?.error?.message || 'Unable to fetch coupons.';
      }

    });
  }

  get filteredCoupons(): Coupon[] {

    const now = new Date();

    return this.coupons.filter(coupon => {

      const isExpired = new Date(coupon.expiryDate) < now;

      if (this.activeTab === 'ACTIVE') {
        return !isExpired;
      }

      if (this.activeTab === 'EXPIRED') {
        return isExpired;
      }

      return true;
    });
  }

  get paginatedCoupons(): Coupon[] {

    const startIndex = (this.currentPage - 1) * this.itemsPerPage;

    return this.filteredCoupons.slice(
      startIndex,
      startIndex + this.itemsPerPage
    );
  }

  get totalPages(): number {
    return Math.ceil(this.filteredCoupons.length / this.itemsPerPage);
  }

  get totalPagesArray(): number[] {
    return Array.from(
      { length: this.totalPages },
      (_, index) => index + 1
    );
  }

  get allCount(): number {
    return this.coupons.length;
  }

  get activeCount(): number {
  const now = new Date();

  return this.coupons.filter(
    coupon => new Date(coupon.expiryDate) >= now
  ).length;
}

 get expiredCount(): number {
  const now = new Date();

  return this.coupons.filter(
    coupon => new Date(coupon.expiryDate) < now
  ).length;
}

  isCouponExpired(coupon: Coupon): boolean {
  return new Date(coupon.expiryDate).getTime() < Date.now();
}

  changeTab(tab: CouponTab): void {
    this.activeTab = tab;
    this.currentPage = 1;
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages) {
      return;
    }

    this.currentPage = page;
  }

  copyCoupon(code: string): void {

    navigator.clipboard.writeText(code).then(() => {
      // Add toast notification here.
    }).catch(() => {
      this.errorMessage = 'Unable to copy coupon code.';
    });

  }

}