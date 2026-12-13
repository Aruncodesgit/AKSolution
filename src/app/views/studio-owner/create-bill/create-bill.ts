
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { MaterialFormModule } from '../../../material/material';
import { PricingService } from '../../../core/services/pricing.service';
import { BillingService } from '../../../core/services/billing.service';
import { PricingItem } from '../../../models/response/pricing-response.model';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  imports: [MaterialFormModule, CommonModule, ReactiveFormsModule, FormsModule],
  selector: 'app-create-bill',
  styleUrl: './create-bill.scss',
  templateUrl: './create-bill.html',
})
export class CreateBill {

  private pricingService = inject(PricingService);
  private billingService = inject(BillingService);
  private cdr = inject(ChangeDetectorRef);

  // Customer details
  customerName: string = '';
  customerPhone: string = '';
  notes: string = '';

  // Pricing
  selectedPricingId: string = '';
  selectedPrice: number = 0;
  selectedQuantity: number = 1;
  pricingList: PricingItem[] = [];
  isPricingLoading = false;

  // Bill items
  selectedItems: any[] = [];

  // Discount and payment
  discount: number = 0;
  amountReceived: number = 0;
  paymentMethod: string = 'CASH';
  billNumber: string = '-';
  // API state
  isSubmitting = false;
  successMessage = '';
  errorMessage = '';
  isBillSuccessFull:boolean= false
  isBillVisible:boolean= false
  ngOnInit(): void {
    this.loadPricing();
  }

  loadPricing(): void {
    this.isPricingLoading = true;

    this.pricingService.getPricing().subscribe({
      next: (response) => {
        if (response.success) {
          this.pricingList = response.data.filter(
            (item: PricingItem) => item.isActive
          );
        }

        this.isPricingLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Pricing loading failed:', error);
        this.isPricingLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  increaseQuantity(): void {
    this.selectedQuantity++;
  }

  decreaseQuantity(): void {
    if (this.selectedQuantity > 1) {
      this.selectedQuantity--;
    }
  }

  get totalPrice(): number {
    return this.selectedPrice * this.selectedQuantity;
  }

  onPricingChange(): void {
    const selectedItem = this.pricingList.find(
      item => item._id === this.selectedPricingId
    );

    this.selectedPrice = selectedItem
      ? Number(selectedItem.price)
      : 0;
  }

  addItem(): void {
    if (!this.selectedPricingId || this.selectedQuantity < 1) {
      return;
    }

    const selectedItem = this.pricingList.find(
      item => item._id === this.selectedPricingId
    );

    if (!selectedItem) {
      return;
    }

    this.selectedItems.push({
      pricingId: selectedItem._id,
      itemName: selectedItem.itemName,
      quantity: this.selectedQuantity,
      unitPrice: this.selectedPrice,
      total: this.totalPrice
    });

    this.selectedPricingId = '';
    this.selectedPrice = 0;
    this.selectedQuantity = 1;
    this.isBillVisible = true;
  }

  removeItem(index: number): void {
    this.selectedItems.splice(index, 1);
  }

  get subtotal(): number {
    return this.selectedItems.reduce(
      (sum, item) => sum + item.total,
      0
    );
  }

  get grandTotal(): number {
    return Math.max(0, this.subtotal - Number(this.discount || 0));
  }

  get balanceDue(): number {
    return Math.max(
      0,
      this.grandTotal - Number(this.amountReceived || 0)
    );
  }

  validateAmountReceived(): void {
    const amount = Number(this.amountReceived) || 0;

    if (amount < 0) {
      this.amountReceived = 0;
    } else if (amount > this.grandTotal) {
      this.amountReceived = 0;
    }
  }

  savePrint(): void {
    this.successMessage = '';
    this.errorMessage = '';

    // Validate customer details
    if (!this.customerName.trim()) {
      this.errorMessage = 'Please enter customer name';
      return;
    }

    // Validate items
    if (this.selectedItems.length === 0) {
      this.errorMessage = 'Please add at least one item.';
      return;
    }

    // Validate discount
    if (Number(this.discount) < 0 || Number(this.discount) > this.subtotal) {
      this.errorMessage = 'Invalid discount amount.';
      return;
    }

    // Strict payment validation
    if (
      !Number.isFinite(Number(this.amountReceived)) ||
      Number(this.amountReceived) < 0 ||
      Number(this.amountReceived) > this.grandTotal
    ) {
      this.errorMessage = 'Amount received cannot exceed the grand total.';
      return;
    }

    const payload = {
      customerName: this.customerName.trim(),
      customerPhone: this.customerPhone.trim(),

      items: this.selectedItems.map(item => ({
        pricingId: item.pricingId,
        quantity: Number(item.quantity)
      })),

      discount: Number(this.discount) || 0,
      paymentMethod: this.paymentMethod,
      amountReceived: Number(this.amountReceived) || 0
    };

    this.isSubmitting = true;

    this.billingService.createBill(payload).subscribe({

      next: (response) => {
        console.log(response)
        this.billNumber = response.data.billNumber
        this.isSubmitting = false; 
        this.isBillSuccessFull = true
        if (response.success) {
          this.successMessage =  response.message || 'Bill created successfully!';
          setTimeout(() => {
            this.isBillSuccessFull = false;
             this.cdr.detectChanges();
          }, 3000);
          // Reset bill after successful creation
          this.resetBillForm();
        } else {
          this.errorMessage =
            response.message || 'Unable to create bill.';
        }
        
        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Bill creation failed:', error);

        this.isSubmitting = false;

        this.errorMessage =
          error.error?.message || 'Something went wrong while creating the bill.';

        this.cdr.detectChanges();
      }

    });
  }

   
  resetBillForm(): void {
    this.customerName = '';
    this.customerPhone = '';
    this.notes = '';

    this.selectedPricingId = '';
    this.selectedPrice = 0;
    this.selectedQuantity = 1;

    this.selectedItems = [];

    this.discount = 0;
    this.amountReceived = 0;
    this.paymentMethod = 'CASH';
  }

}
