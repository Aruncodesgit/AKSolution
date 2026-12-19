
import { CommonModule } from '@angular/common';
import {   ChangeDetectorRef, Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { AlbumPricingRequest } from '../../../models/request';
import { 
  AlbumPricingService
} from '../../../core/services/album-pricing-service';
import { AlbumPricingList } from '../../../models/response/album-pricing-response.model';
@Component({
  selector: 'app-album-pricing',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './album-pricing.html',
  styleUrl: './album-pricing.scss'
})
export class AlbumPricingComponent implements OnInit {

  pricingForm!: FormGroup;

  pricingList: AlbumPricingList[] = [];
  filteredPricingList: AlbumPricingList[] = [];

  searchText = '';
  selectedPhotoSource = '';

  isEditMode = false;
  editingPricingId: string | null = null;

  isLoading = false;
  isSubmitting = false;

  successMessage = '';
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private albumPricingService: AlbumPricingService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.getPricing();
  }

  // Initialize form
  initializeForm(): void {
    this.pricingForm = this.fb.group({
      albumSize: ['', Validators.required],
      photoSource: ['', Validators.required],
      padPrice: [500, [Validators.required, Validators.min(0)]],
      regularSheetPrice: ['', [Validators.required, Validators.min(0)]],
      creationSheetPrice: ['', [Validators.required, Validators.min(0)]],
      specialSheetPrice: ['', [Validators.required, Validators.min(0)]],
      description: [''],
      isActive: [true]
    });
  }

  // Get all pricing
  getPricing(): void {
    this.isLoading = true;

    this.albumPricingService.getPricing().subscribe({
      next: (response) => {
        this.pricingList = Array.isArray(response.data)
          ? response.data
          : [];

        this.applyFilters();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Get album pricing error:', error);
        this.showError(
          error.error?.message || 'Failed to load album pricing'
        );
        this.isLoading = false;
      }
    });
  }

  // Search and filter
  applyFilters(): void {
    const search = this.searchText.trim().toLowerCase();

    this.filteredPricingList = this.pricingList.filter((item) => {

      const matchesSearch =
        !search ||
        item.albumSize.toLowerCase().includes(search) ||
        item.photoSource.toLowerCase().includes(search);

      const matchesSource =
        !this.selectedPhotoSource ||
        item.photoSource === this.selectedPhotoSource;

      return matchesSearch && matchesSource;
    });
  }

  onSearchChange(event: Event): void {
    this.searchText = (event.target as HTMLInputElement).value;
    this.applyFilters();
  }

  onPhotoSourceFilterChange(event: Event): void {
    this.selectedPhotoSource =
      (event.target as HTMLSelectElement).value;

    this.applyFilters();
  }

  // Add pricing
  addPricing(): void {
    this.clearMessages();

    if (this.pricingForm.invalid) {
      this.pricingForm.markAllAsTouched();
      return;
    }

    const formData: AlbumPricingRequest = this.getFormData();

    this.isSubmitting = true;

    this.albumPricingService.addPricing(formData).subscribe({
      next: (response) => {
        this.isSubmitting = false;

        if (response.success) {
          this.showSuccess(
            response.message || 'Album pricing added successfully'
          );

          this.clearForm();
          this.getPricing();
        } else {
          this.showError(response.message || 'Failed to add pricing');
        }
      },
      error: (error) => {
        this.isSubmitting = false;

        this.showError(
          error.error?.message || 'Failed to add album pricing'
        );
      }
    });
  }

  // Select pricing for edit
  editPricing(item: AlbumPricingList): void {
    this.clearMessages();

    this.isEditMode = true;
    this.editingPricingId = item._id || null;

    this.pricingForm.patchValue({
      albumSize: item.albumSize,
      photoSource: item.photoSource,
      padPrice: item.padPrice,
      regularSheetPrice: item.regularSheetPrice,
      creationSheetPrice: item.creationSheetPrice,
      specialSheetPrice: item.specialSheetPrice,
      description: item.description || '',
      isActive: item.isActive ?? true
    });

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  // Update pricing
  updatePricing(): void {
    this.clearMessages();

    if (!this.editingPricingId) {
      this.showError('Invalid pricing record');
      return;
    }

    if (this.pricingForm.invalid) {
      this.pricingForm.markAllAsTouched();
      return;
    }

    const formData: AlbumPricingRequest = this.getFormData();

    this.isSubmitting = true;

    this.albumPricingService.updatePricing(
      this.editingPricingId,
      formData
    ).subscribe({
      next: (response) => {
        this.isSubmitting = false;

        if (response.success) {
          this.showSuccess(
            response.message || 'Album pricing updated successfully'
          );

          this.clearForm();
          this.getPricing();
        } else {
          this.showError(response.message || 'Failed to update pricing');
        }
      },
      error: (error) => {
        this.isSubmitting = false;

        this.showError(
          error.error?.message || 'Failed to update album pricing'
        );
      }
    });
  }

  // Get form data
  private getFormData(): AlbumPricingRequest {
    const formValue = this.pricingForm.getRawValue();

    return {
      albumSize: formValue.albumSize.trim(),
      photoSource: formValue.photoSource,
      padPrice: Number(formValue.padPrice),
      regularSheetPrice: Number(formValue.regularSheetPrice),
      creationSheetPrice: Number(formValue.creationSheetPrice),
      specialSheetPrice: Number(formValue.specialSheetPrice),
      description: formValue.description?.trim() || '',
      isActive: formValue.isActive
    };
  }

  // Save button
  savePricing(): void {
    if (this.isEditMode) {
      this.updatePricing();
    } else {
      this.addPricing();
    }
  }

  // Clear form
  clearForm(): void {
    this.pricingForm.reset({
      albumSize: '',
      photoSource: '',
      padPrice: 500,
      regularSheetPrice: '',
      creationSheetPrice: '',
      specialSheetPrice: '',
      description: '',
      isActive: true
    });

    this.isEditMode = false;
    this.editingPricingId = null;
    this.clearMessages();
  }

  // Message handling
  private showSuccess(message: string): void {
    this.successMessage = message;
    this.errorMessage = '';
  }

  private showError(message: string): void {
    this.errorMessage = message;
    this.successMessage = '';
  }

  private clearMessages(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }

  // Helpers for template
  getPhotoSourceLabel(source: string): string {
    return source === 'CUSTOMER_PHOTOS'
      ? 'Customer Photos'
      : 'Studio Outdoor';
  }

}
