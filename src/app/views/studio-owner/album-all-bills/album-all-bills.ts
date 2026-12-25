
import { CommonModule, Location } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AlbumBillingService } from '../../../core/services/album-billing.service';
import { SubscriptionStatus } from '../../shared/subscription-status/subscription-status';

@Component({
  selector: 'app-album-billing-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink, SubscriptionStatus],
  templateUrl: './album-all-bills.html',
  styleUrl: './album-all-bills.scss'
})
export class AlbumAllBills implements OnInit {

  private albumBillingService = inject(AlbumBillingService);
  private router = inject(Router);
  private location = inject(Location);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);

  // Orders
  orders: any[] = [];
  filteredOrders: any[] = [];
  paginatedOrders: any[] = [];

  // Search and Filter
  searchText = '';
  selectedStatus = 'ALL';

  // Loading
  isLoading = false;
  errorMessage = '';

  // Pagination
  currentPage = 1;
  pageSize = 10;
  Math = Math;

  // Status Counts
  statusCounts = {
    all: 0,
    paid: 0,
    partial: 0,
    unpaid: 0
  };

  // Expanded Order
  expandedOrderId: string | null = null;
  expandedOrder: any = null;
  isDetailLoading = false;
  detailError = '';

  // Dialog
  activeDialog: 'PAYMENT' | 'SHEETS' | 'STATUS' | null = null;
  dialogOrder: any = null;
  isSubmitting = false;
  dialogError = '';

  // Forms
  paymentForm!: FormGroup;
  sheetsForm!: FormGroup;
  statusForm!: FormGroup;
  ngOnInit(): void {
    this.initializeForms();
    this.getOrders();
  }
 

