
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import { SubscriptionService } from '../../../core/services/subscription.service';
import { CouponService } from '../../../core/services/coupon.service';

import { CheckoutDetails } from '../../../models/response/checkout-response.model';
import { AuthService } from '../../../core/services/auth.service';
interface CouponValidationResponse {
  success: boolean;
  message: string;
  data: {
    couponId: string;
    code: string;
    title: string;
    discountType: 'FIXED' | 'PERCENTAGE';
    discountValue: number;
    maxDiscountAmount: number | null;
  };
}

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.scss'
})
export class Checkout implements OnInit {
  private cdr = inject(ChangeDetectorRef)
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private subscriptionService = inject(SubscriptionService);
  private couponService = inject(CouponService);
  private authService = inject(AuthService);

// Logged-in profile information
currentUser = this.authService.currentUser;
currentStudio = this.authService.currentStudio;
  checkoutDetails: CheckoutDetails | null = null;

  loading = true;
  errorMessage = '';

  planName = '';
  billingCycleName = '';

  // Coupon properties
  couponCode = '';
  couponLoading = false;
  couponError = '';

  appliedCoupon: CouponValidationResponse['data'] | null = null;

  couponDiscountAmount = 0;
  showCouponCelebration = false;
  ngOnInit(): void {

    this.route.queryParamMap.subscribe(params => {

      const plan = params.get('plan');
      const billingCycle = params.get('billingCycle');

      if (!plan || !billingCycle) {
        this.router.navigate(['/pricing']);
        return;
      }

      this.loadCheckoutDetails(plan, billingCycle);

    });

  }

  // Get checkout details from backend
  loadCheckoutDetails(plan: string, billingCycle: string): void {

    this.loading = true;
    this.errorMessage = '';

    this.checkoutDetails = null;

    this.removeCoupon();

    this.subscriptionService
      .getCheckoutDetails(plan, billingCycle)
      .subscribe({

        next: (response) => {

          if (response.success && response.data) {

            this.checkoutDetails = response.data;

            this.planName = this.getPlanName(response.data.plan);

            this.billingCycleName = this.getBillingCycleName(
              response.data.billingCycle
            );
            

          } else {

            this.errorMessage =
              response.message || 'Unable to load checkout details.';

          }

          this.loading = false;
          this.cdr.detectChanges()
        },

        error: (error) => {

          this.loading = false;

          this.errorMessage =
            error?.error?.message ||
            'Unable to load subscription details. Please try again.';

        }

      });

  }

  // Plan display name
  getPlanName(plan: string): string {

    const names: Record<string, string> = {
      BASIC: 'Basic Plan',
      STANDARD: 'Standard Plan',
      PREMIUM: 'Premium Plan'
    };

    return names[plan] || plan;

  }

  // Billing cycle display name
  getBillingCycleName(cycle: string): string {

    const names: Record<string, string> = {
      MONTHLY: 'Monthly',
      QUARTERLY: 'Quarterly',
      HALF_YEARLY: 'Half-Yearly'
    };

    return names[cycle] || cycle;

  }

  // Final payable amount
  get payableAmount(): number {

    if (!this.checkoutDetails) {
      return 0;
    }

    return Math.max(
      0,
      Number(
        (
          this.checkoutDetails.finalAmount -
          this.couponDiscountAmount
        ).toFixed(2)
      )
    );

  }

  // Apply coupon
  applyCoupon(): void {

    const code = this.couponCode.trim().toUpperCase();

    if (!code) {

      this.couponError = 'Please enter a coupon code.';
      return;

    }

    if (!this.checkoutDetails || this.couponLoading) {
      return;
    }

    this.couponLoading = true;
    this.couponError = '';

    this.couponService.validateCoupon({ code }).subscribe({

      next: (response: CouponValidationResponse) => {

        if (!response.success || !response.data) {

          this.couponError =
            response.message || 'Invalid coupon code.';

          this.couponLoading = false;
          
          return;

        }

        const coupon = response.data;

        // Calculate coupon discount on the amount
        // remaining after billing-cycle discount.
        let discount = 0;

        if (coupon.discountType === 'FIXED') {

          discount = coupon.discountValue;

        } else if (coupon.discountType === 'PERCENTAGE') {

          discount =
            this.checkoutDetails!.finalAmount *
            coupon.discountValue / 100;

          if (coupon.maxDiscountAmount !== null) {

            discount = Math.min(
              discount,
              coupon.maxDiscountAmount
            );

          }

        }

        // Coupon discount cannot exceed payable amount
        discount = Math.min(
          discount,
          this.checkoutDetails!.finalAmount
        );

        this.couponDiscountAmount = Number(discount.toFixed(2));

        this.appliedCoupon = coupon;

        this.couponCode = coupon.code;

        this.couponLoading = false;
//         this.showCouponCelebration = true;
//         this.cdr.detectChanges()
// setTimeout(() => {
//   this.showCouponCelebration = false;
// }, 3000);
          this.cdr.detectChanges()
      },

      error: (error) => {

        this.couponError =
          error?.error?.message ||
          'Unable to apply coupon. Please try again.';

        this.couponLoading = false;

      }

    });

  }

  // Remove coupon
  removeCoupon(): void {

    this.appliedCoupon = null;

    this.couponDiscountAmount = 0;

    this.couponCode = '';

    this.couponError = '';

  }

  // Navigate back to pricing
  goToPricing(): void {
    this.router.navigate(['/pricing']);
  }

}
