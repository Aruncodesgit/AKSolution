
import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BillingService } from '../../../core/services/billing.service';
import { BillResponse } from '../../../models/response/billing-response.model';
import { finalize, timeout } from 'rxjs';
import { SubscriptionStatus } from '../../shared/subscription-status/subscription-status';

@Component({
  imports: [CommonModule, FormsModule, RouterLink, SubscriptionStatus],
  selector: 'app-all-bills',
  styleUrl: './all-bills.scss',
  templateUrl: './all-bills.html',
})
export class AllBills implements OnInit {

  private billingService = inject(BillingService);
  private cdr = inject(ChangeDetectorRef);

  bills: BillResponse[] = [];

  searchText: string = '';
  selectedStatus = '';
  currentPage: number = 1;
  pageSize: number = 10;
  totalPages: number = 0;
  totalBills: number = 0;

  hasNextPage: boolean = false;
  hasPreviousPage: boolean = false;

  isLoading: boolean = false;
  errorMessage: string = '';
  allBills: number = 0;
  paid: number = 0;
  partial: number = 0;
  unpaid: number = 0;

  // Add Payment Modal
showPaymentModal = false;
selectedBill: BillResponse | null = null;

paymentAmount: number | null = null;
paymentMethod: 'CASH' | 'UPI' = 'CASH'; 

isPaymentSubmitting = false;
paymentError = '';
paymentSuccess = '';

expandedBillId: string | null = null;

isExpandedLoading = false;
expandedBillDetails: BillResponse | null = null;  
expandedError = '';

showCancelDialog = false; 
isCancelling = false;
  ngOnInit(): void {
    this.loadBills();
  }

  searchBills(): void {
    this.currentPage = 1;
    this.loadBills();
    this.cdr.detectChanges()
  }

  filterByStatus(status: string) {
  if (this.isLoading) return;

  this.selectedStatus = status;
  this.currentPage = 1;
  this.loadBills();
   this.cdr.detectChanges()
}

 changePage(page: number): void {

    if (page < 1 || page > this.totalPages || this.isLoading) {
      return;
    }

    this.currentPage = page;
    this.loadBills();
  }

  loadBills() {
  this.isLoading = true;
  this.errorMessage = '';

  this.billingService
    .getBills(
      this.currentPage,
      this.pageSize,
      this.searchText,
        this.selectedStatus
    )
    .pipe(
      timeout(15000),
      finalize(() => {
        this.isLoading = false;
        this.cdr.detectChanges();
      })
    )
    .subscribe({
      next: response => {
        if (response.success) {
          this.bills = response.data;

          this.currentPage = response.pagination.currentPage;
          this.pageSize = response.pagination.limit;
          this.totalBills = response.pagination.totalBills;
          this.totalPages = response.pagination.totalPages;

          this.hasNextPage = response.pagination.hasNextPage;
          this.hasPreviousPage = response.pagination.hasPreviousPage;
            this.allBills = response.statusCounts.all;
          this.paid = response.statusCounts.paid;
          this.partial = response.statusCounts.partial;
          this.unpaid = response.statusCounts.unpaid;
        }
      },
      error: error => {
        console.error('Get bills failed:', error);

        this.errorMessage =
          error.name === 'TimeoutError'
            ? 'Request timed out. Please try again.'
            : error.error?.message || 'Unable to load bills.';
      }
    });
} 

