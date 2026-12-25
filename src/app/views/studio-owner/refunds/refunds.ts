
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
 
import { 
  RefundRecord,
  RefundHistoryResponse,
  RefundDetailsResponse
} from '../../../models/response/refund-response.model';
import { RefundService } from '../../../core/services/refunds.service';
import { CreateRefundRequest } from '../../../models/request';
import { SubscriptionStatus } from '../../shared/subscription-status/subscription-status';

@Component({
  selector: 'app-refunds',
  standalone: true,
  imports: [CommonModule, FormsModule, SubscriptionStatus],
  templateUrl: './refunds.html',
  styleUrl: './refunds.scss'
})
export class Refunds implements OnInit {

   private refundService = inject(RefundService);
   private cdr = inject(ChangeDetectorRef)

  // Refund data
  refunds: RefundRecord[] = [];
 

  // Pagination
  currentPage = 1;
  limit = 10;
  totalPages = 0;
  totalRecords = 0;
  hasNextPage = false;
  hasPreviousPage = false;

  // Loading
  isLoading = false;
  isSaving = false;
  isDetailsLoading = false;

  errorMessage = '';
  successMessage = '';

  // Expand details
  expandedRefundId: string | null = null;
  selectedRefund: RefundDetailsResponse['data']['refund'] | null = null;

  // New refund modal
  showRefundModal = false;

  refundForm: CreateRefundRequest = {
    sourceModule: 'EVENT_BOOKING',
    referenceId: '',
    paymentId: '',
    amount: 0,
    paymentMethod: 'CASH',
    notes: ''
  };

  ngOnInit(): void {
    this.loadRefundHistory();
  }

  // Get Refund History
  loadRefundHistory(): void {

    this.isLoading = true;
    this.errorMessage = '';
    this.expandedRefundId = null;
    this.selectedRefund = null;

    this.refundService.getRefundHistory({
      page: this.currentPage,
      limit: this.limit
    }).subscribe({
      next: (res: RefundHistoryResponse) => {

        if (res.success) {
          this.refunds = res.data.refunds;  
          this.currentPage = res.data.pagination.currentPage;
          this.totalPages = res.data.pagination.totalPages;
          this.totalRecords = res.data.pagination.totalRecords;

          this.hasNextPage = res.data.pagination.hasNextPage;
          this.hasPreviousPage = res.data.pagination.hasPreviousPage;
          this.isLoading = false;
          this.cdr.detectChanges()
        }

        
      },
      error: (err) => {
        console.error('Refund history error:', err);

        this.errorMessage =
          err?.error?.message || 'Unable to load refund history.';

        this.isLoading = false;
      }
    });
  }

  // Previous Page
  previousPage(): void {
    if (!this.hasPreviousPage || this.isLoading) return;

    this.currentPage--;
    this.loadRefundHistory();
  }

  // Next Page
  nextPage(): void {
    if (!this.hasNextPage || this.isLoading) return;

    this.currentPage++;
    this.loadRefundHistory();
  }

  // Open New Refund Modal
  openRefundModal(): void {
    this.resetRefundForm();

    this.errorMessage = '';
    this.successMessage = '';

    this.showRefundModal = true;
  }

  // Close New Refund Modal
  closeRefundModal(): void {
    if (this.isSaving) return;

    this.showRefundModal = false;
    this.errorMessage = '';
  }

  // Reset Form
  resetRefundForm(): void {
    this.refundForm = {
      sourceModule: 'EVENT_BOOKING',
      referenceId: '',
      paymentId: '',
      amount: 0,
      paymentMethod: 'CASH',
      notes: ''
    };
  }

  // Create Refund
  submitRefund(): void {

    this.errorMessage = '';

    if (
      !this.refundForm.referenceId.trim() ||
      !this.refundForm.paymentId.trim() ||
      !this.refundForm.amount ||
      this.refundForm.amount <= 0
    ) {
      this.errorMessage = 'Please enter all required refund details.';
      return;
    }

    this.isSaving = true;

    this.refundService.createRefund(this.refundForm).subscribe({
      next: (res: any) => {

        if (res.success) {

          this.showRefundModal = false;

          this.successMessage = 'Refund recorded successfully.';

          this.currentPage = 1;

          this.loadRefundHistory();
        }

        this.isSaving = false;
      },
      error: (err) => {

        this.errorMessage =
          err?.error?.message || 'Unable to process refund.';

        this.isSaving = false;
      }
    });
  }

  // Expand / Collapse Refund Details
  toggleRefundDetails(refundId: string): void {

    if (this.expandedRefundId === refundId) {
      this.expandedRefundId = null;
      this.selectedRefund = null;
      return;
    }

    this.expandedRefundId = refundId;
    this.selectedRefund = null;
    this.isDetailsLoading = true;

    this.refundService.getRefundDetails(refundId).subscribe({
      next: (res: RefundDetailsResponse) => {
        console.log(res)
        if (
          res.success &&
          this.expandedRefundId === refundId
        ) {
          this.selectedRefund = res.data.refund;
        }

        this.isDetailsLoading = false;
        this.cdr.detectChanges()
      },
      error: (err) => {

        console.error('Refund details error:', err);

        this.isDetailsLoading = false;

        this.errorMessage =
          err?.error?.message || 'Unable to load refund details.';
      }
    });
  }

  // Serial Number
  getSerialNumber(index: number): number {
    return (this.currentPage - 1) * this.limit + index + 1;
  }

}