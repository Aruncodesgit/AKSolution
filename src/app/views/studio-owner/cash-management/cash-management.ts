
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
    fromAccount: '' as CashAccountType | '',
    toAccount: '' as CashAccountType | '',
    accountType: '' as CashAccountType | '',
    adjustmentType: '' as 'INCREASE' | 'DECREASE' | '',
    bankName: '',
    accountNumber: '',
    description: ''
  };

  // Opening balance form
  openingForm = {
    accountType: '' as CashAccountType | '',
    amount: 0,
    transactionDate: this.getTodayDate(),
    bankName: '',
    accountNumber: '',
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

    this.transactionForm.fromAccount = '';
    this.transactionForm.toAccount = '';
    this.transactionForm.accountType = '';
    this.transactionForm.adjustmentType = '';
    this.transactionForm.bankName = '';
    this.transactionForm.accountNumber = '';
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

    if (type === 'CASH_TO_BANK') {
      request.fromAccount = 'CASH';
      request.toAccount = 'BANK';
    }

    if (type === 'BANK_TO_CASH') {
      request.fromAccount = 'BANK';
      request.toAccount = 'CASH';
    }

    if (type === 'OWNER_WITHDRAWAL') {
      request.accountType = 'CASH';
    }

    if (type === 'CASH_ADJUSTMENT') {
      request.accountType = 'CASH';
      request.adjustmentType =
        this.transactionForm.adjustmentType as 'INCREASE' | 'DECREASE';
    }

    if (type === 'BANK_ADJUSTMENT') {
      request.accountType = 'BANK';
      request.adjustmentType =
        this.transactionForm.adjustmentType as 'INCREASE' | 'DECREASE';
    }

    if (this.transactionForm.bankName.trim()) {
      request.bankName = this.transactionForm.bankName.trim();
    }

    if (this.transactionForm.accountNumber.trim()) {
      request.accountNumber = this.transactionForm.accountNumber.trim();
    }

    if (
      (type === 'CASH_ADJUSTMENT' || type === 'BANK_ADJUSTMENT') &&
      !request.adjustmentType
    ) {
      alert('Please select adjustment type.');
      return;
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
      bankName: this.openingForm.bankName.trim() || undefined,
      accountNumber: this.openingForm.accountNumber.trim() || undefined,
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
      fromAccount: '',
      toAccount: '',
      accountType: '',
      adjustmentType: '',
      bankName: '',
      accountNumber: '',
      description: ''
    };
  }

  // Reset opening balance form
  resetOpeningForm(): void {

    this.openingForm = {
      accountType: '',
      amount: 0,
      transactionDate: this.getTodayDate(),
      bankName: '',
      accountNumber: '',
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
      OPENING_BALANCE: 'Opening Balance',
      CASH_TO_BANK: 'Cash to Bank',
      BANK_TO_CASH: 'Bank to Cash',
      OWNER_WITHDRAWAL: 'Owner Withdrawal',
      CASH_ADJUSTMENT: 'Cash Adjustment',
      BANK_ADJUSTMENT: 'Bank Adjustment'
    };

    return labels[type] || type;
  }

  // Transaction icon
  getTransactionIcon(type: CashTransactionType): string {

    const icons: Record<CashTransactionType, string> = {
      OPENING_BALANCE: 'bi-wallet',
      CASH_TO_BANK: 'bi-arrow-up-right',
      BANK_TO_CASH: 'bi-arrow-down-left',
      OWNER_WITHDRAWAL: 'bi-person-dash',
      CASH_ADJUSTMENT: 'bi-cash-coin',
      BANK_ADJUSTMENT: 'bi-bank'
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