  get startRecord(): number {
  if (this.totalBills === 0) return 0;
  return (this.currentPage - 1) * this.pageSize + 1;
}

get endRecord(): number {
  return Math.min(this.currentPage * this.pageSize, this.totalBills);
}

get pageNumbers(): number[] {
  if (this.totalPages <= 3) {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  let start = Math.max(1, this.currentPage - 1);
  let end = Math.min(this.totalPages, start + 2);

  if (end === this.totalPages) {
    start = Math.max(1, end - 2);
  }

  return Array.from(
    { length: end - start + 1 },
    (_, i) => start + i
  );
}

get showLeadingDots(): boolean {
  return this.pageNumbers[0] > 1;
}

get showTrailingDots(): boolean {
  return this.pageNumbers[this.pageNumbers.length - 1] < this.totalPages;
}



// balance payment code
openPaymentModal(bill: BillResponse): void {
  if (bill.balanceDue <= 0) return;

  this.selectedBill = bill;
  this.paymentAmount = bill.balanceDue;
  this.paymentMethod = 'CASH'; 
  this.paymentError = '';
  this.paymentSuccess = '';
  this.showPaymentModal = true;
}

closePaymentModal(): void {
  if (this.isPaymentSubmitting) return;

  this.showPaymentModal = false;
  this.selectedBill = null;
  this.paymentAmount = null;
}

get remainingBalance(): number {
  if (!this.selectedBill) return 0;

  return Math.max(
    0,
    this.selectedBill.balanceDue - (this.paymentAmount || 0)
  );
}

submitPayment(): void {
  if (!this.selectedBill || this.isPaymentSubmitting) return;

  const amount = Number(this.paymentAmount);

  if (!Number.isFinite(amount) || amount <= 0) {
    this.paymentError = 'Enter a valid payment amount.';
    return;
  }

  if (amount > this.selectedBill.balanceDue) {
    this.paymentError = 'Payment cannot exceed outstanding balance.';
    return;
  }

  this.isPaymentSubmitting = true;
  this.paymentError = '';

  this.billingService.addPayment(this.selectedBill._id, {
    paymentMethod: this.paymentMethod,
    amount
  }).subscribe({
    next: response => {
      if (response.success) {
        this.showPaymentModal = false;
        this.selectedBill = null;
        this.paymentAmount = null;

        this.loadBills();
      } else {
        this.paymentError = response.message || 'Unable to add payment.';
      }

      this.isPaymentSubmitting = false;
      this.cdr.detectChanges();
    },
    error: error => {
      console.error('Add payment failed:', error);

      this.paymentError =
        error.error?.message || 'Unable to add payment. Please try again.';

      this.isPaymentSubmitting = false;
      this.cdr.detectChanges();
    }
  });
}

//get  by id
toggleBillDetails(bill: BillResponse): void {

  // Close currently expanded row
  if (this.expandedBillId === bill._id) {
    this.expandedBillId = null;
    this.expandedBillDetails = null;
    this.expandedError = '';
    return;
  }

  this.expandedBillId = bill._id;
  this.expandedBillDetails = null;
  this.expandedError = '';
  this.isExpandedLoading = true;

  this.billingService.getBillById(bill._id).subscribe({

    next: response => {

      // Make sure response belongs to currently expanded bill
      if (this.expandedBillId === bill._id && response.success) {
        this.expandedBillDetails = response.data;
          this.cdr.detectChanges();
      }

      this.isExpandedLoading = false;
      this.cdr.detectChanges();
    },

    error: error => {
      console.error('Get bill details failed:', error);

      if (this.expandedBillId === bill._id) {
        this.expandedError = 'Unable to load bill details.';
      }

      this.isExpandedLoading = false;
      this.cdr.detectChanges();
    }

  });
}

openCancelDialog(bill: any): void {
  this.selectedBill = bill;
  this.showCancelDialog = true;
}

closeCancelDialog(): void {
  if (this.isCancelling) return;

  this.showCancelDialog = false;
  this.selectedBill = null;
}

confirmCancelBill(): void {
  if (!this.selectedBill || this.isCancelling) return;

  this.isCancelling = true;

  this.billingService.cancelBill(this.selectedBill._id).subscribe({
    next: (response) => {
      // Refresh your existing billing list here.
      this.showCancelDialog = false;
      this.selectedBill = null;
      this.isCancelling = false;
      this.loadBills()
      this.cdr.detectChanges()

      // Use your existing success notification.
    },
    error: (error) => {
      this.isCancelling = false;

      // Use your existing error notification.
    }
  });
}

}
