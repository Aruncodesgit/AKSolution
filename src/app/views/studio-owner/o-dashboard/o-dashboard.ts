
import {
  Component,
  inject,
  OnInit,
  OnDestroy,
  ChangeDetectorRef
} from '@angular/core';

import { Cards } from '../../shared/cards/cards';
import { WelcomeNote } from '../../welcome-note/welcome-note';
import { CommonModule } from '@angular/common';

import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';
import { BillingService } from '../../../core/services/billing.service';
import { SocketService } from '../../../core/services/socket.service';

import { BillingSummary } from '../../../models/response/billing-summary-response.model';
import { DashboardSummaryResponse } from '../../../models/response/dashboard-summary-response.model';

@Component({
  imports: [CommonModule, WelcomeNote, Cards],
  selector: 'app-o-dashboard',
  styleUrl: './o-dashboard.scss',
  templateUrl: './o-dashboard.html',
})
export class ODashboard implements OnInit, OnDestroy {

  authServiceData = inject(AuthService);
  private billingService = inject(BillingService);
  private socketService = inject(SocketService);
  private cdr = inject(ChangeDetectorRef);

  planType = 'TRIAL';
  progressPercent = 10;

  billingSummary: BillingSummary | null = null;

  dashboardSummary: DashboardSummaryResponse['data'] | null = null;

  dashboardCards: any[] = [];

  private removeBillCreatedListener: (() => void) | null = null;
  private removePaymentUpdatedListener: (() => void) | null = null;

  private removeAlbumCreatedListener: (() => void) | null = null;
  private removeAlbumPaymentUpdatedListener: (() => void) | null = null;

  private removeEventCreatedListener: (() => void) | null = null;
  private removeEventPaymentUpdatedListener: (() => void) | null = null;

  private removeExpenseCreatedListener: (() => void) | null = null;

  constructor(private router: Router) {}

  ngOnInit(): void {

    this.getTrialProgress();

    // Initial API calls 
    this.loadDashboardSummary();

    // Studio billing - new bill
    this.removeBillCreatedListener =
      this.socketService.onBillCreated(() => { 
        this.loadDashboardSummary();
      });

    // Studio billing - payment updated
    this.removePaymentUpdatedListener =
      this.socketService.onBillPaymentUpdated(() => { 
        this.loadDashboardSummary();
      });

    // Album billing - new album
    this.removeAlbumCreatedListener =
      this.socketService.onAlbumCreated(() => {
        this.loadDashboardSummary();
      });

    // Album billing - payment updated
    this.removeAlbumPaymentUpdatedListener =
      this.socketService.onAlbumPaymentUpdated(() => {
        this.loadDashboardSummary();
      });

    // Event booking - new booking
    this.removeEventCreatedListener =
      this.socketService.onEventCreated(() => {
        this.loadDashboardSummary();
      });

    // Event booking - payment updated
    this.removeEventPaymentUpdatedListener =
      this.socketService.onEventPaymentUpdated(() => {
        this.loadDashboardSummary();
      });

    // Expense created
    this.removeExpenseCreatedListener =
      this.socketService.onExpenseCreated(() => {
        this.loadDashboardSummary();
      });

      this.socketService.onCashTransactionCreated(() => {
  this.loadDashboardSummary();
});
  }

  // Existing billing summary
  // loadBillingSummary(): void {

  //   this.billingService.getBillingSummary().subscribe({
  //     next: (response) => {

  //       if (!response.success || !response.data) return;

  //       this.billingSummary = response.data;

  //       this.updateDashboardCards(response.data);
  //     },
  //     error: (error) => {
  //       console.error('Billing summary loading failed:', error);
  //     }
  //   });
  // }

  // Overall dashboard summary
  loadDashboardSummary(): void {

    this.billingService.getDashboardSummary().subscribe({
      next: (response) => {

        if (!response.success || !response.data) return;

        this.dashboardSummary = response.data;
        console.log(this.dashboardSummary)
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Dashboard summary loading failed:', error);
      }
    });
  }

  // Existing billing cards
  private updateDashboardCards(summary: BillingSummary): void {

    const formatCurrency = (amount: number) =>
      '₹' + amount.toLocaleString('en-IN');

    this.dashboardCards = [
      {
        label: 'Total Bills',
        count: summary.today.totalBills,
        icon: 'bi bi-receipt',
        color: '#e2f8ed'
      },
      {
        label: 'Total Sales',
        count: formatCurrency(summary.today.totalCollection),
        icon: 'bi bi-wallet2',
        color: '#eee5ff'
      },
      {
        label: 'UPI Collection',
        count: formatCurrency(summary.today.upiCollection),
        icon: 'bi bi-qr-code-scan',
        color: '#fff0dc'
      },
      {
        label: 'Cash Collection',
        count: formatCurrency(summary.today.cashCollection),
        icon: 'bi bi-cash-stack',
        color: '#ffe5eb'
      }
    ];

    this.cdr.detectChanges();
  }

  // Currency formatting for HTML
  formatCurrency(amount: number | null | undefined): string {

    return '₹' + (amount ?? 0).toLocaleString('en-IN');
  }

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
      Math.max(0, Math.round((remainingDays / totalDays) * 100))
    );
  }

  upgradePlan(): void {
    this.router.navigate(['/studio-owner/plan']);
  }

  ngOnDestroy(): void {

    // Remove Studio Billing listeners
    this.removeBillCreatedListener?.();
    this.removePaymentUpdatedListener?.();

    // Remove Album Billing listeners
    this.removeAlbumCreatedListener?.();
    this.removeAlbumPaymentUpdatedListener?.();

    // Remove Event Booking listeners
    this.removeEventCreatedListener?.();
    this.removeEventPaymentUpdatedListener?.();

    // Remove Expense listener
    this.removeExpenseCreatedListener?.();
  }
}
