
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';

import {
  FullCalendarModule,
  CalendarOptions
} from '@fullcalendar/angular';

import dayGridPlugin from '@fullcalendar/angular/daygrid';
import timeGridPlugin from '@fullcalendar/angular/timegrid';
import interactionPlugin from '@fullcalendar/angular/interaction'; 
  import themePlugin from '@fullcalendar/angular/themes/monarch';
import { EventService } from '../../../core/services/event.service';
import { SubscriptionStatus } from '../../shared/subscription-status/subscription-status';

@Component({
  selector: 'app-event-booking',
  standalone: true,
  imports: [
    CommonModule,
    FullCalendarModule,
    ReactiveFormsModule,
    SubscriptionStatus
  ],
  templateUrl: './event-booking.html',
  styleUrl: './event-booking.scss'
})
export class EventBooking implements OnInit {

  bookingForm!: FormGroup;

  isBookingDialogOpen = false;
  isSubmitting = false;

  // Currently visible calendar date range
  currentCalendarStartDate = '';
  currentCalendarEndDate = '';

  calendarOptions: CalendarOptions = {
    plugins: [
      themePlugin,
      dayGridPlugin,
      timeGridPlugin,
      interactionPlugin
    ],

    initialView: 'dayGridMonth',

    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: 'dayGridMonth,timeGridWeek'
    },

    height: 'auto',
    fixedWeekCount: false,
    dayMaxEvents: 2,
    nowIndicator: true,
    selectable: true,

    // Load events whenever the calendar changes its visible date range
    datesSet: (info) => {
      this.currentCalendarStartDate = info.startStr.substring(0, 10);
      this.currentCalendarEndDate = info.endStr.substring(0, 10);

      setTimeout(() => {
        this.loadCalendarEvents(
        this.currentCalendarStartDate,
        this.currentCalendarEndDate
      );
      this.cdr.detectChanges()
      }, 1000);
    },

    // Click calendar date to open booking dialog
    dateClick: (info) => {
      this.openBooking(info.dateStr);
    },

