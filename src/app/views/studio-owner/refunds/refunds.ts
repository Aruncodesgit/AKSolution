
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  RefundRecord,
  RefundHistoryResponse,
  RefundDetailsResponse
} from '../../../models/response/refund-response.model';

import { RefundService } from '../../../core/services/refunds.service';

import {
  CreateRefundRequest,
  RefundType
} from '../../../models/request';

import { SubscriptionStatus } from '../../shared/subscription-status/subscription-status';

interface CancelledRecord {
  _id: string;
  referenceNumber: string;
  customerName: string;
  customerPhone: string;
  amountPaid: number;
  paymentCount: number;
  cancelledAt: string;
}

interface RefundPayment {
  paymentId: string;
  amount: number;
  paymentMethod: 'CASH' | 'UPI';
  paymentDate: string;
  alreadyRefunded: number;
  remainingRefundable: number;
  refundCount: number;
}

interface PaymentDetails {
  referenceId: string;
  sourceModule: string;
  referenceNumber: string;
  customerName: string;
  customerPhone: string;
  totalBillAmount: number;
  totalPaid: number;
  totalRefunded: number;
  totalRefundable: number;
  payments: RefundPayment[];
}

@Component({
  selector: 'app-refunds',
  standalone: true,
  imports: [CommonModule, FormsModule, SubscriptionStatus],
  templateUrl: './refunds.html',
  styleUrl: './refunds.scss'
})
export class Refunds implements OnInit {

  private refundService = inject(RefundService);
  private cdr = inject(ChangeDetectorRef);

  refunds: RefundRecord[] = [];

  currentPage = 1;
  limit = 10;
  totalPages = 0;
  totalRecords = 0;
  hasNextPage = false;
  hasPreviousPage = false;

  isLoading = false;
  isSaving = false;
  isDetailsLoading = false;
  isCancelledRecordsLoading = false;
  isPaymentDetailsLoading = false;

  errorMessage = '';
  successMessage = '';

  expandedRefundId: string | null = null;
  selectedRefund: RefundDetailsResponse['data']['refund'] | null = null;

  showRefundModal = false;

  selectedType: RefundType = 'STUDIO';

  // One payout method for the complete refund.
  paymentMethod: 'CASH' | 'UPI' = 'CASH';

  moduleOptions: {
    type: RefundType;
    title: string;
    description: string;
    icon: string;
  }[] = [
    {
      type: 'STUDIO',
      title: 'Studio',
      description: 'Studio bills',
      icon: 'bi-receipt'
    },
    {
      type: 'ALBUM',
      title: 'Album',
      description: 'Album orders',
      icon: 'bi-images'
    },
    {
      type: 'EVENT',
      title: 'Event',
      description: 'Event bookings',
      icon: 'bi-calendar-event'
    }
  ];

  cancelledRecords: CancelledRecord[] = [];
  paymentDetails: PaymentDetails | null = null;

  refundForm: CreateRefundRequest = {
    type: 'STUDIO',
    referenceId: '',
    payments: [],
    notes: ''
  };

  ngOnInit(): void {
    this.loadRefundHistory();
  }

  // REFUND HISTORY

