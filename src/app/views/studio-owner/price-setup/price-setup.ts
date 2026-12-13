import { Component, inject, signal, ChangeDetectorRef } from '@angular/core';
import { PricingService } from '../../../core/services/pricing.service';
import { PricingItem } from '../../../models/response/pricing-response.model';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  SuccessDialog,
  SuccessDialogData
} from '../../shared/success-dialog/success-dialog';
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
    message: '',
    description: '',
  };
  priceForm = this.fb.group({
    itemName: ['', Validators.required],
    category: ['', Validators.required],
    price: [null as number | null, [Validators.required, Validators.min(0.01)]],
    description: [''],
    isActive: [true]
  });
  editingPricingId: string | null = null;

  isEditMode = false;
  ngOnInit(): void {
    this.loadPricing();
  }



  // Get pricing list
  loadPricing(): void {
    this.pricingService.getPricing().subscribe({
      next: (response) => {
        if (response.success) {
          this.pricingList = response.data;
          this.cdr.detectChanges()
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
    itemName: formData.itemName!.trim(),
    category: formData.category!,
    price: Number(formData.price),
    description: formData.description || '',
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
            : 'Pricing item added successfully.',
          description: 'Your studio price list is now up to date.'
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
    itemName: '',
    category: '',
    price: null,
    description: '',
    isActive: true
  });

  this.isEditMode = false;
  this.editingPricingId = null;

}

  editPricing(item: PricingItem): void {

    this.isEditMode = true;
    this.editingPricingId = item._id;

    this.priceForm.patchValue({
      itemName: item.itemName,
      category: item.category,
      price: item.price,
      description: item.description || '',
      isActive: item.isActive
    });

  }

  deletePricing(data: any) {

  }

  closeSuccessDialog() {
    this.showSuccessDialog.set(false);
  }
}