    eventClick: (info) => {
      console.log('Selected event:', info.event);
    }
  };

  constructor(
    private fb: FormBuilder,
    private eventService: EventService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.initializeBookingForm(); 
  }

  // ==========================================
  // LOAD CALENDAR EVENTS
  // ==========================================

  loadCalendarEvents(
    startDate: string,
    endDate: string
  ): void {

    this.eventService.getEvents({
      startDate,
      endDate
    }).subscribe({

      next: (response) => {

        if (response.success && Array.isArray(response.data)) {

          const calendarEvents = response.data.map((event: any) => {

            const colors = this.getEventColors(event.eventType);

            return {
              id: event._id,

              title: `${event.eventName} - ${event.customerName}`,

              start: this.formatCalendarDate(event.eventStartDate),

              // FullCalendar uses an exclusive end date.
              // Add one day to display the actual inclusive event end date.
              end: this.getExclusiveEndDate(event.eventEndDate),

              allDay: true,

              backgroundColor: colors.background,
              borderColor: colors.border,
              textColor: colors.text,

              extendedProps: {
                bookingNumber: event.bookingNumber,
                customerName: event.customerName,
                customerPhone: event.customerPhone,
                eventType: event.eventType,
                venue: event.venue,
                status: event.status,
                paymentStatus: event.paymentStatus,
                totalAmount: event.totalAmount,
                advanceAmount: event.advanceAmount,
                balanceAmount: event.balanceAmount
              }
            };

          });

          // Update FullCalendar options
          this.calendarOptions = {
            ...this.calendarOptions,
            events: calendarEvents
          };

          console.log('Calendar events loaded:', calendarEvents);

        } else {
          console.warn('No calendar events returned:', response);
        }

      },

      error: (error) => {
        console.error('Failed to load calendar events:', error);
      }

    });

  }

  // ==========================================
  // DATE FORMATTING
  // ==========================================

  formatCalendarDate(value: string | Date): string {

    if (typeof value === 'string') {
      return value.substring(0, 10);
    }

    const year = value.getFullYear();

    const month = String(
      value.getMonth() + 1
    ).padStart(2, '0');

    const day = String(
      value.getDate()
    ).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  getExclusiveEndDate(value: string | Date): string {

    const dateString = this.formatCalendarDate(value);

    const date = new Date(`${dateString}T00:00:00Z`);

    date.setUTCDate(date.getUTCDate() + 1);

    return date.toISOString().substring(0, 10);
  }

  // ==========================================
  // EVENT COLORS
  // ==========================================

  getEventColors(eventType: string): {
    background: string;
    border: string;
    text: string;
  } {

    switch (eventType) {

      case 'WEDDING':
        return {
          background: '#f0eaff',
          border: '#9670df',
          text: '#6845b5'
        };

      case 'BIRTHDAY':
        return {
          background: '#e5f7ee',
          border: '#53b98a',
          text: '#25845b'
        };

      case 'RECEPTION':
        return {
          background: '#fff1e5',
          border: '#edaa70',
          text: '#b86b2d'
        };

      case 'ENGAGEMENT':
        return {
          background: '#fceaf1',
          border: '#e58aaa',
          text: '#b84d76'
        };

      case 'PRE_WEDDING':
        return {
          background: '#e9f2ff',
          border: '#78a9e8',
          text: '#3972b9'
        };

      default:
        return {
          background: '#f0f0f4',
          border: '#aaa9b7',
          text: '#625f70'
        };
    }

  }

  // ==========================================
  // INITIALIZE REACTIVE FORM
  // ==========================================

  initializeBookingForm(): void {

    this.bookingForm = this.fb.group(
      {
        customerName: ['', Validators.required],

        customerPhone: [
          '',
          [
            Validators.required,
            Validators.pattern(/^[0-9+\-\s()]{10,15}$/)
          ]
        ],

        customerEmail: [
          '',
          Validators.email
        ],

        eventName: ['', Validators.required],

        eventType: ['', Validators.required],

        eventStartDate: ['', Validators.required],

        eventEndDate: ['', Validators.required],

        venue: ['', Validators.required],

        address: [''],

        totalAmount: [
          0,
          [
            Validators.required,
            Validators.min(0)
          ]
        ],

        advanceAmount: [
          0,
          Validators.min(0)
        ],

        paymentMode: [''],

        notes: ['']
      },
      {
        validators: [
          this.eventDateValidator,
          this.advanceAmountValidator,
          this.paymentModeValidator
        ]
      }
    );

  }

  // ==========================================
  // FORM VALIDATORS
  // ==========================================

  eventDateValidator(
    control: AbstractControl
  ): ValidationErrors | null {

    const startDate = control.get('eventStartDate')?.value;
    const endDate = control.get('eventEndDate')?.value;

    if (!startDate || !endDate) {
      return null;
    }

    return endDate < startDate
      ? { invalidDateRange: true }
      : null;
  }

  advanceAmountValidator(
    control: AbstractControl
  ): ValidationErrors | null {

    const totalAmount = Number(
      control.get('totalAmount')?.value || 0
    );

    const advanceAmount = Number(
      control.get('advanceAmount')?.value || 0
    );

    return advanceAmount > totalAmount
      ? { advanceExceedsTotal: true }
      : null;
  }

  paymentModeValidator(
    control: AbstractControl
  ): ValidationErrors | null {

    const advanceAmount = Number(
      control.get('advanceAmount')?.value || 0
    );

    const paymentMode = control.get('paymentMode')?.value;

    if (advanceAmount > 0 && !paymentMode) {
      return { paymentModeRequired: true };
    }

    return null;
  }

  // ==========================================
  // BALANCE AMOUNT
  // ==========================================

  get balanceAmount(): number {

    const totalAmount = Number(
      this.bookingForm?.get('totalAmount')?.value || 0
    );

    const advanceAmount = Number(
      this.bookingForm?.get('advanceAmount')?.value || 0
    );

    return Math.max(0, totalAmount - advanceAmount);
  }

  // ==========================================
  // FIELD VALIDATION
  // ==========================================

  isInvalid(controlName: string): boolean {

    const control = this.bookingForm.get(controlName);

    return !!(
      control &&
      control.invalid &&
      (control.touched || control.dirty)
    );
  }

  // ==========================================
  // ADD BOOKING BUTTON
  // ==========================================

  addBooking(): void {
    this.openBooking(this.getTodayDate());
  }

  // ==========================================
  // OPEN BOOKING DIALOG
  // ==========================================

  openBooking(selectedDate: string): void {

    this.bookingForm.reset({
      customerName: '',
      customerPhone: '',
      customerEmail: '',
      eventName: '',
      eventType: '',
      eventStartDate: selectedDate,
      eventEndDate: selectedDate,
      venue: '',
      address: '',
      totalAmount: 0,
      advanceAmount: 0,
      paymentMode: '',
      notes: ''
    });

    this.bookingForm.markAsPristine();
    this.bookingForm.markAsUntouched();

    this.isBookingDialogOpen = true;
  }

  // ==========================================
  // CLOSE BOOKING DIALOG
  // ==========================================

  closeBooking(): void {

    this.isBookingDialogOpen = false;

    this.bookingForm.reset();
  }

  // ==========================================
  // GET TODAY DATE
  // ==========================================

  getTodayDate(): string {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(
      today.getMonth() + 1
    ).padStart(2, '0');

    const day = String(
      today.getDate()
    ).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  // ==========================================
  // SUBMIT BOOKING
  // ==========================================

  submitBooking(): void {

    if (this.bookingForm.invalid) {
      this.bookingForm.markAllAsTouched();
      return;
    }

    if (this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;

    const formValue = this.bookingForm.getRawValue();

    const payload: any = {

      customerName: formValue.customerName.trim(),

      customerPhone: formValue.customerPhone.trim(),

      customerEmail: formValue.customerEmail?.trim(),

      eventName: formValue.eventName.trim(),

      eventType: formValue.eventType,

      eventStartDate: formValue.eventStartDate,

      eventEndDate: formValue.eventEndDate,

      venue: formValue.venue.trim(),

      address: formValue.address?.trim(),

      notes: formValue.notes?.trim(),

      totalAmount: Number(formValue.totalAmount || 0),

      advanceAmount: Number(formValue.advanceAmount || 0),

      paymentMode:
        Number(formValue.advanceAmount || 0) > 0
          ? formValue.paymentMode
          : undefined

    };

    this.eventService.createEvent(payload).subscribe({

      next: (response) => {

        if (response.success) {

          console.log('Event created:', response.data);

          this.closeBooking();

          // Refresh only the currently visible calendar range
          if (
            this.currentCalendarStartDate &&
            this.currentCalendarEndDate
          ) {
            this.loadCalendarEvents(
              this.currentCalendarStartDate,
              this.currentCalendarEndDate
            );
          }

        }

        this.isSubmitting = false;

      },

      error: (error) => {

        console.error('Event creation failed:', error);

        this.isSubmitting = false;

      }

    });

  }

}
