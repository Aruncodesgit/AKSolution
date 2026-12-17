
import { Component, inject, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { PricingService } from '../../../core/services/pricing.service';
import { PricingItem } from '../../../models/response/pricing-response.model';

import {
  SuccessDialog,
  SuccessDialogData
} from '../../shared/success-dialog/success-dialog';

type DeliveryType = 'INSTANT' | 'LATER';

@Component({
  imports: [CommonModule, ReactiveFormsModule, SuccessDialog],
  selector: 'app-price-setup',
  styleUrl: './price-setup.scss',
  templateUrl: './price-setup.html',
})
export class PriceSetup {

  private fb = inject(FormBuilder);
  private pricingService = inject(PricingService);
  private cdr = inject(ChangeDetectorRef);

  showSuccessDialog = signal(false);

  pricingList: PricingItem[] = [];

  successData: SuccessDialogData = {
    title: '',
    message: ''
  };

  editingPricingId: string | null = null;
  isEditMode = false;

  readonly instantServices = [ 
    { value: 'PHOTOGRAPHY', label: 'Photography' }
  ];

  readonly laterServices = [ 
   { value: 'PHOTOGRAPHY', label: 'Photography' }
  ];

  readonly GiftServices = [ 
    { value: 'CUP', label: 'Cup' }, 
    { value: 'TSHIRT', label: 'T-Shirt' }
  ];

  readonly OtherServices = [  
    { value: 'FRAMES', label: 'Frames' },
    { value: 'LAMINATION', label: 'Lamination' },  
    { value: 'AlBUM', label: 'Album' },  
  ];

  priceForm = this.fb.group({
    deliveryType: ['', Validators.required],
    serviceType: ['', Validators.required],
    itemName: ['', Validators.required],
    price: [null as number | null, [Validators.required, Validators.min(0)]],
    noOfCopies: [''],
    isActive: [true]
  });

  get availableServiceTypes() {
    const deliveryType = this.priceForm.get('deliveryType')?.value;

    if (deliveryType === 'INSTANT') {
      return this.instantServices;
    }

    if (deliveryType === 'LATER') {
      return this.laterServices;
    }

    if (deliveryType === 'GIFTS') {
      return this.GiftServices;
    }

    if (deliveryType === 'OTHERS') {
      return this.OtherServices;
    }

    return [];
  }

  ngOnInit(): void {
    this.loadPricing();
  }

  onDeliveryTypeChange(): void {
    this.priceForm.get('serviceType')?.reset('');
  }

  loadPricing(): void {
    this.pricingService.getPricing().subscribe({
      next: (response) => {
        if (response.success) {
          this.pricingList = response.data;
          console.log(this.pricingList)
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        console.error('Failed to load pricing:', error);
      }
    });
  }

  savePricing(): void {

    if (this.priceForm.invalid) {
      this.priceForm.markAllAsTouched();
      return;
    }

    const formData = this.priceForm.getRawValue();
    const wasEditing = this.isEditMode;

    const payload = {
      deliveryType: formData.deliveryType as DeliveryType,
      serviceType: formData.serviceType!,
      itemName: formData.itemName!.trim(),
      price: Number(formData.price),
      noOfCopies: formData.noOfCopies || '',
      isActive: formData.isActive ?? true
    };

    const request = wasEditing && this.editingPricingId
      ? this.pricingService.updatePricing(this.editingPricingId, payload)
      : this.pricingService.addPricing(payload);

    request.subscribe({
      next: (response) => {

        if (response.success) {

          if (wasEditing) {
            this.pricingList = this.pricingList.map(item =>
              item._id === response.data._id ? response.data : item
            );
          } else {
            this.pricingList = [
              response.data,
              ...this.pricingList
            ];
          }

          this.cdr.detectChanges();

          this.resetPricingForm();

          this.successData = {
            title: wasEditing ? 'Price Updated!' : 'Price Added!',
            message: wasEditing
              ? 'Pricing item updated successfully.'
              : 'Pricing item added successfully.'
          };

          this.showSuccessDialog.set(true);
        }

      },
      error: (error) => {
        console.error('Pricing save failed:', error);
        alert(error.error?.message || 'Failed to save pricing');
      }
    });
  }

  resetPricingForm(): void {

    this.priceForm.reset({
      deliveryType: '',
      serviceType: '',
      itemName: '',
      price: null,
      noOfCopies: '',
      isActive: true
    });

    this.isEditMode = false;
    this.editingPricingId = null;
  }

  editPricing(item: PricingItem): void {

    this.isEditMode = true;
    this.editingPricingId = item._id;

    this.priceForm.patchValue({
      deliveryType: item.deliveryType,
      serviceType: item.serviceType,
      itemName: item.itemName,
      price: item.price,
      noOfCopies: item.noOfCopies || '',
      isActive: item.isActive
    });
  }

  deletePricing(data: any): void {
    // Delete functionality can be added later.
  }

  closeSuccessDialog(): void {
    this.showSuccessDialog.set(false);
  }
}
