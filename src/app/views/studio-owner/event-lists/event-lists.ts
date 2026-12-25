import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EventService } from '../../../core/services/event.service';
import { EventBooking, EventFilters, EventPayment } from '../../../models/request';
import { SubscriptionStatus } from '../../shared/subscription-status/subscription-status';

@Component({
  selector: 'app-event-lists',
  standalone: true,
  imports: [CommonModule, FormsModule, SubscriptionStatus],
  templateUrl: './event-lists.html',
  styleUrl: './event-lists.scss'
})
export class EventLists implements OnInit {
  private cdr = inject(ChangeDetectorRef);
  bookings: any[] = [];
  expandedBookingId: string | null = null;
  expandedBooking: any = null;

  isLoading = false;
  isSaving = false;

  errorMessage = '';
  successMessage = '';

  // Pagination
  currentPage = 1;
  limit = 10;
  totalRecords = 0;
  totalPages = 0;

  // Filters
  search = '';
  selectedStatus = '';
  selectedEventType = '';
  selectedEmployee = '';
  startDate = '';
  endDate = '';

  // Counts
  statusCounts: any = {};

  // Dialogs
  showUpdateDialog = false;
  showPaymentDialog = false;
  showCancelDialog = false;

  selectedBooking: any = null;

  // Update form
  updateData: any = {
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    eventName: '',
    eventType: '',
    eventStartDate: '',
    eventEndDate: '',
    venue: '',
    address: '',
    notes: '',
    totalAmount: 0
  };

  // Payment form
  paymentData: EventPayment = {
    amount: 0,
    paymentMode: 'CASH'
  };

  constructor(private eventService: EventService) {}

  ngOnInit(): void {
    this.loadEvents();
  }

  // =====================================
  // LOAD EVENTS
  // =====================================

  loadEvents(): void {
    this.isLoading = true;
    this.errorMessage = '';

    const filters: EventFilters & {
      page?: number;
      limit?: number;
      eventType?: string;
      assignedTo?: string;
    } = {
      page: this.currentPage,
      limit: this.limit,
      search: this.search,
      status: this.selectedStatus,
      eventType: this.selectedEventType,
      assignedTo: this.selectedEmployee,
      startDate: this.startDate,
      endDate: this.endDate
    };

    this.eventService.getEvents(filters).subscribe({
      next: (response) => {
        if (response.success) {
          this.bookings = Array.isArray(response.data)
            ? response.data
            : response.data?.events || [];

          this.totalRecords = response.pagination?.total ?? this.bookings.length;
          this.totalPages = response.pagination?.totalPages ?? 1;
          this.statusCounts = response.statusCounts || {};
            this.isLoading = false;
          this.cdr.detectChanges()
          
        }

      
      },
      error: (error) => {
        this.errorMessage =
          error?.error?.message || 'Unable to load event bookings.';
        this.isLoading = false;
      }
    });
  }

  // =====================================
  // STATUS TABS
  // =====================================

  selectStatus(status: string): void {
    this.selectedStatus = status;
    this.currentPage = 1;
    this.expandedBookingId = null;
    this.expandedBooking = null;
    this.loadEvents();
  }

  getStatusCount(status: string): number {
    if (!status) {
      return this.statusCounts?.all ?? this.totalRecords;
    }

    return this.statusCounts?.[status] ?? 0;
  }

  // =====================================
  // SEARCH AND FILTERS
  // =====================================

  onSearch(): void {
    this.currentPage = 1;
    this.loadEvents();
  }

  applyFilters(): void {
    this.currentPage = 1;
    this.loadEvents();
  }

  resetFilters(): void {
    this.search = '';
    this.selectedStatus = '';
    this.selectedEventType = '';
    this.selectedEmployee = '';
    this.startDate = '';
    this.endDate = '';
    this.currentPage = 1;
    this.loadEvents();
  }

  // =====================================
  // EXPAND BOOKING
  // =====================================

  toggleBooking(booking: any): void {
    if (this.expandedBookingId === booking._id) {
      this.expandedBookingId = null;
      this.expandedBooking = null;
      return;
    }

    this.expandedBookingId = booking._id;
    this.expandedBooking = null;

    this.eventService.getEventById(booking._id).subscribe({
      next: (response) => {
        if (response.success) {
          this.expandedBooking = response.data?.event || response.data;
            this.isLoading = false;
          this.cdr.detectChanges()
        }
      },
      error: (error) => {
        this.errorMessage =
          error?.error?.message || 'Unable to load booking details.';
      }
    });
  }

  // =====================================
  // UPDATE DIALOG
  // =====================================

  openUpdateDialog(booking: any): void {
    this.selectedBooking = booking;

    this.eventService.getEventById(booking._id).subscribe({
      next: (response) => {
        if (response.success) {
          const event = response.data?.event || response.data;

          this.selectedBooking = event;

          this.updateData = {
            customerName: event.customerName || '',
            customerPhone: event.customerPhone || '',
            customerEmail: event.customerEmail || '',
            eventName: event.eventName || '',
            eventType: event.eventType || '',
            eventStartDate: this.toDateTimeLocal(event.eventStartDate),
            eventEndDate: this.toDateTimeLocal(event.eventEndDate),
            venue: event.venue || '',
            address: event.address || '',
            notes: event.notes || '',
            totalAmount: event.totalAmount || 0
          };

          this.showUpdateDialog = true;
        }
      },
      error: (error) => {
        this.errorMessage =
          error?.error?.message || 'Unable to load booking details.';
      }
    });
  }

