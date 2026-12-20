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
import { BillingService } from '../../../core/services/billing.service';
import { SocketService } from '../../../core/services/socket.service';

import { DashboardSummaryResponse } from '../../../models/response/dashboard-summary-response.model';

@Component({
  selector: 'app-o-dashboard',
  standalone: true,
  imports: [CommonModule, WelcomeNote],
  templateUrl: './o-dashboard.html',
  styleUrl: './o-dashboard.scss'
})
export class ODashboard implements OnInit, OnDestroy {

  authServiceData = inject(AuthService);

  private billingService = inject(BillingService);
  private socketService = inject(SocketService);
  private cdr = inject(ChangeDetectorRef);

  planType = 'TRIAL';
  progressPercent = 0;

  dashboardSummary: DashboardSummaryResponse['data'] | null = null;

  loading = false;

  // Socket unsubscribe callbacks
  private removeBillCreatedListener?: () => void;
  private removePaymentUpdatedListener?: () => void;

  private removeAlbumCreatedListener?: () => void;
  private removeAlbumPaymentUpdatedListener?: () => void;

  private removeEventCreatedListener?: () => void;
  private removeEventPaymentUpdatedListener?: () => void;

  private removeExpenseCreatedListener?: () => void;
  private removeCashTransactionListener?: () => void;

  constructor(private router: Router) {}

  ngOnInit(): void {

    this.getTrialProgress();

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
  }

  // =====================================
  // DASHBOARD SUMMARY
  // =====================================

  loadDashboardSummary(): void {

    this.loading = true;

    this.billingService.getDashboardSummary().subscribe({
      next: (response) => {

        if (response.success && response.data) {
          this.dashboardSummary = response.data;
          console.log('Dashboard summary:', this.dashboardSummary);
        }

        this.loading = false;
        this.cdr.markForCheck();
      },

      error: (error) => {
        console.error('Dashboard summary loading failed:', error);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // =====================================
  // FINANCIAL SUMMARY GETTERS
  // =====================================

  get collectionTotal(): number {
    return this.dashboardSummary?.collection?.total ?? 0;
  }

  get collectionToday(): number {
    return this.dashboardSummary?.collection?.today ?? 0;
  }

  get collectionMonthly(): number {
    return this.dashboardSummary?.collection?.monthly ?? 0;
  }

  get expenseTotal(): number {
    return this.dashboardSummary?.expenses?.total ?? 0;
  }

  get expenseToday(): number {
    return this.dashboardSummary?.expenses?.today ?? 0;
  }

  get expenseMonthly(): number {
    return this.dashboardSummary?.expenses?.monthly ?? 0;
  }

  get salesTotal(): number {
    return this.dashboardSummary?.sales?.total ?? 0;
  }

  get outstandingAmount(): number {
    return this.dashboardSummary?.outstandingAmount ?? 0;
  }

  get netOperatingBalance(): number {
    return this.dashboardSummary?.netOperatingBalance ?? 0;
  }

  get cashBalance(): number {
    return this.dashboardSummary?.cashManagement?.cash?.balance ?? 0;
  }

  get bankBalance(): number {
    return this.dashboardSummary?.cashManagement?.bank?.balance ?? 0;
  }

  get totalAvailableBalance(): number {
    return this.dashboardSummary?.cashManagement?.totalAvailableBalance ?? 0;
  }

  get studioBillingSales(): number {
    return this.dashboardSummary?.sales?.studioBilling ?? 0;
  }

  get albumBillingSales(): number {
    return this.dashboardSummary?.sales?.albumBilling ?? 0;
  }

  get eventBookingSales(): number {
    return this.dashboardSummary?.sales?.eventBooking ?? 0;
  }

  // =====================================
  // SALES COLLECTION PROGRESS
  // =====================================

  get collectionProgress(): number {

    if (this.salesTotal <= 0) {
      return 0;
    }

    return Math.min(
      100,
      Math.round((this.collectionTotal / this.salesTotal) * 100)
    );
  }

  get outstandingProgress(): number {

    if (this.salesTotal <= 0) {
      return 0;
    }

    return Math.min(
      100,
      Math.round((this.outstandingAmount / this.salesTotal) * 100)
    );
  }

  get studioSalesProgress(): number {
    return this.getSalesPercentage(this.studioBillingSales);
  }

  get albumSalesProgress(): number {
    return this.getSalesPercentage(this.albumBillingSales);
  }

  get eventSalesProgress(): number {
    return this.getSalesPercentage(this.eventBookingSales);
  }

  private getSalesPercentage(amount: number): number {

    if (this.salesTotal <= 0) {
      return 0;
    }

    return Math.min(
      100,
      Math.round((amount / this.salesTotal) * 100)
    );
  }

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

  getTrialProgress(): void {

    const studio = this.authServiceData.currentStudio();

    if (!studio?.trialStartDate || !studio?.trialEndDate) {
      this.progressPercent = 0;
      return;
    }

    const start = new Date(studio.trialStartDate);
    const end = new Date(studio.trialEndDate);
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