
import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { DailyCashClosingService } from '../../../core/services/daily-cash-closing.service';

import {
  CreateDailyCashClosingRequest
} from '../../../models/request';

import {
  DailyCashClosingModel,
  DailyCashClosingResponse,
  DailyCashClosingHistoryResponse
} from '../../../models/response/daily-cash-closing-response.model';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-daily-cash-closing',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './daily-cash-closing.html',
  styleUrl: './daily-cash-closing.scss'
})
export class DailyCashClosing implements OnInit {

  private dailyCashClosingService = inject(DailyCashClosingService);
  private cdr = inject(ChangeDetectorRef);
  loading = false;
  saving = false;
  historyLoading = false;

  selectedDate = this.getTodayDate();

  closing: any | null = null;

  history: any[] = [];

  currentPage = 1;
  limit = 10;
  totalPages = 1;
  totalRecords = 0;

  actualCash: number | null = null;
  notes = '';

  ngOnInit(): void {
    this.loadDailyClosing();
    this.loadClosingHistory();
  }

  getTodayDate(): string {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  formatCurrency(amount: number | null | undefined): string {
    return '₹' + Number(amount || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  loadDailyClosing(): void {
  if (!this.selectedDate) return;

  this.loading = true;
  this.closing = null;
  this.actualCash = null;
  this.notes = '';

  this.dailyCashClosingService
    .getDailyCashClosing(this.selectedDate)
    .pipe(
      finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      })
    )
    .subscribe({
      next: (response) => {
        console.log('Daily Closing Response:', response);

        if (response.success && response.data) {
          this.closing = response.data;
          this.actualCash = response.data.actualCash;
          this.notes = response.data.notes || '';
        }
      },
      error: (error) => {
        console.error('Daily Closing API Error:', error);
      }
    });
}

  onDateChange(): void {
    this.loadDailyClosing();
  }

  get expectedCash(): number {
    return Number(this.closing?.expectedCash || 0);
  }

  get calculatedDifference(): number {
    if (this.actualCash === null || this.actualCash === undefined) {
      return 0;
    }

    return Number(this.actualCash) - this.expectedCash;
  }

  get differenceLabel(): string {
    if (this.calculatedDifference > 0) {
      return 'Excess';
    }

    if (this.calculatedDifference < 0) {
      return 'Shortage';
    }

    return 'Matched';
  }

 get canCloseDay(): boolean {
  return (
    !this.closing &&
    this.actualCash !== null &&
    this.actualCash >= 0 &&
    !this.saving
  );
}

  saveDailyClosing(): void {

    if (!this.selectedDate || this.actualCash === null || this.actualCash < 0) {
      alert('Please enter a valid actual cash amount.');
      return;
    }

    if (this.closing) {
      alert('Daily closing already exists for this date.');
      return;
    }

    const request: CreateDailyCashClosingRequest = {
      closingDate: this.selectedDate,
      actualCash: Number(this.actualCash),
      notes: this.notes.trim()
    };

    this.saving = true;

    this.dailyCashClosingService
      .createDailyCashClosing(request)
      .subscribe({
        next: (response: DailyCashClosingResponse) => {

          if (response.success && response.data) {
            this.closing = response.data;
            this.actualCash = response.data.actualCash;

            alert('Daily cash closing completed successfully.');

            this.loadClosingHistory();
          }

          this.saving = false;
        },

        error: (error) => {
          console.error('Daily closing failed:', error);

          alert(
            error?.error?.message ||
            'Unable to complete daily cash closing.'
          );

          this.saving = false;
        }
      });
  }

  loadClosingHistory(): void {
  this.historyLoading = true;

  this.dailyCashClosingService
    .getDailyCashClosingHistory(this.currentPage, this.limit)
    .pipe(
      finalize(() => {
        this.historyLoading = false;
          this.cdr.detectChanges();
      })
    )
    .subscribe({
      next: (response) => {
        console.log('Daily Closing History Response:', response);

        if (response.success) {
          this.history = response.data || [];
          this.totalRecords = response.pagination?.total || 0;
          this.totalPages = response.pagination?.totalPages || 1;
        }
      },
      error: (error) => {
        console.error('Daily Closing History API Error:', error);
      }
    });
}

  changePage(page: number): void {

    if (page < 1 || page > this.totalPages) {
      return;
    }

    this.currentPage = page;
    this.loadClosingHistory();
  }

  viewClosing(item: any): void {

    this.selectedDate = item.closingDate.substring(0, 10);

    this.loadDailyClosing();

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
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

}
