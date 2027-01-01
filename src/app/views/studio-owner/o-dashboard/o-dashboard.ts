import {
  Component,
  inject,
  OnInit,
  OnDestroy,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { WelcomeNote } from '../../welcome-note/welcome-note';

import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';
import { SocketService } from '../../../core/services/socket.service';

import { DashboardSummaryResponse } from '../../../models/response/dashboard-summary-response.model';
import { DashboardService } from '../../../core/services/dashboard.service';
import { FormsModule } from '@angular/forms';
@Component({
  selector: 'app-o-dashboard',
  standalone: true,
  imports: [CommonModule, WelcomeNote, FormsModule],
  templateUrl: './o-dashboard.html',
  styleUrl: './o-dashboard.scss'
})
export class ODashboard implements OnInit, OnDestroy {

  authServiceData = inject(AuthService);

  private dashboardService = inject(DashboardService);
  private socketService = inject(SocketService);
  private cdr = inject(ChangeDetectorRef);

  planType = 'TRIAL';
  progressPercent = 0;

  dashboardSummary: DashboardSummaryResponse['data'] | null = null;

  loading = false;
  monthlySummaryToday: any;


  salesChartData: any;
  isChartVisible: boolean = true;
  outstandingAmounts: any;
  // Socket unsubscribe callbacks
  private removeBillCreatedListener?: () => void;
  private removePaymentUpdatedListener?: () => void;

  private removeAlbumCreatedListener?: () => void;
  private removeAlbumPaymentUpdatedListener?: () => void;

  private removeEventCreatedListener?: () => void;
  private removeEventPaymentUpdatedListener?: () => void;

  private removeExpenseCreatedListener?: () => void;
  private removeCashTransactionListener?: () => void;
  private removeRefundCreatedListener?: () => void;

  isMonthDropdownOpen = false;

  selectedPeriod: 'TODAY' | 'MONTH' | 'YEAR' = 'TODAY';

  selectedMonth = '';

  months: { label: string; value: string }[] = [];

  dashboardPage = 0;

  Math = Math;
  constructor(private router: Router) { }

  ngOnInit(): void {

    this.getTrialProgress();
    this.getSubscriptionRemainingDays()
    this.initializeMonthOptions();
    // Initial dashboard API call
    this.loadDashboardSummary();

    // Studio billing
    this.removeBillCreatedListener =
      this.socketService.onBillCreated(() => {
        this.loadDashboardSummary();
      });

    this.removePaymentUpdatedListener =
      this.socketService.onBillPaymentUpdated(() => {
        this.loadDashboardSummary();
      });

    // Album billing
    this.removeAlbumCreatedListener =
      this.socketService.onAlbumCreated(() => {
        this.loadDashboardSummary();
      });

    this.removeAlbumPaymentUpdatedListener =
      this.socketService.onAlbumPaymentUpdated(() => {
        this.loadDashboardSummary();
      });

    // Event booking
    this.removeEventCreatedListener =
      this.socketService.onEventCreated(() => {
        this.loadDashboardSummary();
      });

    this.removeEventPaymentUpdatedListener =
      this.socketService.onEventPaymentUpdated(() => {
        this.loadDashboardSummary();
      });

    // Expense
    this.removeExpenseCreatedListener =
      this.socketService.onExpenseCreated(() => {
        this.loadDashboardSummary();
      });

    // Cash management
    this.removeCashTransactionListener =
      this.socketService.onCashTransactionCreated((data) => {
        console.log('Cash transaction received:', data);
        this.loadDashboardSummary();
      });

    this.removeRefundCreatedListener =
      this.socketService.onRefundCreated(() => {
        this.loadDashboardSummary();
      });

  }


  private initializeMonthOptions(): void {
    const currentDate = new Date();

    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();

    this.selectedMonth =
      `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;

    this.months = Array.from({ length: 24 }, (_, index) => {
      const date = new Date(currentYear, currentMonth - index, 1);

      const year = date.getFullYear();
      const month = date.getMonth() + 1;

      return {
        label: date.toLocaleDateString('en-IN', {
          month: 'long',
          year: 'numeric'
        }),
        value: `${year}-${String(month).padStart(2, '0')}`
      };
    });
  }

  get selectedMonthLabel(): string {
    return this.months.find(
      month => month.value === this.selectedMonth
    )?.label ?? 'Select Month';
  }

  toggleMonthDropdown(): void {
    this.isMonthDropdownOpen = !this.isMonthDropdownOpen;
  }

  changePeriod(period: 'TODAY' | 'MONTH' | 'YEAR'): void {
    if (this.selectedPeriod === period) {
      return;
    }

    this.selectedPeriod = period;
    this.isMonthDropdownOpen = false;

    this.loadDashboardSummary();
    this.cdr.detectChanges();
  }

  selectMonth(month: { label: string; value: string }): void {
    if (
      this.selectedMonth === month.value &&
      this.selectedPeriod === 'MONTH'
    ) {
      this.isMonthDropdownOpen = false;
      return;
    }

    this.selectedMonth = month.value;
    this.selectedPeriod = 'MONTH';
    this.isMonthDropdownOpen = false;

    this.loadDashboardSummary();
    this.cdr.detectChanges();
  }

  // ===================================selectedPeriod==
  // DASHBOARD SUMMARY
  // =====================================

  changeDashboardPage(page: number): void {
    if (page < 0 || page > 1) return;

    this.dashboardPage = page;
  }

  loadDashboardSummary(): void {
    this.loading = true;

    let params: {
      type: 'TODAY' | 'MONTH' | 'YEAR';
      month?: number;
      year?: number;
    };

    if (this.selectedPeriod === 'TODAY') {

      params = {
        type: 'TODAY'
      };

    } else if (this.selectedPeriod === 'MONTH') {

      const [year, month] = this.selectedMonth.split('-').map(Number);

      params = {
        type: 'MONTH',
        month,
        year
      };

    } else {

      params = {
        type: 'YEAR',
        year: new Date().getFullYear()
      };

    }

    this.dashboardService.getDashboardSummary(params).subscribe({

      next: (response) => {

        if (response.success && response.data) {

          this.dashboardSummary = response.data;
          console.log(this.dashboardSummary)
          if (this.selectedPeriod === 'YEAR') {
            this.monthlySummaryToday = this.calculateYearlySummary(
              response.data.monthlySummary ?? []
            );
          } else {
            this.monthlySummaryToday =
              response.data.monthlySummary?.[0] ?? null;
          }

          this.outstandingAmounts = response.data.outstandingAmount;
        }

        this.loading = false;
        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Dashboard summary loading failed:', error);

        this.loading = false;
      }

    });
  }

  private calculateYearlySummary(months: any[]): any {
    const summary = {
      month: 0,
      year: months[0]?.year ?? new Date().getFullYear(),

      collection: {
        total: 0,
        cash: 0,
        upi: 0,
        byModule: {
          studioBilling: 0,
          albumBilling: 0,
          eventBooking: 0
        }
      },

      expenses: {
        total: 0,
        cash: 0,
        upi: 0
      },

      refunds: {
        total: 0,
        cash: 0,
        upi: 0,
        byModule: {
          studioBilling: 0,
          albumBilling: 0,
          eventBooking: 0
        }
      },

      netCollection: 0,
      netOperatingResult: 0,
      resultType: 'NEUTRAL'
    };

    months.forEach(item => {
      summary.collection.total += item.collection.total;
      summary.collection.cash += item.collection.cash;
      summary.collection.upi += item.collection.upi;

      summary.collection.byModule.studioBilling += item.collection.byModule.studioBilling;
      summary.collection.byModule.albumBilling += item.collection.byModule.albumBilling;
      summary.collection.byModule.eventBooking += item.collection.byModule.eventBooking;

      summary.expenses.total += item.expenses.total;
      summary.expenses.cash += item.expenses.cash;
      summary.expenses.upi += item.expenses.upi;

      summary.refunds.total += item.refunds.total;
      summary.refunds.cash += item.refunds.cash;
      summary.refunds.upi += item.refunds.upi;

      summary.refunds.byModule.studioBilling += item.refunds.byModule.studioBilling;
      summary.refunds.byModule.albumBilling += item.refunds.byModule.albumBilling;
      summary.refunds.byModule.eventBooking += item.refunds.byModule.eventBooking;
    });

    summary.netCollection =
      summary.collection.total - summary.refunds.total;

    summary.netOperatingResult =
      summary.netCollection - summary.expenses.total;

    summary.resultType =
      summary.netOperatingResult > 0
        ? 'PROFIT'
        : summary.netOperatingResult < 0
          ? 'LOSS'
          : 'NEUTRAL';

    return summary;
  }

  getCashFlowProgress(value: number, totalIncome: number): number {
    if (!totalIncome || totalIncome <= 0) {
      return 0;
    }

    return Math.min((value / totalIncome) * 100, 100);
  }




  // =====================================
  // FINANCIAL SUMMARY GETTERS
  // =====================================

  // get collectionTotal(): number {
  //   return this.dashboardSummary?.collection?.total ?? 0;
  // }
  // get collectionCash(): number {
  //   return this.dashboardSummary?.collection?.cash ?? 0;
  // }
  // get collectionUPI(): number {
  //   return this.dashboardSummary?.collection?.upi ?? 0;
  // }

  // get collectionToday(): number {
  //   return this.dashboardSummary?.collection?.today ?? 0;
  // }

  // get collectionMonthly(): number {
  //   return this.dashboardSummary?.collection?.monthly ?? 0;
  // }

  // get expenseTotal(): number {
  //   return this.dashboardSummary?.expenses?.total ?? 0;
  // }

  // get expenseToday(): number {
  //   return this.dashboardSummary?.expenses?.today ?? 0;
  // }

  // get expenseMonthly(): number {
  //   return this.dashboardSummary?.expenses?.monthly ?? 0;
  // }

  // get salesTotal(): number {
  //   return this.dashboardSummary?.sales?.total ?? 0;
  // }

  // get outstandingAmount(): number {
  //   return this.dashboardSummary?.outstandingAmount ?? 0;
  // }

  // get netOperatingBalance(): number {
  //   return this.dashboardSummary?.netOperatingBalance ?? 0;
  // }

  // get cashBalance(): number {
  //   return this.dashboardSummary?.cashManagement?.cash?.balance ?? 0;
  // }

  // get bankBalance(): number {
  //   return this.dashboardSummary?.cashManagement?.bank?.balance ?? 0;
  // }

  // get totalAvailableBalance(): number {
  //   return this.dashboardSummary?.cashManagement?.totalAvailableBalance ?? 0;
  // }

  // get studioBillingSales(): number {
  //   return this.dashboardSummary?.sales?.studioBilling ?? 0;
  // }

  // get albumBillingSales(): number {
  //   return this.dashboardSummary?.sales?.albumBilling ?? 0;
  // }

  // get eventBookingSales(): number {
  //   return this.dashboardSummary?.sales?.eventBooking ?? 0;
  // }

  // =====================================
  // SALES COLLECTION PROGRESS
  // =====================================

  // get collectionProgress(): number {

  //   if (this.salesTotal <= 0) {
  //     return 0;
  //   }

  //   return Math.min(
  //     100,
  //     Math.round((this.collectionTotal / this.salesTotal) * 100)
  //   );
  // }

  // get outstandingProgress(): number {

  //   if (this.salesTotal <= 0) {
  //     return 0;
  //   }

  //   return Math.min(
  //     100,
  //     Math.round((this.outstandingAmount / this.salesTotal) * 100)
  //   );
  // }

  // get studioSalesProgress(): number {
  //   return this.getSalesPercentage(this.studioBillingSales);
  // }

  // get albumSalesProgress(): number {
  //   return this.getSalesPercentage(this.albumBillingSales);
  // }

  // get eventSalesProgress(): number {
  //   return this.getSalesPercentage(this.eventBookingSales);
  // }

  // private getSalesPercentage(amount: number): number {

  //   if (this.salesTotal <= 0) {
  //     return 0;
  //   }

  //   return Math.min(
  //     100,
  //     Math.round((amount / this.salesTotal) * 100)
  //   );
  // }

  // =====================================
  // CURRENCY
  // =====================================

  formatCurrency(amount: number | null | undefined): string {

    return '₹' + Number(amount ?? 0).toLocaleString('en-IN', {
      maximumFractionDigits: 2
    });
  }

  // =====================================
  // SUBSCRIPTION
  // =====================================

  getRemainingDays(endDate: string | null | undefined): number {

    if (!endDate) return 0;

    const today = new Date();
    const trialEnd = new Date(endDate);

    today.setHours(0, 0, 0, 0);
    trialEnd.setHours(0, 0, 0, 0);

    const difference = trialEnd.getTime() - today.getTime();

    return Math.max(
      0,
      Math.ceil(difference / (1000 * 60 * 60 * 24))
    );
  }

  
getSubscriptionEndDate(): any | Date | null {
  const studio = this.authServiceData.currentStudio();

  if (!studio) {
    return null;
  }

  if (studio.subscriptionStatus === 'TRIAL') {
    return studio.trialEndDate;
  }

  return studio.subscriptionExpiryDate;
}

getSubscriptionRemainingDays(): number {
  const endDate = this.getSubscriptionEndDate();

  if (!endDate) {
    return 0;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const expiry = new Date(endDate);
  expiry.setHours(0, 0, 0, 0);

  const difference = expiry.getTime() - today.getTime();

  return Math.max(
    0,
    Math.ceil(difference / (1000 * 60 * 60 * 24))
  );
}

getTrialProgress(): void {
  const studio = this.authServiceData.currentStudio();

  if (!studio) {
    this.progressPercent = 0;
    return;
  }

  const startDate = studio.subscriptionStatus === 'TRIAL'
    ? studio.trialStartDate
    : studio.subscriptionStartDate;

  const endDate = studio.subscriptionStatus === 'TRIAL'
    ? studio.trialEndDate
    : studio.subscriptionExpiryDate;

  if (!startDate || !endDate) {
    this.progressPercent = 0;
    return;
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  const today = new Date();

  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  const totalDays = end.getTime() - start.getTime();
  const remainingDays = end.getTime() - today.getTime();

  if (totalDays <= 0) {
    this.progressPercent = 0;
    return;
  }

  this.progressPercent = Math.min(
    100,
    Math.max(
      0,
      Math.round((remainingDays / totalDays) * 100)
    )
  );
}


  upgradePlan(): void {
    this.router.navigate(['/studio-owner/plan']);
  }

  // =====================================
  // DESTROY SOCKET LISTENERS
  // =====================================

  ngOnDestroy(): void {

    this.removeBillCreatedListener?.();
    this.removePaymentUpdatedListener?.();

    this.removeAlbumCreatedListener?.();
    this.removeAlbumPaymentUpdatedListener?.();

    this.removeEventCreatedListener?.();
    this.removeEventPaymentUpdatedListener?.();

    this.removeExpenseCreatedListener?.();
    this.removeCashTransactionListener?.();
  }

}