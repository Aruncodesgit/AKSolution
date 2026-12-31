import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
type BillingCycle = 'MONTHLY' | 'QUARTERLY' | 'HALF_YEARLY';

@Component({
  selector: 'app-pricing-plan',
  standalone: true,
  imports: [CommonModule],
  styleUrl: './pricing-plan.scss',
  templateUrl: './pricing-plan.html',
})
export class PricingPlan {
   private router = inject(Router);
  selectedCycle: BillingCycle = 'MONTHLY';

  billingCycles = [
  {
    key: 'MONTHLY' as BillingCycle,
    label: 'Monthly',
    days: 30,
    months: 1,
    discount: 0
  },
  {
    key: 'QUARTERLY' as BillingCycle,
    label: 'Quarterly',
    days: 90,
    months: 3,
    discount: 5
  },
  {
    key: 'HALF_YEARLY' as BillingCycle,
    label: 'Half-Yearly',
    days: 180,
    months: 6,
    discount: 10
  }
];

   plans = {
  BASIC: 499,
  STANDARD: 999,
  PREMIUM: 1499
};

  get selectedBilling() {
  return this.billingCycles.find(
    cycle => cycle.key === this.selectedCycle
  )!;
}

  get selectedDays() {
  return this.selectedBilling.days;
}

  getPlanPrice(plan: keyof typeof this.plans): number {
  const totalPrice = this.plans[plan] * this.selectedBilling.months;

  return totalPrice - (totalPrice * this.selectedBilling.discount / 100);
}

 selectBillingCycle(cycle: BillingCycle) {
  this.selectedCycle = cycle;
}


 choosePlan(plan: 'BASIC' | 'STANDARD' | 'PREMIUM') {
    this.router.navigate(['/studio-owner/checkout'], {
      queryParams: {
        plan: plan,
        billingCycle: this.selectedCycle
      }
    });
  }

}