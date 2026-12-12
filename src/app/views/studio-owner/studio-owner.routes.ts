import { Routes } from '@angular/router';
import { Layout } from '../layout/layout';
import { authGuard } from '../../core/guards/auth.guard';

export const STUDIO_OWNER_ROUTES: Routes = [
  {
    path: '',
    component: Layout,
    children: [
      {
        path: 'dashboard',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./o-dashboard/o-dashboard')
            .then(m => m.ODashboard)
      }, 
       {
        path: 'allbills',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./all-bills/all-bills')
            .then(m => m.AllBills)
      },
      {
        path: 'createbill',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./create-bill/create-bill')
            .then(m => m.CreateBill)
      },
      {
        path: 'eventBooking',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./event-booking/event-booking')
            .then(m => m.EventBooking)
      },
      {
        path: 'eventList',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./event-lists/event-lists')
            .then(m => m.EventLists)
      },
       {
        path: 'priceSetup',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./price-setup/price-setup')
            .then(m => m.PriceSetup)
      },
       {
        path: 'plan',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./pricing-plan/pricing-plan')
            .then(m => m.PricingPlan)
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      }
    ]
  }
];