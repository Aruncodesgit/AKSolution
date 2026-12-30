
import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  inject,
  OnInit
} from '@angular/core';

import { DashboardService } from '../../../core/services/dashboard.service';
import { SocketService } from '../../../core/services/socket.service';
import { DashboardSummaryResponse } from '../../../models/response/dashboard-summary-response.model';

import {
  Chart,
  BarController,
  CategoryScale,
  LinearScale,
  BarElement,
  DoughnutController,
  ArcElement,
  Tooltip,
  Legend,
  ChartOptions,
  ChartConfiguration
} from 'chart.js';

import {
  provideCharts,
  withDefaultRegisterables,
  BaseChartDirective
} from 'ng2-charts';

Chart.register(
  CategoryScale,
  LinearScale,
  BarController,
  BarElement,
  DoughnutController,
  ArcElement,
  Tooltip,
  Legend
);

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './analytics.html',
  styleUrl: './analytics.scss',
  providers: [
    provideCharts(withDefaultRegisterables())
  ]
})
export class Analytics implements OnInit {

  private cdr = inject(ChangeDetectorRef);
  private dashboardService = inject(DashboardService);
  private socketService = inject(SocketService);

  planType = 'TRIAL';
  progressPercent = 0;

  dashboardSummary: DashboardSummaryResponse['data'] | null = null;

  loading = false;
  monthlySummaryToday: any = null;

  isMonthDropdownOpen = false;

  selectedPeriod: 'TODAY' | 'MONTH' | 'YEAR' = 'TODAY';

  selectedMonth = '';

  months: { label: string; value: string }[] = [];

