import { Routes } from '@angular/router';
import { Layout } from '../layout/layout';

export const SUPER_ADMIN_ROUTES: Routes = [
  {
    path: '',
    component: Layout,
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./s-dashboard/s-dashboard')
            .then(m => m.SDashboard)
      },
      {
        path: 'studioLists',
        loadComponent: () =>
          import('./studio-lists/studio-lists')
            .then(m => m.StudioLists)
      },
       {
        path: 'planLists',
        loadComponent: () =>
          import('./create-plan/create-plan')
            .then(m => m.CreatePlan)
      },
      {
        path: 'transactions',
        loadComponent: () =>
          import('./payments-transactions/payments-transactions')
            .then(m => m.PaymentsTransactions)
      },
      {
        path: 'subscription-list',
        loadComponent: () =>
          import('./subscription-list/subscription-list')
            .then(m => m.SubscriptionList)
      },
      {
        path: 'coupons-list',
        loadComponent: () =>
          import('./coupons-list/coupons-list')
            .then(m => m.CouponsList)
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      }
    ]
  }
];