orderStatusOptions = [
  {
    value: 'ORDERED',
    label: 'Ordered',
    description: 'Album order has been received'
  },
  {
    value: 'DESIGNING',
    label: 'Designing',
    description: 'Album design is currently in progress'
  },
  {
    value: 'DESIGN_COMPLETED',
    label: 'Design Completed',
    description: 'Album design work is completed'
  },
  {
    value: 'APPROVED',
    label: 'Approved',
    description: 'Customer has approved the album'
  },
  {
    value: 'PRINTING',
    label: 'Printing',
    description: 'Album has been sent for printing'
  },
  {
    value: 'DELIVERED',
    label: 'Delivered',
    description: 'Album has been delivered to customer'
  },
  {
    value: 'CANCELLED',
    label: 'Cancelled',
    description: 'Album order has been cancelled'
  }
];
  // Initialize Forms
  initializeForms(): void {

    this.statusForm = this.fb.group({
  orderStatus: ['', Validators.required]
});

    this.paymentForm = this.fb.group({
      amount: ['', [
        Validators.required,
        Validators.min(0.01)
      ]],
      paymentMethod: ['CASH', Validators.required]
    });

    this.sheetsForm = this.fb.group({
      regularSheets: [0, [
        Validators.required,
        Validators.min(0)
      ]],
      creationSheets: [0, [
        Validators.required,
        Validators.min(0)
      ]],
      specialSheets: [0, [
        Validators.required,
        Validators.min(0)
      ]]
    });

  }

  // Get All Orders
  getOrders(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.albumBillingService.getOrders().subscribe({

      next: (response) => {

        this.orders = Array.isArray(response.data)
          ? response.data
          : [];

        this.orders.sort((a: any, b: any) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
        );

        this.calculateStatusCounts();
        this.applyFilters();

        this.isLoading = false;
        this.cdr.markForCheck();

      },

      error: (error) => {

        console.error('Get Album Orders Error:', error);

        this.errorMessage =
          error.error?.message || 'Unable to load album orders.';

        this.isLoading = false;
        this.cdr.markForCheck();

      }

    });

  }

  // Payment Status Label
  getPaymentStatusLabel(status: string): string {

    if (status === 'PENDING' || status === 'UNPAID') {
      return 'Unpaid';
    }

    if (status === 'PARTIAL') {
      return 'Partial';
    }

    if (status === 'PAID') {
      return 'Paid';
    }

    return status || '-';

  }

  // Calculate Status Counts
  calculateStatusCounts(): void {

    this.statusCounts = {
      all: this.orders.length,

      paid: this.orders.filter(
        item => item.paymentStatus === 'PAID'
      ).length,

      partial: this.orders.filter(
        item => item.paymentStatus === 'PARTIAL'
      ).length,

      unpaid: this.orders.filter(
        item => ['PENDING', 'UNPAID'].includes(item.paymentStatus)
      ).length
    };

  }

  // Filter By Status
  filterByStatus(status: string): void {

    this.selectedStatus = status;
    this.currentPage = 1;

    this.closeExpandedOrder();
    this.applyFilters();

  }

  // Toggle Expanded Details
  toggleOrderDetails(id: string): void {

    if (this.expandedOrderId === id) {
      this.closeExpandedOrder();
      return;
    }

    this.expandedOrderId = id;
    this.expandedOrder = null;
    this.isDetailLoading = true;
    this.detailError = '';

    this.albumBillingService.getOrder(id).subscribe({

      next: (response) => {

        if (this.expandedOrderId !== id) {
          return;
        }

        // Single order API returns the object directly
        this.expandedOrder = response.data;

        this.isDetailLoading = false;
        this.cdr.markForCheck();

      },

      error: (error) => {

        console.error('Get Album Order Details:', error);

        if (this.expandedOrderId !== id) {
          return;
        }

        this.isDetailLoading = false;
        this.detailError =
          error.error?.message || 'Unable to load order details.';

        this.cdr.markForCheck();

      }

    });

  }

  // Close Expanded Details
  closeExpandedOrder(): void {

    this.expandedOrderId = null;
    this.expandedOrder = null;
    this.isDetailLoading = false;
    this.detailError = '';

  }

  // Open Add Payment Dialog
  openPaymentDialog(order: any): void {

    this.dialogOrder = order;
    this.activeDialog = 'PAYMENT';
    this.dialogError = '';
    this.isSubmitting = false;

    this.paymentForm.reset({
      amount: '',
      paymentMethod: 'CASH'
    });

  }

  // Select Payment Method
  selectPaymentMethod(method: string): void {

    this.paymentForm.patchValue({
      paymentMethod: method
    });

  }

  // Remaining Balance After Payment
  get paymentRemainingBalance(): number {

    if (!this.dialogOrder) {
      return 0;
    }

    const amount = Number(this.paymentForm?.get('amount')?.value) || 0;
    const balance = Number(this.dialogOrder.balanceDue) || 0;

    return Math.max(0, balance - amount);

  }

  // Submit Payment
  submitPayment(): void {

    this.dialogError = '';

    if (this.paymentForm.invalid) {
      this.paymentForm.markAllAsTouched();
      return;
    }

    const amount = Number(this.paymentForm.get('amount')?.value);
    const balance = Number(this.dialogOrder?.balanceDue) || 0;

    if (!Number.isFinite(amount) || amount <= 0) {
      this.dialogError = 'Enter a valid payment amount.';
      return;
    }

    if (amount > balance) {
      this.dialogError = 'Payment cannot exceed outstanding balance.';
      return;
    }

    const requestData = {
      amount,
      paymentMethod: this.paymentForm.get('paymentMethod')?.value
    };

    const orderId = this.dialogOrder._id;

    this.isSubmitting = true;

    this.albumBillingService.addPayment(orderId, requestData).subscribe({

      next: (response) => {

        if (response?.success === false) {
          this.dialogError = response.message || 'Unable to save payment.';
          this.isSubmitting = false;
          return;
        }

        this.isSubmitting = false;
        this.closeDialog();

        // Refresh listing and expanded order
        this.refreshOrderData(orderId);

      },

      error: (error) => {

        console.error('Add Payment Error:', error);

        this.isSubmitting = false;
        this.dialogError =
          error.error?.message || 'Unable to save payment.';

        this.cdr.markForCheck();

      }

    });

  }

  // Open Update Actual Sheets Dialog
  openSheetsDialog(order: any): void {

    this.dialogOrder = order;
    this.activeDialog = 'SHEETS';
    this.dialogError = '';
    this.isSubmitting = false;

    this.sheetsForm.reset({
      regularSheets: Number(order.actualSheets?.regularSheets) || 0,
      creationSheets: Number(order.actualSheets?.creationSheets) || 0,
      specialSheets: Number(order.actualSheets?.specialSheets) || 0
    });

  }

  // Recalculated Final Total
  get recalculatedFinalTotal(): number {

    if (!this.dialogOrder) {
      return 0;
    }

    const value = this.sheetsForm?.getRawValue();

    const pricing = this.dialogOrder.pricingSnapshot || {};

    const regular = Number(value?.regularSheets) || 0;
    const creation = Number(value?.creationSheets) || 0;
    const special = Number(value?.specialSheets) || 0;

    const regularPrice = Number(pricing.regularSheetPrice) || 0;
    const creationPrice = Number(pricing.creationSheetPrice) || 0;
    const specialPrice = Number(pricing.specialSheetPrice) || 0;
    const padPrice = Number(pricing.padPrice) || 0;

    return padPrice +
      (regular * regularPrice) +
      (creation * creationPrice) +
      (special * specialPrice);

  }

  // Submit Actual Sheets
  submitActualSheets(): void {

    this.dialogError = '';

    if (this.sheetsForm.invalid) {
      this.sheetsForm.markAllAsTouched();
      return;
    }

    const formValue = this.sheetsForm.getRawValue();

    const actualSheets = {
      regularSheets: Number(formValue.regularSheets),
      creationSheets: Number(formValue.creationSheets),
      specialSheets: Number(formValue.specialSheets)
    };

    const values = Object.values(actualSheets);

    if (values.some(value =>
      !Number.isInteger(value) || value < 0
    )) {
      this.dialogError = 'Sheet quantities must be whole numbers greater than or equal to zero.';
      return;
    }

    const newFinalTotal = this.recalculatedFinalTotal;
    const amountPaid = Number(this.dialogOrder.amountPaid) || 0;

    if (amountPaid > newFinalTotal) {
      this.dialogError =
        'The recalculated total is lower than the amount already received. Please review the quantities.';
      return;
    }

    const orderId = this.dialogOrder._id;

    // Send actual sheet quantities to backend
    const requestData = {
      actualSheets
    };

    this.isSubmitting = true;

    this.albumBillingService.updateActualSheets(
      orderId,
      requestData
    ).subscribe({

      next: (response) => {

        if (response?.success === false) {
          this.dialogError =
            response.message || 'Unable to update actual sheets.';
          this.isSubmitting = false;
          return;
        }

        this.isSubmitting = false;
        this.closeDialog();

        // Refresh order and listing
        this.refreshOrderData(orderId);

      },

      error: (error) => {

        console.error('Update Actual Sheets Error:', error);

        this.isSubmitting = false;
        this.dialogError =
          error.error?.message || 'Unable to update actual sheets.';

        this.cdr.markForCheck();

      }

    });

  }

  // Close Dialog
  closeDialog(): void {

    this.activeDialog = null;
    this.dialogOrder = null;
    this.dialogError = '';
    this.isSubmitting = false;

  }

  // Refresh Listing and Expanded Order
  refreshOrderData(orderId: string): void {

    this.getOrders();

    this.expandedOrderId = orderId;
    this.expandedOrder = null;
    this.isDetailLoading = true;

    this.albumBillingService.getOrder(orderId).subscribe({

      next: (response) => {

        if (this.expandedOrderId !== orderId) {
          return;
        }

        this.expandedOrder = response;
        this.isDetailLoading = false;
        this.cdr.detectChanges();

      },

      error: (error) => {

        console.error('Refresh Album Order Error:', error);

        if (this.expandedOrderId === orderId) {
          this.isDetailLoading = false;
          this.detailError = 'Unable to refresh order details.';
        }

        this.cdr.detectChanges();

      }

    });

  }

  // Search
  onSearchChange(): void {

    this.currentPage = 1;
    this.closeExpandedOrder();
    this.applyFilters();

  }

  // Apply Filters
  applyFilters(): void {

    let result = [...this.orders];

    if (this.selectedStatus === 'UNPAID') {

      result = result.filter(
        item => ['PENDING', 'UNPAID'].includes(item.paymentStatus)
      );

    } else if (this.selectedStatus !== 'ALL') {

      result = result.filter(
        item => item.paymentStatus === this.selectedStatus
      );

    }

    const search = this.searchText.trim().toLowerCase();

    if (search) {

      result = result.filter(item => {

        const albumNumber = String(item.albumNumber || '').toLowerCase();
        const customerName = String(item.customerName || '').toLowerCase();
        const customerPhone = String(item.customerPhone || '').toLowerCase();
        const albumSize = String(item.albumSize || '').toLowerCase();

        return albumNumber.includes(search) ||
          customerName.includes(search) ||
          customerPhone.includes(search) ||
          albumSize.includes(search);

      });

    }

    this.filteredOrders = result;
    this.updatePagination();

  }

  // Pagination
  updatePagination(): void {

    const totalPages = Math.ceil(
      this.filteredOrders.length / this.pageSize
    );

    if (totalPages > 0 && this.currentPage > totalPages) {
      this.currentPage = totalPages;
    }

    const startIndex = (this.currentPage - 1) * this.pageSize;

    this.paginatedOrders = this.filteredOrders.slice(
      startIndex,
      startIndex + this.pageSize
    );

  }

  changePage(page: number): void {

    const totalPages = Math.ceil(
      this.filteredOrders.length / this.pageSize
    );

    if (page < 1 || page > totalPages) {
      return;
    }

    this.currentPage = page;
    this.closeExpandedOrder();
    this.updatePagination();

  }
 

  addPayment(id: string): void {

    const order = this.orders.find(item => item._id === id);

    if (order) {
      this.openPaymentDialog(order);
    }

  }

  printOrder(id: string): void {

    this.router.navigate(['/album-billing/details', id], {
      queryParams: { action: 'print' }
    });

  }

  // Open Update Status Dialog