  monthNames: string[] = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
]; 
  // PROFIT / LOSS METER

  public profitLossAmount = 0;

  public profitLossType: 'PROFIT' | 'LOSS' | 'NEUTRAL' = 'NEUTRAL';

  public profitLossColor = '#9CA3AF';

  public profitLossChartData: ChartConfiguration<'doughnut'>['data'] = {
    labels: ['Result', 'Remaining'],
    datasets: [
      {
        data: [0, 100],
        backgroundColor: ['#9CA3AF', '#E9EDF2'],
        borderWidth: 0
      }
    ]
  };

  public profitLossChartOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    rotation: 270,
    circumference: 180,
    cutout: '82%',
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        enabled: false
      }
    }
  };

  // COLLECTIONS VS REFUNDS CHART

  public collectionRefundChartData: ChartConfiguration<'bar'>['data'] = {
    labels: ['Studio Billing', 'Album Billing', 'Event Booking'],
    datasets: [
      {
        label: 'Collections',
        data: [0, 0, 0],
        backgroundColor: '#36A987',
        borderRadius: 5,
        barThickness: 18
      },
      {
        label: 'Refunds',
        data: [0, 0, 0],
        backgroundColor: '#E58A75',
        borderRadius: 5,
        barThickness: 18
      }
    ]
  };

  public collectionRefundChartOptions: ChartOptions<'bar'> = {
    indexAxis: 'x',
    responsive: true,
    maintainAspectRatio: false,

    plugins: {
      legend: {
        display: true,
        position: 'top',
        align: 'end',
        labels: {
          boxWidth: 12,
          boxHeight: 12,
          padding: 15,
          font: {
            size: 11
          }
        }
      },

      tooltip: {
        callbacks: {
          label: (context) => {
            return `${context.dataset.label}: ₹${context.parsed.y ?? 0}`;
          }
        }
      }
    },

    scales: {
      x: {
        stacked: false,
        ticks: {
          autoSkip: false,
          maxRotation: 0,
          minRotation: 0,
          font: {
            size: 11
          }
        },
        grid: {
          display: false
        }
      },

      y: {
        stacked: false,
        beginAtZero: true,
        ticks: {
          callback: (value) => `₹${value}`,
          font: {
            size: 11
          }
        },
        grid: {
          color: '#EEEEEE'
        }
      }
    }
  };

  ngOnInit(): void {
    this.initializeMonthOptions();
    this.loadDashboardSummary();
  }

  // LOAD DASHBOARD SUMMARY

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

          if (this.selectedPeriod === 'YEAR') {

            this.monthlySummaryToday = this.calculateYearlySummary(
              response.data.monthlySummary ?? []
            );

          } else {

            this.monthlySummaryToday =
              response.data.monthlySummary?.[0] ?? null;

          }

          this.updateCollectionRefundChart(this.monthlySummaryToday);

          this.updateProfitLossMeter(this.monthlySummaryToday);

          console.log('Dashboard Summary:', this.dashboardSummary);
          console.log('Selected Summary:', this.monthlySummaryToday);

        }

        this.loading = false;
        this.cdr.detectChanges();

      },

      error: (error) => {

        console.error('Dashboard summary loading failed:', error);

        this.loading = false;
        this.cdr.detectChanges();

      }

    });

  }

  get selectedMonthName(): string {
  const month = this.dashboardSummary?.monthlySummary?.[0]?.month;

  return month ? this.monthNames[month - 1] : 'Monthly';
}

  // COLLECTIONS VS REFUNDS CHART 
  updateCollectionRefundChart(response: any): void {

    if (this.selectedPeriod === 'YEAR') {

      const monthlyData = this.dashboardSummary?.monthlySummary ?? [];

      const monthNames = [
        'Jan', 'Feb', 'Mar', 'Apr',
        'May', 'Jun', 'Jul', 'Aug',
        'Sep', 'Oct', 'Nov', 'Dec'
      ];

      const monthlyMap = new Map(
        monthlyData.map((item: any) => [Number(item.month), item])
      );

      // Yearly chart: six datasets, grouped by month.
      // Studio = blue, Album = purple, Event = green.
      // Refunds use lighter shades of the same module colours.

      this.collectionRefundChartData = {
        labels: monthNames,

        datasets: [
          {
            label: 'Studio Collections',
            data: monthNames.map((_, index) => {
              const item: any = monthlyMap.get(index + 1);
              return item?.collection?.byModule?.studioBilling ?? 0;
            }),
            backgroundColor: '#6475D8',
            borderRadius: 4,
            barThickness: 9,
            categoryPercentage: 0.8,
            barPercentage: 0.9
          },

          {
            label: 'Studio Refunds',
            data: monthNames.map((_, index) => {
              const item: any = monthlyMap.get(index + 1);
              return item?.refunds?.byModule?.studioBilling ?? 0;
            }),
            backgroundColor: '#AAB5F0',
            borderRadius: 4,
            barThickness: 9,
            categoryPercentage: 0.8,
            barPercentage: 0.9
          },

          {
            label: 'Album Collections',
            data: monthNames.map((_, index) => {
              const item: any = monthlyMap.get(index + 1);
              return item?.collection?.byModule?.albumBilling ?? 0;
            }),
            backgroundColor: '#A47BC8',
            borderRadius: 4,
            barThickness: 9,
            categoryPercentage: 0.8,
            barPercentage: 0.9
          },

          {
            label: 'Album Refunds',
            data: monthNames.map((_, index) => {
              const item: any = monthlyMap.get(index + 1);
              return item?.refunds?.byModule?.albumBilling ?? 0;
            }),
            backgroundColor: '#D0B9E5',
            borderRadius: 4,
            barThickness: 9,
            categoryPercentage: 0.8,
            barPercentage: 0.9
          },

          {
            label: 'Event Collections',
            data: monthNames.map((_, index) => {
              const item: any = monthlyMap.get(index + 1);
              return item?.collection?.byModule?.eventBooking ?? 0;
            }),
            backgroundColor: '#36A987',
            borderRadius: 4,
            barThickness: 9,
            categoryPercentage: 0.8,
            barPercentage: 0.9
          },

          {
            label: 'Event Refunds',
            data: monthNames.map((_, index) => {
              const item: any = monthlyMap.get(index + 1);
              return item?.refunds?.byModule?.eventBooking ?? 0;
            }),
            backgroundColor: '#9BD8C2',
            borderRadius: 4,
            barThickness: 9,
            categoryPercentage: 0.8,
            barPercentage: 0.9
          }
        ]
      };

    } else {

      const collection = response?.collection?.byModule;
      const refunds = response?.refunds?.byModule;

      this.collectionRefundChartData = {
        labels: [
          'Studio Billing',
          'Album Billing',
          'Event Booking'
        ],

        datasets: [
          {
            label: 'Collections',
            data: [
              collection?.studioBilling ?? 0,
              collection?.albumBilling ?? 0,
              collection?.eventBooking ?? 0
            ],
            backgroundColor: '#36A987',
            borderRadius: 5,
            barThickness: 22
          },

          {
            label: 'Refunds',
            data: [
              refunds?.studioBilling ?? 0,
              refunds?.albumBilling ?? 0,
              refunds?.eventBooking ?? 0
            ],
            backgroundColor: '#E58A75',
            borderRadius: 5,
            barThickness: 22
          }
        ]
      };

    }

    // Keep the same vertical orientation for all periods.

    this.collectionRefundChartOptions = {
      ...this.collectionRefundChartOptions,

      indexAxis: 'x',

      scales: {
        x: {
          stacked: false,
          ticks: {
            autoSkip: false,
            maxRotation: 0,
            minRotation: 0,
            font: {
              size: 11
            }
          },
          grid: {
            display: false
          }
        },

        y: {
          stacked: false,
          beginAtZero: true,
          ticks: {
            callback: (value) => `₹${value}`,
            font: {
              size: 11
            }
          },
          grid: {
            color: '#EEEEEE'
          }
        }
      }
    };

  }

  // PROFIT / LOSS METER

  updateProfitLossMeter(response: any): void {

    const amount = Number(response?.netOperatingResult ?? 0);

    this.profitLossAmount = Math.abs(amount);

    this.profitLossType = response?.resultType ?? 'NEUTRAL';

    let color = '#9CA3AF';

    if (this.profitLossType === 'PROFIT') {
      color = '#36A987';
    } else if (this.profitLossType === 'LOSS') {
      color = '#E46F6F';
    }

    this.profitLossColor = color;

    const percentage = Math.min(
      Math.abs(amount) / 10000 * 100,
      100
    );

    this.profitLossChartData = {
      labels: [this.profitLossType, 'Remaining'],
      datasets: [
        {
          data: [percentage, 100 - percentage],
          backgroundColor: [color, '#E9EDF2'],
          borderWidth: 0
        }
      ]
    };

  }

  // YEARLY SUMMARY CALCULATION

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

      summary.collection.byModule.studioBilling +=
        item.collection.byModule.studioBilling;

      summary.collection.byModule.albumBilling +=
        item.collection.byModule.albumBilling;

      summary.collection.byModule.eventBooking +=
        item.collection.byModule.eventBooking;

      summary.expenses.total += item.expenses.total;
      summary.expenses.cash += item.expenses.cash;
      summary.expenses.upi += item.expenses.upi;

      summary.refunds.total += item.refunds.total;
      summary.refunds.cash += item.refunds.cash;
      summary.refunds.upi += item.refunds.upi;

      summary.refunds.byModule.studioBilling +=
        item.refunds.byModule.studioBilling;

      summary.refunds.byModule.albumBilling +=
        item.refunds.byModule.albumBilling;

      summary.refunds.byModule.eventBooking +=
        item.refunds.byModule.eventBooking;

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

  // MONTH OPTIONS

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

  // PERIOD CHANGE

  changePeriod(period: 'TODAY' | 'MONTH' | 'YEAR'): void {

    if (this.selectedPeriod === period) {
      return;
    }

    this.selectedPeriod = period;
    this.isMonthDropdownOpen = false;

    this.loadDashboardSummary();

    this.cdr.detectChanges();

  }

  // MONTH CHANGE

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

}
