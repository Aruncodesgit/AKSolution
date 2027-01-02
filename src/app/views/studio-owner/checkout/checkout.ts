
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import { SubscriptionService } from '../../../core/services/subscription.service';
import { CouponService } from '../../../core/services/coupon.service';

import { CheckoutDetails } from '../../../models/response/checkout-response.model';
import { AuthService } from '../../../core/services/auth.service';
import { RazorpayPaymentResponse } from '../../../models/response/razorpay.model';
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

  // Checkout creation
  creatingCheckout = false;
  checkoutError = '';
  createdSubscriptionId = '';
  processingPayment = false;
  paymentSuccess = false;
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

            this.loadPendingCheckout(
              response.data.plan,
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
          this.cdr.detectChanges()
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
        this.cdr.detectChanges()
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
    this.router.navigate(['/studio-owner/plan']);
  }


  // Check and restore existing pending checkout
  loadPendingCheckout(plan: string, billingCycle: string): void {

    this.subscriptionService
      .getPendingCheckout(plan, billingCycle)
      .subscribe({

        next: (response) => {

          if (response.success && response.data) {

            const pending = response.data;

            this.createdSubscriptionId = pending._id;

            this.couponCode = pending.couponCode || '';

            this.couponDiscountAmount =
              pending.couponDiscountAmount;

            // Restore backend-calculated subscription amounts
            if (this.checkoutDetails) {

              this.checkoutDetails = {
                ...this.checkoutDetails,

                originalAmount: pending.originalAmount,

                billingDiscountPercentage:
                  pending.billingDiscountPercentage,

                billingDiscountAmount:
                  pending.billingDiscountAmount,

                couponDiscountAmount:
                  pending.couponDiscountAmount,

                previousSubscriptionCredit:
                  pending.previousSubscriptionCredit ?? 0,

                previousSubscriptionId:
                  pending.previousSubscriptionId ?? null,

                remainingPendingDays:
                  pending.remainingPendingDays ?? 0,

                totalDiscountAmount:
                  pending.totalDiscountAmount,

                finalAmount:
                  pending.finalAmount,

                startDate: pending.startDate,
                expiryDate: pending.expiryDate
              };

            }

          }

          this.cdr.detectChanges();

        },

        error: (error) => {

          console.error(
            'Unable to check pending checkout:',
            error
          );

        }

      });

  }


  verifyRazorpayPayment(
    subscriptionId: string,
    paymentResponse: RazorpayPaymentResponse
  ): void {

    this.subscriptionService.verifyPayment({
      subscriptionId,
      razorpay_order_id: paymentResponse.razorpay_order_id,
      razorpay_payment_id: paymentResponse.razorpay_payment_id,
      razorpay_signature: paymentResponse.razorpay_signature
    }).subscribe({

      next: (response) => {
        this.processingPayment = false;

        if (response.success) {
          this.paymentSuccess = true;
          this.checkoutError = '';
        } else {
          this.checkoutError = response.message || 'Payment verification failed.';
        }

        this.cdr.detectChanges();
      },

      error: (error) => {
        this.processingPayment = false;
        this.checkoutError =
          error?.error?.message || 'Payment verification failed. Please contact support if money was deducted.';

        this.cdr.detectChanges();
      }

    });
  }

  openRazorpayCheckout(order: {
    subscriptionId: string;
    razorpayOrderId: string;
    amount: number;
    currency: string;
    keyId: string;
  }): void {

    const options = {
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      name: 'AK Studio360',
      description: `${this.planName} - ${this.billingCycleName}`,
      order_id: order.razorpayOrderId,

      prefill: {
        name: this.currentUser()?.name || '',
        email: this.currentStudio()?.email || '',
        contact: this.currentStudio()?.phone || ''
      },

      theme: {
        color: '#6c63ff'
      },

      handler: (paymentResponse: RazorpayPaymentResponse) => {
        this.verifyRazorpayPayment(order.subscriptionId, paymentResponse);
      },

      modal: {
        ondismiss: () => {
          this.processingPayment = false;
          this.cdr.detectChanges();
        }
      }
    };

    const razorpay = new window.Razorpay(options);

    razorpay.on('payment.failed', (response: any) => {
      this.processingPayment = false;
      this.checkoutError =
        response?.error?.description || 'Payment failed. Please try again.';
      this.cdr.detectChanges();
    });

    razorpay.open();
  }

  createRazorpayOrder(subscriptionId: string): void {
    this.processingPayment = true;
    this.checkoutError = '';

    this.subscriptionService.createPaymentOrder(subscriptionId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.openRazorpayCheckout(response.data);
        } else {
          this.processingPayment = false;
          this.checkoutError = response.message || 'Unable to create payment order.';
        }

        this.cdr.detectChanges();
      },
      error: (error) => {
        this.processingPayment = false;
        this.checkoutError =
          error?.error?.message || 'Unable to create payment order.';
        this.cdr.detectChanges();
      }
    });
  }

  // Create subscription checkout
  createSubscriptionCheckout(): void {
    if (!this.checkoutDetails || this.creatingCheckout || this.processingPayment || this.paymentSuccess) {
      return;
    }

    this.checkoutError = '';

    // Reuse an existing pending subscription
    if (this.createdSubscriptionId) {
      this.createRazorpayOrder(this.createdSubscriptionId);
      return;
    }

    // Create a new pending subscription
    this.creatingCheckout = true;

    const request = {
      plan: this.checkoutDetails.plan,
      billingCycle: this.checkoutDetails.billingCycle,
      ...(this.appliedCoupon?.code
        ? { couponCode: this.appliedCoupon.code }
        : {})
    };

    this.subscriptionService.createCheckout(request).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.createdSubscriptionId = response.data.subscriptionId;

          this.couponDiscountAmount = response.data.couponDiscountAmount;

          this.checkoutDetails = {
            ...this.checkoutDetails!,
            originalAmount: response.data.originalAmount,
            billingDiscountPercentage: response.data.billingDiscountPercentage,
            billingDiscountAmount: response.data.billingDiscountAmount,
            couponDiscountAmount: response.data.couponDiscountAmount,
            totalDiscountAmount: response.data.totalDiscountAmount,
            finalAmount: response.data.finalAmount,
            startDate: response.data.startDate,
            expiryDate: response.data.expiryDate

          };

          this.creatingCheckout = false;
          this.cdr.detectChanges();

          this.createRazorpayOrder(this.createdSubscriptionId);
        } else {
          this.checkoutError = response.message || 'Unable to create checkout.';
          this.creatingCheckout = false;
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        this.checkoutError =
          error?.error?.message || 'Unable to create checkout. Please try again.';

        this.creatingCheckout = false;
        this.cdr.detectChanges();
      }
    });
  }



}