openStatusDialog(order: any): void {

  this.dialogOrder = order;
  this.activeDialog = 'STATUS';
  this.dialogError = '';
  this.isSubmitting = false;

  this.statusForm.reset({
    orderStatus: order.orderStatus
  });

}

// Submit Order Status
submitOrderStatus(): void {

  this.dialogError = '';

  if (this.statusForm.invalid) {
    this.statusForm.markAllAsTouched();
    return;
  }

  const orderStatus = this.statusForm.get('orderStatus')?.value;

  if (orderStatus === this.dialogOrder?.orderStatus) {
    this.dialogError = 'Please select a different order status.';
    return;
  }

  const orderId = this.dialogOrder._id;

  const requestData = {
    orderStatus
  };

  this.isSubmitting = true;

  this.albumBillingService.updateOrderStatus(
    orderId,
    requestData
  ).subscribe({

    next: (response) => {

      if (response?.success === false) {
        this.dialogError =
          response.message || 'Unable to update order status.';
        this.isSubmitting = false;
        return;
      }

      this.isSubmitting = false;
      this.closeDialog();

      this.refreshOrderData(orderId);

    },

    error: (error) => {

      console.error('Update Order Status Error:', error);

      this.isSubmitting = false;

      this.dialogError =
        error.error?.message || 'Unable to update order status.';

      this.cdr.detectChanges();

    }

  });

}

  backToBills(): void {
    this.location.back();
  }

  refreshOrders(): void {

    this.closeExpandedOrder();
    this.getOrders();

  }

}
