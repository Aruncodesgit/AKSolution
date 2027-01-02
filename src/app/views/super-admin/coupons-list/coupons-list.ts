import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { CouponService } from '../../../core/services/coupon.service';
import { AdminListCoupon } from '../../../models/response/coupon-response.model';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-coupons-list',
  styleUrl: './coupons-list.scss',
  templateUrl: './coupons-list.html',
})
export class CouponsList {

  private couponService = inject(CouponService);
  private cdr = inject(ChangeDetectorRef);
  planOptions = ['BASIC', 'STANDARD', 'PREMIUM'];

  coupons: AdminListCoupon[] = [];
  filteredCoupons: AdminListCoupon[] = [];
  paginatedCoupons: AdminListCoupon[] = [];

  searchTerm = '';
  statusFilter = 'ALL';

  currentPage = 1;
  pageSize = 10;
  totalPages = 1;
  pages: number[] = [];

  startRecord = 0;
  endRecord = 0;

  isEditMode = false;
  isSaving = false;
  isLoading = false;

  editingCouponId: string | null = null;

  form: any = this.getEmptyForm();

  ngOnInit(): void {
    this.loadCoupons();
  }

  getEmptyForm() {
    return {
      code: '',
      title: '',
      description: '',
      discountType: 'PERCENTAGE',
      discountValue: 1,
      maxDiscountAmount: null,
      applicablePlans: [],
      startDate: '',
      expiryDate: '',
      usageLimit: null,
      isActive: true
    };
  }

  // GET COUPONS
  loadCoupons(): void {
    this.isLoading = true;

    this.couponService.getCoupons().subscribe({
      next: (response: any) => {
        this.coupons = response?.data || [];
        this.applyFilters();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('Failed to load coupons:', error);
        this.isLoading = false;
      }
    });
  }

  // SEARCH AND FILTER
  applyFilters(): void {
    const search = this.searchTerm.trim().toLowerCase();

    this.filteredCoupons = this.coupons.filter(coupon => {

      const matchesSearch =
        !search ||
        coupon.code.toLowerCase().includes(search) ||
        coupon.title.toLowerCase().includes(search);

      const status = this.getStatusLabel(coupon);

      const matchesStatus =
        this.statusFilter === 'ALL' ||
        status.toUpperCase() === this.statusFilter;

      return matchesSearch && matchesStatus;
    });

    this.currentPage = 1;
    this.updatePagination();
  }

  // PAGINATION
  updatePagination(): void {
    this.totalPages = Math.max(
      1,
      Math.ceil(this.filteredCoupons.length / this.pageSize)
    );

    this.currentPage = Math.min(this.currentPage, this.totalPages);

    const startIndex = (this.currentPage - 1) * this.pageSize;

    this.paginatedCoupons = this.filteredCoupons.slice(
      startIndex,
      startIndex + this.pageSize
    );

    this.startRecord = this.filteredCoupons.length ? startIndex + 1 : 0;

    this.endRecord = Math.min(
      startIndex + this.pageSize,
      this.filteredCoupons.length
    );

    this.pages = Array.from(
      { length: this.totalPages },
      (_, index) => index + 1
    );
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages) return;

    this.currentPage = page;
    this.updatePagination();
  }

  // COUPON STATUS
  getStatusLabel(coupon: AdminListCoupon): string {

    if (!coupon.isActive) return 'Inactive';

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const start = new Date(coupon.startDate);
    start.setHours(0, 0, 0, 0);

    const expiry = new Date(coupon.expiryDate);
    expiry.setHours(0, 0, 0, 0);

    if (expiry < today) return 'Expired';
    if (start > today) return 'Upcoming';

    return 'Active';
  }

  getStatusClass(coupon: AdminListCoupon): string {
    return this.getStatusLabel(coupon).toLowerCase();
  }

  // PLAN SELECTION
  togglePlan(plan: string, checked: boolean): void {

    if (checked) {
      if (!this.form.applicablePlans.includes(plan)) {
        this.form.applicablePlans.push(plan);
      }
    } else {
      this.form.applicablePlans =
        this.form.applicablePlans.filter(
          (item: string) => item !== plan
        );
    }
  }

  // EDIT COUPON
  editCoupon(coupon: AdminListCoupon): void {

    this.isEditMode = true;
    this.editingCouponId = coupon._id;

    this.form = {
      code: coupon.code,
      title: coupon.title,
      description: coupon.description || '',
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      maxDiscountAmount: coupon.maxDiscountAmount,
      applicablePlans: [...(coupon.applicablePlans || [])],
      startDate: this.formatDate(coupon.startDate),
      expiryDate: this.formatDate(coupon.expiryDate),
      usageLimit: coupon.usageLimit,
      isActive: coupon.isActive
    };
  }

  // DATE FORMAT FOR DATE INPUT
  formatDate(date: string): string {
    if (!date) return '';

    const value = new Date(date);

    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  // RESET FORM
  resetForm(): void {
    this.form = this.getEmptyForm();
    this.isEditMode = false;
    this.editingCouponId = null;
  }

  // CREATE / UPDATE COUPON
  saveCoupon(couponForm: NgForm): void {

    if (couponForm.invalid || this.isSaving) return;

    if (
      new Date(this.form.expiryDate).getTime() <
      new Date(this.form.startDate).getTime()
    ) {
      alert('Expiry date cannot be earlier than start date.');
      return;
    }

    const payload = {
      code: this.form.code.trim().toUpperCase(),
      title: this.form.title.trim(),
      description: this.form.description.trim(),
      discountType: this.form.discountType,
      discountValue: Number(this.form.discountValue),
      maxDiscountAmount:
        this.form.discountType === 'PERCENTAGE'
          ? this.form.maxDiscountAmount
          : null,
      applicablePlans: this.form.applicablePlans,
      startDate: this.form.startDate,
      expiryDate: this.form.expiryDate,
      usageLimit: this.form.usageLimit
        ? Number(this.form.usageLimit)
        : null,
      isActive: this.form.isActive
    };

    this.isSaving = true;

    const request = this.isEditMode && this.editingCouponId
      ? this.couponService.updateCoupon(this.editingCouponId, payload)
      : this.couponService.createCoupon(payload);

    request.subscribe({
      next: () => {
        this.isSaving = false;
        this.resetForm();
        this.loadCoupons();
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('Coupon save failed:', error);
        this.isSaving = false;
      }
    });
  }

  
}
