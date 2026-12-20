import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

import { ExpenseService } from '../../../core/services/expense.service';

import {
  CreateExpenseRequest,
  ExpenseFilters
} from '../../../models/request';
import { Expense, ExpenseSummary } from '../../../models/response/expense.response.model';
 

@Component({
  selector: 'app-expense-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './expense-list.html',
  styleUrl: './expense-list.scss'
})
export class ExpenseList implements OnInit {

  private expenseService = inject(ExpenseService);
  private cdr = inject(ChangeDetectorRef);
  expenses: Expense[] = [];

  summary: ExpenseSummary = {
    totalExpenses: 0,
    cashExpenses: 0,
    upiExpenses: 0,
    todayExpenses: 0
  };

  loading = false;
  summaryLoading = false;
  saving = false;

  errorMessage = '';
  successMessage = '';

  // Pagination
  currentPage = 1;
  limit = 10;
  totalRecords = 0;
  totalPages = 0;

  // Filters
  search = '';
  category = '';
  paymentMethod: '' | 'CASH' | 'UPI' = '';
  startDate = '';
  endDate = '';

  // Add expense modal
  showExpenseModal = false;

  expenseForm: CreateExpenseRequest = this.getEmptyForm();

  ngOnInit(): void {
    this.loadExpenseSummary();
    this.loadExpenses();
  }

  getEmptyForm(): CreateExpenseRequest {
    return {
      category: '',
      amount: 0,
      paymentMethod: 'CASH',
      expenseDate: new Date().toISOString().split('T')[0],
      description: ''
    };
  }

  // =====================================
  // LOAD SUMMARY
  // =====================================

  loadExpenseSummary(): void {

    this.summaryLoading = true;

    this.expenseService.getExpenseSummary()
      .pipe(finalize(() => this.summaryLoading = false))
      .subscribe({
        next: (res) => {
          if (res.success && res.data) {
            this.summary = res.data;
            this.cdr.detectChanges()
          }
        },
        error: (error) => {
          console.error('Expense summary error:', error);
        }
      });
  }

  trackByExpenseId(index: number, expense: Expense): string {
  return expense._id;
}

  // =====================================
  // LOAD EXPENSES
  // =====================================

  loadExpenses(): void {

    this.loading = true;
    this.errorMessage = '';

    const filters: any = {
      page: this.currentPage,
      limit: this.limit,
      search: this.search.trim(),
      category: this.category.trim(),
      paymentMethod: this.paymentMethod,
      startDate: this.startDate,
      endDate: this.endDate
    };

    this.expenseService.getExpenses(filters)
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: (res) => {

          if (res.success) {
            this.expenses = res.data || [];
            
            this.totalRecords = res.pagination?.total || 0;
            this.totalPages = res.pagination?.totalPages || 0;
             this.cdr.markForCheck()
          }
        },
        error: (error) => {
          console.error('Expense list error:', error);
          this.errorMessage =
            error?.error?.message || 'Unable to load expenses.';
        }
      });
  }

  // =====================================
  // FILTERS
  // =====================================

  applyFilters(): void {
    this.currentPage = 1;
    this.loadExpenses();
  }

  clearFilters(): void {
    this.search = '';
    this.category = '';
    this.paymentMethod = '';
    this.startDate = '';
    this.endDate = '';

    this.currentPage = 1;
    this.loadExpenses();
  }

  // =====================================
  // PAGINATION
  // =====================================

  get pages(): number[] {

    const pages: number[] = [];

    if (this.totalPages <= 5) {
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
      return pages;
    }

    let start = Math.max(1, this.currentPage - 2);
    let end = Math.min(this.totalPages, this.currentPage + 2);

    if (this.currentPage <= 3) {
      start = 1;
      end = 5;
    } else if (this.currentPage >= this.totalPages - 2) {
      start = this.totalPages - 4;
      end = this.totalPages;
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  }

  goToPage(page: number): void {

    if (
      page < 1 ||
      page > this.totalPages ||
      page === this.currentPage
    ) {
      return;
    }

    this.currentPage = page;
    this.loadExpenses();
  }

  // =====================================
  // ADD EXPENSE
  // =====================================

  openExpenseModal(): void {
    this.expenseForm = this.getEmptyForm();
    this.errorMessage = '';
    this.successMessage = '';
    this.showExpenseModal = true;
  }

  closeExpenseModal(): void {
    if (!this.saving) {
      this.showExpenseModal = false;
    }
  }

  saveExpense(): void {

    if (
      !this.expenseForm.category.trim() ||
      this.expenseForm.amount <= 0 ||
      !this.expenseForm.expenseDate
    ) {
      return;
    }

    this.saving = true;
    this.errorMessage = '';

    const payload: CreateExpenseRequest = {
      category: this.expenseForm.category.trim(),
      amount: Number(this.expenseForm.amount),
      paymentMethod: this.expenseForm.paymentMethod,
      expenseDate: this.expenseForm.expenseDate,
      description: this.expenseForm.description?.trim() || ''
    };

    this.expenseService.createExpense(payload)
      .pipe(finalize(() => this.saving = false))
      .subscribe({
        next: (res) => {

          if (res.success) {
            this.showExpenseModal = false;
            this.successMessage = 'Expense added successfully.';

            this.currentPage = 1;

            this.loadExpenses();
            this.loadExpenseSummary();

            setTimeout(() => {
              this.successMessage = '';
            }, 3000);
          }
        },
        error: (error) => {
          console.error('Create expense error:', error);
          this.errorMessage =
            error?.error?.message || 'Unable to add expense.';
        }
      });
  }

  // =====================================
  // HELPERS
  // =====================================

  formatAmount(amount: number): string {
    return Number(amount || 0).toLocaleString('en-IN', {
      maximumFractionDigits: 2
    });
  }

  get showingFrom(): number {
    return this.totalRecords === 0
      ? 0
      : (this.currentPage - 1) * this.limit + 1;
  }

  get showingTo(): number {
    return Math.min(this.currentPage * this.limit, this.totalRecords);
  }


  get hasPreviousPage(): boolean {
  return this.currentPage > 1;
}

// Next page
get hasNextPage(): boolean {
  return this.currentPage < this.totalPages;
}

// Page numbers
get pageNumbers(): number[] {

  const pages: number[] = [];

  let start = Math.max(1, this.currentPage - 2);
  let end = Math.min(this.totalPages, this.currentPage + 2);

  if (this.currentPage <= 3) {
    end = Math.min(5, this.totalPages);
  }

  if (this.currentPage >= this.totalPages - 2) {
    start = Math.max(1, this.totalPages - 4);
  }

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  return pages;
}

// Show leading dots
get showLeadingDots(): boolean {
  return this.pageNumbers.length > 0 && this.pageNumbers[0] > 2;
}

// Show trailing dots
get showTrailingDots(): boolean {
  return this.pageNumbers.length > 0 &&
    this.pageNumbers[this.pageNumbers.length - 1] < this.totalPages - 1;
}

// Change page
changePage(page: number): void {

  if (
    page < 1 ||
    page > this.totalPages ||
    page === this.currentPage ||
    this.loading
  ) {
    return;
  }

  this.currentPage = page;
  this.loadExpenses();
}
 
}