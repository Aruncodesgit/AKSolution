import { Component } from '@angular/core';
import { Cards } from '../../shared/cards/cards';
import { WelcomeNote } from '../../welcome-note/welcome-note';
import { CommonModule } from '@angular/common';

@Component({
  imports: [CommonModule, WelcomeNote, Cards],
  selector: 'app-o-dashboard',
  styleUrl: './o-dashboard.scss',
  templateUrl: './o-dashboard.html',
})
export class ODashboard {
  planType = 'TRIAL';
  planName = 'Free Trial';
  daysRemaining = 7;
  totalDays = 10;
  progressPercent = 70;
  expiryDate = '22 Dec 2026';
  subscriptionMessage = 'Premium features unlocked';
  dashboardCards: any[] = [
    {
      label: 'Monthly Revenue',
      count: '₹48,500',
      icon: 'bi bi-wallet2',
      color: '#e2f8ed'
    },
    {
      label: 'Total Bookings',
      count: 24,
      icon: 'bi bi-calendar-check',
      color: '#eee5ff'
    },
    {
      label: 'Upcoming Events',
      count: 8,
      icon: 'bi bi-calendar-event',
      color: '#fff0dc'
    },
    {
      label: 'Pending Payments',
      count: '₹12,500',
      icon: 'bi bi-clock-history',
      color: '#ffe5eb'
    }
  ];
}
