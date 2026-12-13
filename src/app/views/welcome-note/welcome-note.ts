import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { SocketService } from '../../core/services/socket.service';
import { BillingService } from '../../core/services/billing.service';
import { BillingSummary } from '../../models/response/billing-summary-response.model';
import { CommonModule } from '@angular/common';

@Component({
  imports: [CommonModule],
  selector: 'app-welcome-note',
  styleUrl: './welcome-note.scss',
  templateUrl: './welcome-note.html',
})
export class WelcomeNote implements OnInit {
   private billingService = inject(BillingService);
  private socketService = inject(SocketService);
    private removeBillCreatedListener: (() => void) | null = null;
  private removePaymentUpdatedListener: (() => void) | null = null;
   private cdr = inject(ChangeDetectorRef);
  dashboardCards:any[] = [];
  
  ngOnInit(): void {
    
    // Initial billing summary
    this.loadBillingSummary();
    
     // Listen for newly created bills
    this.removeBillCreatedListener =
      this.socketService.onBillCreated((data) => { 
        this.loadBillingSummary();
      });

    // Listen for payment updates
    this.removePaymentUpdatedListener =
      this.socketService.onBillPaymentUpdated((data) => { 
        this.loadBillingSummary();
      });

  }

  // Fetch billing summary
  loadBillingSummary(): void { 
    this.billingService.getBillingSummary().subscribe({
      next: (response) => { 
        if (!response.success || !response.data) return;  
        console.log(response.data)
        this.updateDashboardCards(response.data);
      },
      error: (error) => {
        console.error('Billing summary loading failed:', error);
      }
    });
  }

  // Update dashboard cards
    private updateDashboardCards(summary: BillingSummary): void {
       
      const formatCurrency = (amount: number) =>
        '₹' + amount.toLocaleString('en-IN');
  
      this.dashboardCards = [
        {
          label: 'Total Bills',
          count: summary.allTime.totalBills,
          icon: 'bi bi-receipt',
          text: 'Count'
        },
        {
          label: 'Total Sales',
          count: formatCurrency(summary.allTime.totalSales),
          icon: 'bi bi-wallet2',
          text: 'Revenue'
        },
        {
          label: 'Total Out Standing',
          count: formatCurrency(summary.allTime.outstandingBalance),
          icon: 'bi bi-cash-stack',
         text: 'Pending'
        }, 
        
      ];
      console.log(this.dashboardCards)
       this.cdr.detectChanges()
    }
}
