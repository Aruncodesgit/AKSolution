
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
 

import {
  OpeningBalanceRequest,
  CashTransactionRequest,
  CashAccountType,
  CashTransactionType
} from '../../../models/request';

import {
  CashManagementTransaction,
  CashSummary
} from '../../../models/response/cash-management-response.model'; 
import { CashManagementService } from '../../../core/services/cashManagement.service';

@Component({
  selector: 'app-cash-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cash-management.html',
  styleUrl: './cash-management.scss'
})
export class CashManagement implements OnInit {

  private cashService = inject(CashManagementService);
  private cdr = inject(ChangeDetectorRef);

  cashSummary: CashSummary | null = null;

  transactions: CashManagementTransaction[] = [];

  loading = false;
  saving = false;
  savingOpening = false;

  // Transaction form
  transactionForm = {
    transactionType: '' as CashTransactionType | '',
    amount: 0,
    transactionDate: this.getTodayDate(), 
    accountType: '' as CashAccountType | '',
    adjustmentType: '' as 'INCREASE' | 'DECREASE' | '', 
    description: ''
  };

  // Opening balance form
  openingForm = {
    accountType: '' as CashAccountType | '',
    amount: 0,
    transactionDate: this.getTodayDate(), 
    description: ''
  };

  // Pagination
  currentPage = 1;
  limit = 10;
  totalPages = 1;
  totalTransactions = 0;

  constructor() {}

  ngOnInit(): void { 
    this.loadTransactions();
  }

  // Today's date in YYYY-MM-DD format
  private getTodayDate(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  // Currency formatting
  formatCurrency(amount: number | null | undefined): string {
    return '₹' + (amount ?? 0).toLocaleString('en-IN');
  }
 

  // Load transaction history
  loadTransactions(): void {

    this.cashService.getCashTransactions({
      page: this.currentPage,
      limit: this.limit
    }).subscribe({
      next: (response) => {

        if (response.success) {
          this.transactions = response.data ?? [];
          this.totalTransactions = response.pagination?.total ?? 0;
          this.totalPages = response.pagination?.totalPages ?? 1;
        }

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Cash transactions loading failed:', error);
      }
    });
  }

  // Transaction type selection
  onTransactionTypeChange(): void {
 
    this.transactionForm.accountType = '';
    this.transactionForm.adjustmentType = ''; 
  }

  // Save cash transaction
  saveTransaction(): void {

    if (
      !this.transactionForm.transactionType ||
      !this.transactionForm.amount ||
      this.transactionForm.amount <= 0 ||
      !this.transactionForm.transactionDate
    ) {
      alert('Please enter valid transaction details.');
      return;
    }

    const type = this.transactionForm.transactionType;

    const request: CashTransactionRequest = {
      transactionType: type,
      amount: Number(this.transactionForm.amount),
      transactionDate: this.transactionForm.transactionDate,
      description: this.transactionForm.description.trim() || undefined
    };

   
    if (type === 'OWNER_WITHDRAWAL') {
      request.accountType = 'CASH';
    }

    if (type === 'CASH_ADJUSTMENT') {
      request.accountType = 'CASH';
      request.adjustmentType =
        this.transactionForm.adjustmentType as 'INCREASE' | 'DECREASE';
    } 

    this.saving = true;

    this.cashService.createCashTransaction(request).subscribe({
      next: (response) => {

        if (response.success) {
          alert(response.message || 'Transaction saved successfully.');

          this.resetTransactionForm();
          this.refreshData();
        }

        this.saving = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Transaction creation failed:', error);

        alert(
          error?.error?.message ||
          'Unable to save transaction.'
        );

        this.saving = false;
        this.cdr.detectChanges();
      }
    });
  }

  // Save opening balance
  saveOpeningBalance(): void {

    if (
      !this.openingForm.accountType ||
      this.openingForm.amount < 0 ||
      !this.openingForm.transactionDate
    ) {
      alert('Please enter valid opening balance details.');
      return;
    }

    const request: OpeningBalanceRequest = {
      accountType: this.openingForm.accountType,
      amount: Number(this.openingForm.amount),
      transactionDate: this.openingForm.transactionDate, 
      description: this.openingForm.description.trim() || undefined
    };

    this.savingOpening = true;

    this.cashService.addOpeningBalance(request).subscribe({
      next: (response) => {

        if (response.success) {
          alert(response.message || 'Opening balance saved successfully.');

          this.resetOpeningForm();
          this.refreshData();
        }

        this.savingOpening = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Opening balance creation failed:', error);

        alert(
          error?.error?.message ||
          'Unable to save opening balance.'
        );

        this.savingOpening = false;
        this.cdr.detectChanges();
      }
    });
  }

  // Reset transaction form
  resetTransactionForm(): void {

    this.transactionForm = {
      transactionType: '',
      amount: 0,
      transactionDate: this.getTodayDate(), 
      accountType: '',
      adjustmentType: '', 
      description: ''
    };
  }

  // Reset opening balance form
  resetOpeningForm(): void {

    this.openingForm = {
      accountType: '',
      amount: 0,
      transactionDate: this.getTodayDate(), 
      description: ''
    };
  }

  // Refresh all data
  refreshData(): void { 
    this.loadTransactions();
  }

  // Transaction display label
  getTransactionLabel(type: CashTransactionType): string {

    const labels: Record<CashTransactionType, string> = { 
      OWNER_WITHDRAWAL: 'Owner Withdrawal',
      CASH_ADJUSTMENT: 'Cash Adjustment', 
    };

    return labels[type] || type;
  }

  // Transaction icon
  getTransactionIcon(type: CashTransactionType): string {

    const icons: Record<CashTransactionType, string> = { 
      OWNER_WITHDRAWAL: 'bi-person-dash',
      CASH_ADJUSTMENT: 'bi-cash-coin', 
    };

    return icons[type] || 'bi-arrow-left-right';
  }

  // Transaction date display
  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  // Pagination
  changePage(page: number): void {

    if (page < 1 || page > this.totalPages) return;

    this.currentPage = page;
    this.loadTransactions();
  }

}