  loadRefundHistory(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.expandedRefundId = null;
    this.selectedRefund = null;

    this.refundService.getRefundHistory(
      this.currentPage,
      this.limit
    ).subscribe({
      next: (res: RefundHistoryResponse) => {
        if (res.success) {
          this.refunds = res.data.refunds;

          this.currentPage = res.data.pagination.currentPage;
          this.totalPages = res.data.pagination.totalPages;
          this.totalRecords = res.data.pagination.totalRecords;

          this.hasNextPage = res.data.pagination.hasNextPage;
          this.hasPreviousPage = res.data.pagination.hasPreviousPage;
        }

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Refund history error:', err);

        this.errorMessage =
          err?.error?.message || 'Unable to load refund history.';

        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  previousPage(): void {
    if (!this.hasPreviousPage || this.isLoading) return;

    this.currentPage--;
    this.loadRefundHistory();
  }

  nextPage(): void {
    if (!this.hasNextPage || this.isLoading) return;

    this.currentPage++;
    this.loadRefundHistory();
  }

  // OPEN / CLOSE MODAL

  openRefundModal(): void {
    this.resetRefundForm();

    this.errorMessage = '';
    this.successMessage = '';

    this.showRefundModal = true;

    this.loadCancelledRecords();
  }

  closeRefundModal(): void {
    if (this.isSaving) return;

    this.showRefundModal = false;
    this.errorMessage = '';

    this.resetRefundForm();
  }

  resetRefundForm(): void {
    this.selectedType = 'STUDIO';
    this.paymentMethod = 'CASH';

    this.refundForm = {
      type: 'STUDIO',
      referenceId: '',
      payments: [],
      notes: ''
    };

    this.cancelledRecords = [];
    this.paymentDetails = null;

    this.isCancelledRecordsLoading = false;
    this.isPaymentDetailsLoading = false;
  }

  // MODULE SELECTION

  selectModule(type: RefundType): void {
    if (this.isSaving) return;

    this.selectedType = type;
    this.paymentMethod = 'CASH';

    this.refundForm = {
      type,
      referenceId: '',
      payments: [],
      notes: ''
    };

    this.paymentDetails = null;
    this.cancelledRecords = [];
    this.errorMessage = '';

    this.loadCancelledRecords();
  }

  // CANCELLED RECORDS

  loadCancelledRecords(): void {
    this.isCancelledRecordsLoading = true;
    this.cancelledRecords = [];

    this.refundService.getCancelledRecords(
      this.selectedType
    ).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.cancelledRecords = res.data || [];
        }

        this.isCancelledRecordsLoading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Cancelled records error:', err);

        this.errorMessage =
          err?.error?.message || 'Unable to load cancelled records.';

        this.isCancelledRecordsLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // SELECT CANCELLED RECORD

  onRecordChange(referenceId: string): void {
    this.refundForm.referenceId = referenceId;
    this.refundForm.payments = [];

    this.paymentDetails = null;
    this.errorMessage = '';

    if (!referenceId) return;

    this.loadPaymentDetails(referenceId);
  }

  // ORIGINAL PAYMENT DETAILS

  loadPaymentDetails(referenceId: string): void {
    this.isPaymentDetailsLoading = true;

    this.refundService.getPaymentDetails(
      referenceId,
      this.selectedType
    ).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.paymentDetails = res.data;
        }

        this.isPaymentDetailsLoading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Payment details error:', err);

        this.errorMessage =
          err?.error?.message || 'Unable to load original payments.';

        this.isPaymentDetailsLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // PAYMENT SELECTION

  isPaymentSelected(paymentId: string): boolean {
    return this.refundForm.payments.some(
      payment => payment.paymentId === paymentId
    );
  }

  togglePayment(payment: RefundPayment, checked: boolean): void {
    if (checked) {
      if (payment.remainingRefundable <= 0) return;

      if (this.isPaymentSelected(payment.paymentId)) return;

      this.refundForm.payments.push({
        paymentId: payment.paymentId,
        refundAmount: payment.remainingRefundable,
        paymentMethod: this.paymentMethod
      });
    } else {
      this.refundForm.payments =
        this.refundForm.payments.filter(
          item => item.paymentId !== payment.paymentId
        );
    }
  }

  // Update payout method for all selected payments.
  updateRefundMethod(method: 'CASH' | 'UPI'): void {
    this.paymentMethod = method;

    this.refundForm.payments.forEach(item => {
      item.paymentMethod = method;
    });
  }

  getRefundAmount(paymentId: string): number {
    const selected = this.refundForm.payments.find(
      payment => payment.paymentId === paymentId
    );

    return selected?.refundAmount || 0;
  }

  updateRefundAmount(paymentId: string, amount: number): void {
    const selected = this.refundForm.payments.find(
      payment => payment.paymentId === paymentId
    );

    if (!selected) return;

    selected.refundAmount = Number(amount);
  }

  // TOTAL SELECTED REFUND

  get totalSelectedRefund(): number {
    return this.refundForm.payments.reduce(
      (sum, payment) => sum + (Number(payment.refundAmount) || 0),
      0
    );
  }

  // VALIDATE REFUND

  isRefundValid(): boolean {
    if (
      !this.refundForm.referenceId ||
      this.refundForm.payments.length === 0
    ) {
      return false;
    }

    for (const selected of this.refundForm.payments) {
      const originalPayment = this.paymentDetails?.payments.find(
        payment => payment.paymentId === selected.paymentId
      );

      if (
        !originalPayment ||
        !Number.isFinite(selected.refundAmount) ||
        selected.refundAmount <= 0 ||
        selected.refundAmount > originalPayment.remainingRefundable ||
        !['CASH', 'UPI'].includes(selected.paymentMethod)
      ) {
        return false;
      }
    }

    return true;
  }

  // CREATE REFUND

  submitRefund(): void {
    this.errorMessage = '';

    if (!this.refundForm.referenceId) {
      this.errorMessage = 'Please select a cancelled record.';
      return;
    }

    if (this.refundForm.payments.length === 0) {
      this.errorMessage = 'Please select at least one payment to refund.';
      return;
    }

    if (!this.isRefundValid()) {
      this.errorMessage = 'Please enter valid refund amounts.';
      return;
    }

    // Ensure the selected payout method is sent for every payment.
    const request: CreateRefundRequest = {
      type: this.refundForm.type,
      referenceId: this.refundForm.referenceId,
      notes: this.refundForm.notes || '',
      payments: this.refundForm.payments.map(payment => ({
        paymentId: payment.paymentId,
        refundAmount: Number(payment.refundAmount),
        paymentMethod: this.paymentMethod
      }))
    };

    this.isSaving = true;

    this.refundService.createRefund(request).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.showRefundModal = false;
          this.successMessage = 'Refund recorded successfully.';

          this.currentPage = 1;

          this.resetRefundForm();
          this.loadRefundHistory();
        }

        this.isSaving = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Create refund error:', err);

        this.errorMessage =
          err?.error?.message || 'Unable to process refund.';

        this.isSaving = false;
        this.cdr.detectChanges();
      }
    });
  }

  // REFUND DETAILS

  toggleRefundDetails(refundId: string): void {
    if (this.expandedRefundId === refundId) {
      this.expandedRefundId = null;
      this.selectedRefund = null;
      return;
    }

    this.expandedRefundId = refundId;
    this.selectedRefund = null;
    this.isDetailsLoading = true;

    this.refundService.getRefundById(refundId).subscribe({
      next: (res: RefundDetailsResponse) => {
        if (
          res.success &&
          this.expandedRefundId === refundId
        ) {
          this.selectedRefund = res.data.refund;
        }

        this.isDetailsLoading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Refund details error:', err);

        this.isDetailsLoading = false;

        this.errorMessage =
          err?.error?.message || 'Unable to load refund details.';

        this.cdr.detectChanges();
      }
    });
  }

  // SERIAL NUMBER

  getSerialNumber(index: number): number {
    return (this.currentPage - 1) * this.limit + index + 1;
  }
}
