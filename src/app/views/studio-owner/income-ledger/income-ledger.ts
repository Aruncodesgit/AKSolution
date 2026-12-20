
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

import { IncomeLedgerService } from '../../../core/services/income-ledger.service';

import {
  IncomeLedgerFilterRequest,
  IncomeSourceModule
} from '../../../models/request';

import {
  IncomeLedgerTransaction,
  IncomeSummary
} from '../../../models/response/income-ledger-response.model';

interface IncomeTab {
  label: string;
  source: IncomeSourceModule | '';
  count: number;
}

@Component({
  selector: 'app-income-ledger',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './income-ledger.html',
  styleUrl: './income-ledger.scss'
})
export class IncomeLedger implements OnInit {

  private incomeLedgerService = inject(IncomeLedgerService);
  private cdr = inject(ChangeDetectorRef);

  loading = false;
  summaryLoading = false;

  transactions: IncomeLedgerTransaction[] = [];
  summary: IncomeSummary | null = null;

  currentPage = 1;
  limit = 10;
  totalPages = 1;
  totalRecords = 0;

  startDate = '';
  endDate = '';

  selectedSource: IncomeSourceModule | '' = '';

  tabs: IncomeTab[] = [
    {
      label: 'All Transactions',
      source: '',
      count: 0
    },
    {
      label: 'Studio Billing',
      source: 'STUDIO_BILLING',
      count: 0
    },
    {
      label: 'Event Booking',
      source: 'EVENT_BOOKING',
      count: 0
    },
    {
      label: 'Album Billing',
      source: 'ALBUM_BILLING',
      count: 0
    }
  ];

  ngOnInit(): void {
    this.loadIncomeSummary();
    this.loadIncomeLedger();
    this.loadTabCounts();
  }

  formatCurrency(amount: number | null | undefined): string {
    return '₹' + Number(amount || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  formatDate(date: string): string {
    if (!date) return '-';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  formatTime(date: string): string {
    if (!date) return '';

    return new Date(date).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  }

  loadIncomeSummary(): void {
    this.summaryLoading = true;

    this.incomeLedgerService
      .getIncomeSummary()
      .pipe(
        finalize(() => {
          this.summaryLoading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.summary = response.data;
          }
        },
        error: (error) => {
          console.error('Income summary loading failed:', error);
        }
      });
  }

  loadIncomeLedger(): void {
    const filters: IncomeLedgerFilterRequest = {
      page: this.currentPage,
      limit: this.limit,
      sourceModule: this.selectedSource,
      startDate: this.startDate,
      endDate: this.endDate
    };

    this.loading = true;

    this.incomeLedgerService
      .getIncomeLedger(filters)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.transactions = response.data || [];
            this.totalRecords = response.pagination?.total || 0;
            this.totalPages = Math.max(
              1,
              response.pagination?.totalPages || 1
            );
          }
        },
        error: (error) => {
          this.transactions = [];
          this.totalRecords = 0;
          this.totalPages = 1;
          console.error('Income ledger loading failed:', error);
        }
      });
  }

  loadTabCounts(): void {
    this.tabs.forEach((tab) => {
      const filters: IncomeLedgerFilterRequest = {
        page: 1,
        limit: 1,
        sourceModule: tab.source,
        startDate: this.startDate,
        endDate: this.endDate
      };

      this.incomeLedgerService.getIncomeLedger(filters).subscribe({
        next: (response) => {
          if (response.success) {
            tab.count = response.pagination?.total || 0;
            this.cdr.detectChanges();
          }
        },
        error: (error) => {
          console.error(`Unable to load ${tab.label} count:`, error);
        }
      });
    });
  }

  selectTab(tab: IncomeTab): void {
    this.selectedSource = tab.source;
    this.currentPage = 1;
    this.loadIncomeLedger();
  }

  isTabActive(tab: IncomeTab): boolean {
    return this.selectedSource === tab.source;
  }

  applyDateFilter(): void {
    if (this.startDate && this.endDate && this.startDate > this.endDate) {
      alert('Start date cannot be after end date.');
      return;
    }

    this.currentPage = 1;
    this.loadIncomeLedger();
    this.loadTabCounts();
  }

  clearDateFilter(): void {
    this.startDate = '';
    this.endDate = '';
    this.currentPage = 1;

    this.loadIncomeLedger();
    this.loadTabCounts();
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages) {
      return;
    }

    this.currentPage = page;
    this.loadIncomeLedger();
  }

  getPaginationPages(): (number | string)[] {
    const pages: (number | string)[] = [];

    if (this.totalPages <= 5) {
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
      return pages;
    }

    pages.push(1);

    if (this.currentPage > 3) {
      pages.push('...');
    }

    const start = Math.max(2, this.currentPage - 1);
    const end = Math.min(this.totalPages - 1, this.currentPage + 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (this.currentPage < this.totalPages - 2) {
      pages.push('...');
    }

    pages.push(this.totalPages);

    return pages;
  }

  getSourceLabel(source: IncomeSourceModule): string {
    const labels: Record<IncomeSourceModule, string> = {
      STUDIO_BILLING: 'Studio Billing',
      ALBUM_BILLING: 'Album Billing',
      EVENT_BOOKING: 'Event Booking'
    };

    return labels[source] || source;
  }

  getSourceClass(source: IncomeSourceModule): string {
    const classes: Record<IncomeSourceModule, string> = {
      STUDIO_BILLING: 'studio-source',
      ALBUM_BILLING: 'album-source',
      EVENT_BOOKING: 'event-source'
    };

    return classes[source] || '';
  }

  trackByTransaction(
    index: number,
    item: IncomeLedgerTransaction
  ): string {
    return item._id;
  }

  get firstRecordNumber(): number {
    return this.totalRecords === 0
      ? 0
      : (this.currentPage - 1) * this.limit + 1;
  }

  get lastRecordNumber(): number {
    return Math.min(
      this.currentPage * this.limit,
      this.totalRecords
    );
  }
}
