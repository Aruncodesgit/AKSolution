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
import { BaseChartDirective } from 'ng2-charts';
import {
  Chart,
  ChartData,
  ChartOptions,
  registerables
} from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-o-dashboard',
  standalone: true,
  imports: [BaseChartDirective, CommonModule, WelcomeNote],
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
  
  public salesChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        enabled: true
      }
    }
  };

  public collectionExpenseChartData: ChartData<'bar'> = {
    labels: ['Net Operating', 'Out Standing'],
    datasets: [
      {
        label: 'Amount',
        data: [0, 0],
        backgroundColor: [
          '#6579D5',
          '#E5AA50'
        ],
        borderRadius: 8,
        borderSkipped: false,
        barThickness: 45
      }
    ]
  };

  public collectionExpenseChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            return '₹' + Number(context.raw ?? 0).toLocaleString('en-IN');
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        border: {
          display: false
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: '#EEEEF3'
        },
        border: {
          display: false
        },
        ticks: {
          callback: (value) => {
            return '₹' + Number(value).toLocaleString('en-IN');
          }
        }
      }
    }
  };

  salesChartData: any;
  isChartVisible: boolean = true;
  // Socket unsubscribe callbacks
  private removeBillCreatedListener?: () => void;
  private removePaymentUpdatedListener?: () => void;

  private removeAlbumCreatedListener?: () => void;
  private removeAlbumPaymentUpdatedListener?: () => void;

  private removeEventCreatedListener?: () => void;
  private removeEventPaymentUpdatedListener?: () => void;

  private removeExpenseCreatedListener?: () => void;
  private removeCashTransactionListener?: () => void;

  constructor(private router: Router) { }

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

  updateSalesChart(): void { 
    this.salesChartData = {
      labels: [
        'Cash',
        'UPI',
        'Today'
      ],
      datasets: [
        {
          data: [
            this.collectionCash,
            this.collectionUPI,
            this.collectionToday
          ],
          backgroundColor: [
            '#6579D5',
            '#A77BD0',
            '#E5AA50'
          ],
          borderWidth: 0,
          hoverOffset: 6
        }
      ]
    };
  }

  updateCollectionExpenseChart(): void {

    this.collectionExpenseChartData = {
      labels: ['Net Operating', 'Out'],
      datasets: [
        {
          label: 'Amount',
          data: [
            this.netOperatingBalance,
            this.outstandingAmount
          ],
          backgroundColor: [
            '#6579D5',
            '#E5AA50'
          ],
          borderRadius: 8,
          borderSkipped: false,
          barThickness: 45
        }
      ]
    };
  }


  public salesTrendChartData: ChartData<'line'> = {
    labels: ['Cash', 'UPI'],
    datasets: [
      {
        label: 'Sales',
        data: [this.collectionCash, this.collectionUPI],
        borderColor: '#8B50C7',
        backgroundColor: 'rgba(139, 80, 199, 0.12)',
        pointBackgroundColor: '#8B50C7',
        pointRadius: 6,
        tension: 0.4
      }
    ]
  };

  public salesTrendChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { enabled: true }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  updateSalesTrendChart(): void {
    this.salesTrendChartData = {
      labels: ['Cash', 'UPI'],
      datasets: [
        {
          label: 'Sales',
          data: [this.collectionCash, this.collectionUPI],
          borderColor: '#8B50C7',
          backgroundColor: 'rgba(139, 80, 199, 0.12)',
          pointBackgroundColor: '#8B50C7',
          pointRadius: 6,
          tension: 0.4
        }
      ]
    };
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
          this.updateSalesChart();
          this.updateCollectionExpenseChart();
          this.updateSalesTrendChart()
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
  get collectionCash(): number {
    return this.dashboardSummary?.collection?.cash ?? 0;
  }
  get collectionUPI(): number {
    return this.dashboardSummary?.collection?.upi ?? 0;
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