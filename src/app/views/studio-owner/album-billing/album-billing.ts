
import { CommonModule, Location } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { AlbumPricingService } from '../../../core/services/album-pricing-service'; 

import { AlbumPricingList } from '../../../models/response/album-pricing-response.model';
import { AlbumBillingService } from '../../../core/services/album-billing.service';
import { SubscriptionStatus } from '../../shared/subscription-status/subscription-status';

@Component({
  selector: 'app-album-billing',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SubscriptionStatus],
  templateUrl: './album-billing.html',
  styleUrl: './album-billing.scss'
})
export class AlbumBilling implements OnInit {

  private fb = inject(FormBuilder);
  private location = inject(Location);

  private albumPricingService = inject(AlbumPricingService);
  private albumBillingService = inject(AlbumBillingService);

  albumBillingForm!: FormGroup;

  pricingList: AlbumPricingList[] = [];
  selectedPricing: AlbumPricingList | null = null;
albumSizes: AlbumPricingList[] = [];
  regularSheetTotal = 0;
  creationSheetTotal = 0;
  specialSheetTotal = 0;

  estimatedTotal = 0;
  advanceAmount = 0;
  balanceDue = 0;

  isLoading = false;
  isSubmitting = false;

  successMessage = '';
  errorMessage = '';
   isBillSuccessFull = false;
   billNumber:any;
    private cdr = inject(ChangeDetectorRef);
  ngOnInit(): void {
    this.initializeForm();
    this.getPricing();
  }

  // Initialize Form
  initializeForm(): void {
     this.albumBillingForm = this.fb.group({

  customerName: ['', Validators.required],

  customerPhone: [
    '',
    [
      Validators.required,
      Validators.pattern(/^[0-9]{10}$/)
    ]
  ],

  photoSource: ['', Validators.required],

  albumPricingId: ['', Validators.required],

  estimatedSheets: this.fb.group({
    regularSheets: [0, [Validators.required, Validators.min(0)]],
    creationSheets: [0, [Validators.required, Validators.min(0)]],
    specialSheets: [0, [Validators.required, Validators.min(0)]]
  }),

  advanceAmount: [0, [Validators.required, Validators.min(0)]],

  paymentMethod: ['CASH', Validators.required],

  notes: ['']

});
  }


  onPhotoSourceChange(): void {

  const photoSource = this.albumBillingForm.get('photoSource')?.value;

  // Clear previous album selection
  this.albumBillingForm.patchValue({
    albumPricingId: ''
  });

  this.selectedPricing = null;

  // Filter album pricing by selected photo source
  this.albumSizes = this.pricingList.filter(
    item =>
      item.photoSource === photoSource &&
      item.isActive
  );

  this.resetCalculations();

}

  // Get Album Pricing
   getPricing(): void {

  this.isLoading = true;

  this.albumPricingService.getPricing().subscribe({

    next: (response) => {

      this.pricingList = (response.data || []).filter(
        (item: AlbumPricingList) => item.isActive
      );

      this.isLoading = false;

    },

    error: (error) => {

      console.error('Album pricing loading failed:', error);

      this.errorMessage = 'Unable to load album pricing.';
      this.isLoading = false;

    }

  });

}

  // Select Album Pricing
  onPricingChange(): void {

  const pricingId = this.albumBillingForm.get('albumPricingId')?.value;

  this.selectedPricing =
    this.albumSizes.find(item => item._id === pricingId) || null;

  this.calculateTotal();

}

  // Calculate Estimated Total
  calculateTotal(): void {

    const sheets = this.albumBillingForm.get('estimatedSheets')?.value;

    const regularSheets = Number(sheets.regularSheets) || 0;
    const creationSheets = Number(sheets.creationSheets) || 0;
    const specialSheets = Number(sheets.specialSheets) || 0;

    const padPrice = Number(this.selectedPricing?.padPrice) || 0;
    const regularPrice = Number(this.selectedPricing?.regularSheetPrice) || 0;
    const creationPrice = Number(this.selectedPricing?.creationSheetPrice) || 0;
    const specialPrice = Number(this.selectedPricing?.specialSheetPrice) || 0;

    this.regularSheetTotal = regularSheets * regularPrice;

    this.creationSheetTotal = creationSheets * creationPrice;

    this.specialSheetTotal = specialSheets * specialPrice;

    this.estimatedTotal =
      padPrice +
      this.regularSheetTotal +
      this.creationSheetTotal +
      this.specialSheetTotal;

    this.advanceAmount =
      Number(this.albumBillingForm.get('advanceAmount')?.value) || 0;

    this.balanceDue = this.estimatedTotal - this.advanceAmount;

  }

  // Create Album Order
  createOrder(): void {

    this.successMessage = '';
    this.errorMessage = '';

    if (this.albumBillingForm.invalid) {

      this.albumBillingForm.markAllAsTouched();
      return;

    }

    if (!this.selectedPricing) {

      this.errorMessage = 'Please select album pricing.';
      return;

    }

    this.calculateTotal();

    if (this.advanceAmount > this.estimatedTotal) {

      this.errorMessage = 'Advance amount cannot exceed estimated total.';
      return;

    }

    if (
      !Number.isInteger(this.advanceAmount) ||
      this.advanceAmount < 0
    ) {

      this.errorMessage = 'Please enter a valid advance amount.';
      return;

    }

    const formValue = this.albumBillingForm.getRawValue();

    const requestData = {

      customerName: formValue.customerName.trim(),

      customerPhone: formValue.customerPhone.trim(),

      albumPricingId: formValue.albumPricingId,

      estimatedSheets: {
        regularSheets: Number(formValue.estimatedSheets.regularSheets),
        creationSheets: Number(formValue.estimatedSheets.creationSheets),
        specialSheets: Number(formValue.estimatedSheets.specialSheets)
      },

      advanceAmount: Number(formValue.advanceAmount),

      paymentMethod: formValue.paymentMethod,

      notes: formValue.notes?.trim() || ''

    };

    this.isSubmitting = true;

    this.albumBillingService.createOrder(requestData).subscribe({

      next: (response) => {

        this.isSubmitting = false;
       
        if (response.success) {
           this.isBillSuccessFull = true;
          this.successMessage =
            response.message || 'Album order created successfully.';
           this.billNumber = response.data.albumNumber;
          console.log('Album Order Created:', response.data);
          setTimeout(() => {
            this.isBillSuccessFull = false; 
            this.cdr.detectChanges()
          }, 3000);
           this.albumBillingForm.reset({

  customerName: '',
  customerPhone: '',
  photoSource: '',
  albumPricingId: '',

  estimatedSheets: {
    regularSheets: 0,
    creationSheets: 0,
    specialSheets: 0
  },

  advanceAmount: 0,
  paymentMethod: 'CASH',
  notes: ''

});

this.selectedPricing = null;
this.albumSizes = [];
this.resetCalculations();

          this.selectedPricing = null;
          this.resetCalculations();

        } else {

          this.errorMessage =
            response.message || 'Unable to create album order.';

        }

      },

      error: (error) => {

        console.error('Create Album Order Error:', error);

        this.isSubmitting = false;

        this.errorMessage =
          error.error?.message || 'Something went wrong. Please try again.';

      }

    });

  }

  // Reset Calculations
  resetCalculations(): void {

    this.regularSheetTotal = 0;
    this.creationSheetTotal = 0;
    this.specialSheetTotal = 0;

    this.estimatedTotal = 0;
    this.advanceAmount = 0;
    this.balanceDue = 0;

  }

  // Back to Orders
  backToBills(): void {
    this.location.back();
  }

}
