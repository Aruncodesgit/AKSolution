
import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { SubscriptionService } from '../../../core/services/subscription.service';
import { Subscription } from '../../../models/response/subscription-response.model';

@Component({
  selector: 'app-subscription-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './subscription-list.html',
  styleUrl: './subscription-list.scss'
})
export class SubscriptionList implements OnInit, OnDestroy {

  private subscriptionService = inject(SubscriptionService);
  private cdr = inject(ChangeDetectorRef);

  subscriptions: Subscription[] = [];

  // Search
  searchTerm = '';
  searchTimer: ReturnType<typeof setTimeout> | null = null;

  // Tabs
  activeTab = 'ALL';

  statusTabs = [
    { label: 'All', value: 'ALL', count: 0 },
    { label: 'Trial', value: 'TRIAL', count: 0 },
    { label: 'Active', value: 'ACTIVE', count: 0 },
    { label: 'Expired', value: 'EXPIRED', count: 0 },
    { label: 'Replaced', value: 'REPLACED', count: 0 },
    { label: 'Cancelled', value: 'CANCELLED', count: 0 },
    { label: 'Failed', value: 'FAILED', count: 0 },
    { label: 'Pending', value: 'PENDING', count: 0 }
  ];

  // Pagination
  currentPage = 1;
  pageSize = 10;
  totalPages = 1;
  totalRecords = 0;

  startRecord = 0;
  endRecord = 0;

  pages: number[] = [];

  // Loading
  isLoading = false;

  // Subscription Details Dialog
  showDetailsDialog = false;
  selectedSubscription: Subscription | null = null;

  ngOnInit(): void {
    this.loadSubscriptions();
  }

  // GET SUBSCRIPTION DETAILS
  loadSubscriptions(): void {

    this.isLoading = true;

    this.subscriptionService.getSuperAdminSubscriptionDetails(
      this.currentPage,
      this.searchTerm,
      ''
    ).subscribe({

      next: (response: any) => {

        if (response?.success) {

          this.subscriptions = response.data || [];

          const pagination = response.pagination;

          this.totalRecords = pagination?.totalRecords ?? 0;
          this.totalPages = pagination?.totalPages ?? 1;
          this.currentPage = pagination?.currentPage ?? 1;

          this.startRecord = this.totalRecords > 0
            ? ((this.currentPage - 1) * this.pageSize) + 1
            : 0;

          this.endRecord = Math.min(
            this.currentPage * this.pageSize,
            this.totalRecords
          );

        } else {

          this.subscriptions = [];
          this.totalRecords = 0;
          this.totalPages = 1;
          this.startRecord = 0;
          this.endRecord = 0;

        }

        this.updatePages();
        this.updateTabCounts();

        this.isLoading = false;
        this.cdr.detectChanges();

      },

      error: (error: any) => {

        console.error('Failed to load subscriptions:', error);

        this.subscriptions = [];
        this.totalRecords = 0;
        this.totalPages = 1;

        this.startRecord = 0;
        this.endRecord = 0;

        this.updatePages();
        this.updateTabCounts();

        this.isLoading = false;
        this.cdr.detectChanges();

      }

    });

  }

  // SEARCH
  onSearchChange(): void {

    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
    }

    this.searchTimer = setTimeout(() => {

      this.currentPage = 1;
      this.loadSubscriptions();

    }, 400);

  }

  // STATUS TABS
  setTab(status: string): void {

    this.activeTab = status;
    this.updateTabCounts();

  }

  get filteredSubscriptions(): Subscription[] {

    if (this.activeTab === 'ALL') {
      return this.subscriptions;
    }

    if (this.activeTab === 'TRIAL') {
      return this.subscriptions.filter(
        item => item.recordType === 'TRIAL'
      );
    }

    return this.subscriptions.filter(
      item => item.status === this.activeTab
    );

  }

  // TAB COUNTS
  updateTabCounts(): void {

    const all = this.subscriptions;

    this.statusTabs = this.statusTabs.map(tab => {

      let count = 0;

      if (tab.value === 'ALL') {

        count = all.length;

      } else if (tab.value === 'TRIAL') {

        count = all.filter(
          item => item.recordType === 'TRIAL'
        ).length;

      } else {

        count = all.filter(
          item => item.status === tab.value
        ).length;

      }

      return {
        ...tab,
        count
      };

    });

  }

  // PAGINATION
  updatePages(): void {

    this.pages = [];

    const visiblePages = 5;

    let start = Math.max(
      1,
      this.currentPage - Math.floor(visiblePages / 2)
    );

    let end = Math.min(
      this.totalPages,
      start + visiblePages - 1
    );

    start = Math.max(1, end - visiblePages + 1);

    for (let page = start; page <= end; page++) {
      this.pages.push(page);
    }

  }

  changePage(page: number): void {

    if (
      page < 1 ||
      page > this.totalPages ||
      page === this.currentPage
    ) {
      return;
    }

    this.currentPage = page;
    this.loadSubscriptions();

  }

  // STATUS DISPLAY
  getStatusLabel(item: Subscription): string {

    if (item.recordType === 'TRIAL') {
      return 'TRIAL';
    }

    return item.status;

  }

  // OPEN SUBSCRIPTION DETAILS DIALOG
  viewSubscription(item: Subscription): void {

    this.selectedSubscription = item;
    this.showDetailsDialog = true;

  }

  // CLOSE SUBSCRIPTION DETAILS DIALOG
  closeDetailsDialog(): void {

    this.showDetailsDialog = false;
    this.selectedSubscription = null;

  }

  // CLEANUP
  ngOnDestroy(): void {

    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
    }

  }

}
