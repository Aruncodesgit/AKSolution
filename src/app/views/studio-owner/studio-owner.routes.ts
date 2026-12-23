import { Routes } from '@angular/router';
import { Layout } from '../layout/layout'; 

export const STUDIO_OWNER_ROUTES: Routes = [
  {
    path: '',
    component: Layout,
    children: [
      {
        path: 'dashboard', 
        loadComponent: () =>
          import('./o-dashboard/o-dashboard')
            .then(m => m.ODashboard)
      }, 
       {
        path: 'allbills', 
        loadComponent: () =>
          import('./all-bills/all-bills')
            .then(m => m.AllBills)
      },
      {
        path: 'createbill', 
        loadComponent: () =>
          import('./create-bill/create-bill')
            .then(m => m.CreateBill)
      },
       {
        path: 'albumAllbills', 
        loadComponent: () =>
          import('./album-all-bills/album-all-bills')
            .then(m => m.AlbumAllBills)
      },
      {
        path: 'albumbill', 
        loadComponent: () =>
          import('./album-billing/album-billing')
            .then(m => m.AlbumBilling)
      }, 
      {
        path: 'eventBooking', 
        loadComponent: () =>
          import('./event-booking/event-booking')
            .then(m => m.EventBooking)
      },
      {
        path: 'eventList', 
        loadComponent: () =>
          import('./event-lists/event-lists')
            .then(m => m.EventLists)
      },
      {
        path: 'cash-manage', 
        loadComponent: () =>
          import('./cash-management/cash-management')
            .then(m => m.CashManagement)
      },
      {
        path: 'cash-close', 
        loadComponent: () =>
          import('./daily-cash-closing/daily-cash-closing')
            .then(m => m.DailyCashClosing)
      },
      {
        path: 'refunds', 
        loadComponent: () =>
          import('./refunds/refunds')
            .then(m => m.Refunds)
      },
       {
        path: 'ledger', 
        loadComponent: () =>
          import('./income-ledger/income-ledger')
            .then(m => m.IncomeLedger)
      },
      {
        path: 'expense', 
        loadComponent: () =>
          import('./expense-list/expense-list')
            .then(m => m.ExpenseList)
      },
      {
        path: 'studioProfileUpdate', 
        loadComponent: () =>
          import('./studio-profile-update/studio-profile-update')
            .then(m => m.StudioProfileUpdate)
      },
       {
        path: 'priceSetup', 
        loadComponent: () =>
          import('./price-setup/price-setup')
            .then(m => m.PriceSetup)
      },
       {
        path: 'plan', 
        loadComponent: () =>
          import('./pricing-plan/pricing-plan')
            .then(m => m.PricingPlan)
      },
      {
        path: 'albumPrice', 
        loadComponent: () =>
          import('./album-pricing/album-pricing')
            .then(m => m.AlbumPricingComponent)
      }, 
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      }
    ]
  }
];