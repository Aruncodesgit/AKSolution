
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { MaterialFormModule } from '../../../material/material';
import { PricingService } from '../../../core/services/pricing.service';
import { BillingService } from '../../../core/services/billing.service';
import { PricingItem } from '../../../models/response/pricing-response.model';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { KeyboardShortcutDirective } from '../../../directives/keyboard-directive';
import { SubscriptionStatus } from '../../shared/subscription-status/subscription-status';

type DeliveryType = 'INSTANT' | 'LATER' | 'GIFTS' | 'OTHERS';

@Component({
  imports: [MaterialFormModule, CommonModule, ReactiveFormsModule, FormsModule, KeyboardShortcutDirective,
    SubscriptionStatus
  ],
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

  // Delivery and service selection
  selectedDeliveryType: DeliveryType | '' = '';
  selectedServiceType: string = '';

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

  get availableServiceTypes() {
    if (this.selectedDeliveryType === 'INSTANT') {
      return this.instantServices;
    }

    if (this.selectedDeliveryType === 'LATER') {
      return this.laterServices;
    }

    if (this.selectedDeliveryType === 'GIFTS') {
      return this.GiftServices;
    }

    if (this.selectedDeliveryType === 'OTHERS') {
      return this.OtherServices;
    }

    return [];
  }

  // Pricing
  selectedPricingId: string = '';
  selectedPrice: number = 0;
  selectedQuantity: number = 1;

  pricingList: PricingItem[] = [];
  isPricingLoading = false;

  get availablePricingItems(): PricingItem[] {
    if (!this.selectedDeliveryType || !this.selectedServiceType) {
      return [];
    }

    return this.pricingList.filter(item =>
      item.deliveryType === this.selectedDeliveryType &&
      item.serviceType === this.selectedServiceType
    );
  }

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

  isBillSuccessFull = false;
  isBillVisible = false;

  ngOnInit(): void {
    this.loadPricing();
  }

  // Load active pricing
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

  // Delivery type changed
  onDeliveryTypeChange(): void {
    this.selectedServiceType = '';
    this.clearSelectedPricing();
  }

  // Service type changed
  onServiceTypeChange(): void {
    this.clearSelectedPricing();
  }

  // Clear selected item
  clearSelectedPricing(): void {
    this.selectedPricingId = '';
    this.selectedPrice = 0;
    this.selectedQuantity = 1;
  }

  // Quantity
  increaseQuantity(): void {
    if (this.selectedPricingId) {
      this.selectedQuantity++;
    }
  }

  decreaseQuantity(): void {
    if (this.selectedQuantity > 1) {
      this.selectedQuantity--;
    }
  }

  // Total price
  get totalPrice(): number {
  return Number(this.selectedPrice) * Number(this.selectedQuantity || 0);
}

  // Selected pricing changed
  onPricingChange(): void {
    const selectedItem = this.pricingList.find(
      item => item._id === this.selectedPricingId
    );

    this.selectedPrice = selectedItem
      ? Number(selectedItem.price)
      : 0;

    this.selectedQuantity = 1;
  }

  // Add item to bill
  addItem(): void {

  const quantity = Number(this.selectedQuantity);

  if (
    !this.selectedPricingId ||
    !Number.isInteger(quantity) ||
    quantity < 1
  ) {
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
    deliveryType: selectedItem.deliveryType,
    serviceType: selectedItem.serviceType,
    quantity,
    unitPrice: this.selectedPrice,
    total: this.selectedPrice * quantity
  });

  this.clearSelectedPricing();

  this.isBillVisible = true;
}


validateDiscount(value: number | null): void {
  if (value !== null && value > this.subtotal) {
   this.discount = 0;
  }

  if (value !== null && value < 0) {
    this.discount = 0;
  }

}
  // Remove item
  removeItem(index: number): void {
    this.selectedItems.splice(index, 1);

    if (this.selectedItems.length === 0) {
      this.isBillVisible = false;
    }
  }

  // Subtotal
  get subtotal(): number {
    return this.selectedItems.reduce(
      (sum, item) => sum + item.total,
      0
    );
  }

  // Grand total
  get grandTotal(): number {
    return Math.max(
      0,
      this.subtotal - Number(this.discount || 0)
    );
  }

  // Balance due
  get balanceDue(): number {
    return Math.max(
      0,
      this.grandTotal - Number(this.amountReceived || 0)
    );
  }

  // Validate received amount
  validateAmountReceived(): void {
    const amount = Number(this.amountReceived) || 0;

    if (amount < 0 || amount > this.grandTotal) {
      this.amountReceived = 0;
    }
  }

  // Save bill
  savePrint(): void {

    this.successMessage = '';
    this.errorMessage = '';

    if (!this.customerName.trim()) {
      this.errorMessage = 'Please enter customer name';
      return;
    }

    if (this.selectedItems.length === 0) {
      this.errorMessage = 'Please add at least one item.';
      return;
    }

    if (
      Number(this.discount) < 0 ||
      Number(this.discount) > this.subtotal
    ) {
      this.errorMessage = 'Invalid discount amount.';
      return;
    }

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
      amountReceived: Number(this.amountReceived) || 0,
      notes: this.notes
    };

    this.isSubmitting = true;

    this.billingService.createBill(payload).subscribe({

      next: (response) => {

        this.isSubmitting = false;

        if (response.success) {

          this.billNumber = response.data.billNumber;
          this.isBillSuccessFull = true;
          this.successMessage = response.message || 'Bill created successfully!';

          setTimeout(() => {
            this.isBillSuccessFull = false;
            this.cdr.detectChanges();
          }, 3000);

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
          error.error?.message ||
          'Something went wrong while creating the bill.';

        this.cdr.detectChanges();
      }

    });
  }

  // Reset bill form
  resetBillForm(): void {

    this.customerName = '';
    this.customerPhone = '';
    this.notes = '';

    this.selectedDeliveryType = '';
    this.selectedServiceType = '';

    this.clearSelectedPricing();

    this.selectedItems = [];

    this.discount = 0;
    this.amountReceived = 0;
    this.paymentMethod = 'CASH';
 
  }
}
