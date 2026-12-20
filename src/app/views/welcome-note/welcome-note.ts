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
   netValue:any;
   outstandingValue:any; 
  
  ngOnInit(): void {
    
    // Initial billing summary
    this.loadDashboardSummary();
    
     // Listen for newly created bills
    this.removeBillCreatedListener =
      this.socketService.onBillCreated((data) => { 
        this.loadDashboardSummary();
      });

    // Listen for payment updates
    this.removePaymentUpdatedListener =
      this.socketService.onBillPaymentUpdated((data) => { 
        this.loadDashboardSummary();
      });

  }

  // Fetch billing summary
  loadDashboardSummary(): void { 
    this.billingService.getDashboardSummary().subscribe({
      next: (response) => { 
        if (!response.success || !response.data) return;  
        console.log(response.data) 
       this.netValue = response.data?.netOperatingBalance 
       this.outstandingValue = response.data?.outstandingAmount
      },
      error: (error) => {
        console.error('Billing summary loading failed:', error);
      }
    });
  }

   
}
