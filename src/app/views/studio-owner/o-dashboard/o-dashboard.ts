
import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Cards } from '../../shared/cards/cards';
import { WelcomeNote } from '../../welcome-note/welcome-note';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';
import { BillingService } from '../../../core/services/billing.service';
import { SocketService } from '../../../core/services/socket.service';
import { BillingSummary } from '../../../models/response/billing-summary-response.model';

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

  planType = 'TRIAL';
  progressPercent = 10;

  billingSummary: BillingSummary | null = null;

  private removeBillCreatedListener: (() => void) | null = null;
  private removePaymentUpdatedListener: (() => void) | null = null;

  dashboardCards:any[] = []
  private cdr = inject(ChangeDetectorRef);
  constructor(private router: Router) { }

  ngOnInit(): void {
    this.getTrialProgress();

    // Initial billing summary
    this.loadBillingSummary();

    // Listen for newly created bills
    this.removeBillCreatedListener =
      this.socketService.onBillCreated((data) => {
        console.log('New bill received:', data.billNumber);
        this.loadBillingSummary();
      });

    // Listen for payment updates
    this.removePaymentUpdatedListener =
      this.socketService.onBillPaymentUpdated((data) => {
        console.log('Payment updated:', data.billId);
        this.loadBillingSummary();
      });
  }

  // Fetch billing summary
  loadBillingSummary(): void { 
    this.billingService.getBillingSummary().subscribe({
      next: (response) => { 
        if (!response.success || !response.data) return; 
        this.billingSummary = response.data;  
        this.updateDashboardCards(response.data);
      },
      error: (error) => {
        console.error('Billing summary loading failed:', error);
      }
    });
  }

  // Update dashboard cards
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
     this.cdr.detectChanges()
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

    // Remove Socket.IO listeners
    this.removeBillCreatedListener?.();
    this.removePaymentUpdatedListener?.();
  }
}
