import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { StudioService } from '../../../core/services/studio.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-studio-lists',
  styleUrl: './studio-lists.scss',
  templateUrl: './studio-lists.html',
})
export class StudioLists {
  private studioService = inject(StudioService);
  private cdr = inject(ChangeDetectorRef);
  studios: any[] = [];
  filteredStudios: any[] = [];
  paginatedStudios: any[] = [];

  selectedStudio: any = null;

  searchTerm = '';
  activeFilter = 'ALL';

  currentPage = 1;
  pageSize = 10;

  editingStudio: any = null;
  selectedStatus = '';
  savingStatus = false;

  ngOnInit(): void {
    this.getStudios();
  }


  get totalPages(): number {
    return Math.ceil(this.filteredStudios.length / this.pageSize);
  }

  get startRecord(): number {
    return this.filteredStudios.length
      ? (this.currentPage - 1) * this.pageSize + 1
      : 0;
  }

  get endRecord(): number {
    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredStudios.length
    );
  }

  applyFilters(): void {
    const search = this.searchTerm.trim().toLowerCase();

    this.filteredStudios = this.studios.filter(studio => {
      const matchesSearch =
        !search ||
        studio.studioName?.toLowerCase().includes(search) ||
        studio.studioCode?.toLowerCase().includes(search) ||
        studio.owner?.name?.toLowerCase().includes(search);

      const matchesStatus =
        this.activeFilter === 'ALL' ||
        studio.subscriptionStatus === this.activeFilter;

      return matchesSearch && matchesStatus;
    });

    this.currentPage = 1;
    this.updatePagination();
  }

  setFilter(status: string): void {
    this.activeFilter = status;
    this.applyFilters();
  }

  getStatusCount(status: string): number {
    return this.studios.filter(
      studio => studio.subscriptionStatus === status
    ).length;
  }

  updatePagination(): void {
    const start = (this.currentPage - 1) * this.pageSize;

    this.paginatedStudios = this.filteredStudios.slice(
      start,
      start + this.pageSize
    );
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages) return;

    this.currentPage = page;
    this.updatePagination();
  }

  viewStudio(studio: any): void {
    this.selectedStudio = studio;
  }

  closeStudioDialog(): void {
    this.selectedStudio = null;
  }
  getStudios(): void {
    this.studioService.getAllStudios().subscribe({
      next: (response: any) => {
        if (response.success) {
          this.studios = response.data || [];
          this.applyFilters();
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        console.error('Failed to fetch studios', error);
      }
    })

  }


  editStudioStatus(studio: any): void {
    this.editingStudio = studio;
    this.selectedStatus = studio.subscriptionStatus;
  }

  closeStatusDialog(): void {
    this.editingStudio = null;
    this.selectedStatus = '';
  }

  saveStudioStatus(): void {
    if (!this.editingStudio || this.savingStatus) return;

    this.savingStatus = true;

    this.studioService.updateStudioSubscriptionStatus(
      this.editingStudio._id,
      { subscriptionStatus: this.selectedStatus }
    ).subscribe({
      next: (response: any) => {
        if (response.success) {
          this.editingStudio.subscriptionStatus = this.selectedStatus;
          this.applyFilters();
          this.closeStatusDialog();
          this.cdr.detectChanges();
        }

        this.savingStatus = false;
      },
      error: (error) => {
        console.error('Failed to update studio status', error);
        this.savingStatus = false;
      }
    });
  }

}