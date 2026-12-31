import { Routes } from '@angular/router';
import { Layout } from '../layout/layout';
import { permissionGuard } from '../../guard/permission.guard';

export const STUDIO_OWNER_ROUTES: Routes = [
  {
    path: '',
    component: Layout,
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./o-dashboard/o-dashboard')
            .then(m => m.ODashboard),
        canActivate: [permissionGuard],
        data: { permission: 'DASHBOARD' }
      },
      {
        path: 'analytics',
        loadComponent: () =>
          import('./analytics/analytics')
            .then(m => m.Analytics),
        canActivate: [permissionGuard],
        data: { permission: 'ANALYTICS' }
      },
      {
        path: 'allbills',
        loadComponent: () =>
          import('./all-bills/all-bills')
            .then(m => m.AllBills),
        canActivate: [permissionGuard],
        data: { permission: 'STUDIO_BILLING' }
      },
      {
        path: 'createbill',
        loadComponent: () =>
          import('./create-bill/create-bill')
            .then(m => m.CreateBill),
        canActivate: [permissionGuard],
        data: { permission: 'STUDIO_BILLING' }
      },
      {
        path: 'albumAllbills',
        loadComponent: () =>
          import('./album-all-bills/album-all-bills')
            .then(m => m.AlbumAllBills),
        canActivate: [permissionGuard],
        data: { permission: 'ALBUM_BILLING' }
      },
      {
        path: 'albumbill',
        loadComponent: () =>
          import('./album-billing/album-billing')
            .then(m => m.AlbumBilling),
        canActivate: [permissionGuard],
        data: { permission: 'ALBUM_BILLING' }
      },
      {
        path: 'employee',
        loadComponent: () =>
          import('./employee/employee')
            .then(m => m.Employee),
        canActivate: [permissionGuard],
        data: { permission: 'EMPLOYEE' }

      },
      {
        path: 'eventBooking',
        loadComponent: () =>
          import('./event-booking/event-booking')
            .then(m => m.EventBooking),
        canActivate: [permissionGuard],
        data: { permission: 'EVENT' }
      },
      {
        path: 'eventList',
        loadComponent: () =>
          import('./event-lists/event-lists')
            .then(m => m.EventLists),
        canActivate: [permissionGuard],
        data: { permission: 'EVENT' }
      },
      {
        path: 'refunds',
        loadComponent: () =>
          import('./refunds/refunds')
            .then(m => m.Refunds),
        canActivate: [permissionGuard],
        data: { permission: 'REFUND' }
      },
      {
        path: 'ledger',
        loadComponent: () =>
          import('./income-ledger/income-ledger')
            .then(m => m.IncomeLedger),
        canActivate: [permissionGuard],
        data: { permission: 'LEDGER' }
      },
      {
        path: 'expense',
        loadComponent: () =>
          import('./expense-list/expense-list')
            .then(m => m.ExpenseList),
        canActivate: [permissionGuard],
        data: { permission: 'EXPENSES' }
      },
      {
        path: 'studioProfileUpdate',
        loadComponent: () =>
          import('./studio-profile-update/studio-profile-update')
            .then(m => m.StudioProfileUpdate),
        canActivate: [permissionGuard],
        data: { permission: 'STUDIO_SETTINGS' }
      },
      {
        path: 'priceSetup',
        loadComponent: () =>
          import('./price-setup/price-setup')
            .then(m => m.PriceSetup),
        canActivate: [permissionGuard],
        data: { permission: 'STUDIO_SETTINGS' }
      },
      {
        path: 'plan',
        loadComponent: () =>
          import('./pricing-plan/pricing-plan')
            .then(m => m.PricingPlan),
        canActivate: [permissionGuard],
        data: { permission: 'SUBSCRIPTION_PLANS' }
      },
      {
        path: 'coupons',
        loadComponent: () =>
          import('./coupons/coupons')
            .then(m => m.Coupons),
        canActivate: [permissionGuard],
        data: { permission: 'COUPONS' }
      },
      {
        path: 'albumPrice',
        loadComponent: () =>
          import('./album-pricing/album-pricing')
            .then(m => m.AlbumPricingComponent),
        canActivate: [permissionGuard],
        data: { permission: 'STUDIO_SETTINGS' }
      },
      {
        path: 'checkout',
        loadComponent: () =>
          import('./checkout/checkout')
            .then(m => m.Checkout),
        canActivate: [permissionGuard],
        data: { permission: 'CHECKOUT' }
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      }
    ]
  }
];