  saveUpdate(): void {
    if (!this.selectedBooking || this.isSaving) return;

    this.isSaving = true;
    this.errorMessage = '';

    this.eventService.updateEvent(
      this.selectedBooking._id,
      this.updateData
    ).subscribe({
      next: (response) => {
        this.isSaving = false;

        if (response.success) {
          this.showUpdateDialog = false;
          this.successMessage = 'Event booking updated successfully.';
          this.loadEvents();
          this.refreshExpandedBooking(this.selectedBooking._id);
        }
      },
      error: (error) => {
        this.isSaving = false;
        this.errorMessage =
          error?.error?.message || 'Unable to update event booking.';
      }
    });
  }

  // =====================================
  // PAYMENT DIALOG
  // =====================================

  openPaymentDialog(booking: any): void {
    this.selectedBooking = booking;

    const balance = Number(
      booking.balanceAmount ??
      (Number(booking.totalAmount || 0) - Number(booking.advanceAmount || 0))
    );

    this.paymentData = {
      amount: balance,
      paymentMode: 'CASH'
    };

    this.errorMessage = '';
    this.showPaymentDialog = true;
  }

  get selectedBalance(): number {
    const booking = this.selectedBooking;
    if (!booking) return 0;

    return Number(
      booking.balanceAmount ??
      (Number(booking.totalAmount || 0) - Number(booking.advanceAmount || 0))
    );
  }

  savePayment(): void {
    if (!this.selectedBooking || this.isSaving) return;

    if (
      this.paymentData.amount <= 0 ||
      this.paymentData.amount > this.selectedBalance
    ) {
      this.errorMessage = 'Enter a valid payment amount.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';

    this.eventService.addEventPayment(
      this.selectedBooking._id,
      this.paymentData
    ).subscribe({
      next: (response) => {
        this.isSaving = false;

        if (response.success) {
          const bookingId = this.selectedBooking._id;

          this.showPaymentDialog = false;
          this.successMessage = 'Payment added successfully.';

          this.loadEvents();
          this.refreshExpandedBooking(bookingId);
        }
      },
      error: (error) => {
        this.isSaving = false;
        this.errorMessage =
          error?.error?.message || 'Unable to add payment.';
      }
    });
  }

  // =====================================
  // CANCEL BOOKING
  // =====================================

  openCancelDialog(booking: any): void {
    this.selectedBooking = booking;
    this.showCancelDialog = true;
    this.errorMessage = '';
  }

  confirmCancel(): void {
    if (!this.selectedBooking || this.isSaving) return;

    this.isSaving = true;

    this.eventService.cancelEvent(this.selectedBooking._id).subscribe({
      next: (response) => {
        this.isSaving = false;

        if (response.success) {
          this.showCancelDialog = false;
          this.successMessage = 'Event booking cancelled successfully.';
          this.loadEvents();
        }
      },
      error: (error) => {
        this.isSaving = false;
        this.errorMessage =
          error?.error?.message || 'Unable to cancel booking.';
      }
    });
  }

  // =====================================
  // REFRESH EXPANDED DETAILS
  // =====================================

  refreshExpandedBooking(id: string): void {
    if (this.expandedBookingId !== id) return;

    this.eventService.getEventById(id).subscribe({
      next: (response) => {
        if (response.success) {
          this.expandedBooking = response.data?.event || response.data;
        }
      }
    });
  }

  // =====================================
  // PAGINATION
  // =====================================

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages) return;

    this.currentPage = page;
    this.expandedBookingId = null;
    this.expandedBooking = null;
    this.loadEvents();
  }

  get pages(): number[] {
    const pages: number[] = [];

    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }

    return pages;
  }

  get showingFrom(): number {
    return this.totalRecords === 0
      ? 0
      : (this.currentPage - 1) * this.limit + 1;
  }

  get showingTo(): number {
    return Math.min(this.currentPage * this.limit, this.totalRecords);
  }

  // =====================================
  // HELPERS
  // =====================================

  closeDialogs(): void {
    this.showUpdateDialog = false;
    this.showPaymentDialog = false;
    this.showCancelDialog = false;
    this.errorMessage = '';
  }

  toDateTimeLocal(value: string): string {
    if (!value) return '';

    const date = new Date(value);
    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    );

    return localDate.toISOString().slice(0, 16);
  }

  formatDate(value: string): string {
    if (!value) return '-';

    return new Date(value).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  formatTime(value: string): string {
    if (!value) return '';

    return new Date(value).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getBalance(booking: any): number {
    return Number(
      booking.balanceAmount ??
      (Number(booking.totalAmount || 0) - Number(booking.advanceAmount || 0))
    );
  }

  getPaidAmount(booking: any): number {
    return Number(
      booking.advanceAmount ??
      (Number(booking.totalAmount || 0) - this.getBalance(booking))
    );
  }

  getEmployeeName(booking: any): string {
    return booking.assignedTo?.name ||
      booking.employee?.name ||
      booking.assignedEmployee?.name ||
      '-';
  }

  getStatusClass(status: string): string {
    switch ((status || '').toUpperCase()) {
      case 'CONFIRMED': return 'confirmed';
      case 'PENDING': return 'pending';
      case 'CANCELLED': return 'cancelled';
      default: return 'pending';
    }
  }

  getEventTypeClass(type: string): string {
    return (type || 'other').toLowerCase().replace(/\s+/g, '-');
  }

  getBookingNumber(booking: any): string {
    return booking.bookingNumber || booking.eventNumber || '-';
  }

  getPaymentHistory(booking: any): any[] {
    return booking.payments || [];
  }

  trackByBooking(index: number, booking: any): string {
    return booking._id;
  }
}