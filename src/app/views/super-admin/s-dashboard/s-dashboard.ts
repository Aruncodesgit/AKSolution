import { Component } from '@angular/core';
import { WelcomeNote } from '../../welcome-note/welcome-note';
import { Cards } from '../../shared/cards/cards';

@Component({
  imports: [WelcomeNote, Cards],
  selector: 'app-s-dashboard',
  styleUrl: './s-dashboard.scss',
  templateUrl: './s-dashboard.html',
})
export class SDashboard {
  dashboardCards: any[] = [
  {
    label: 'Total Studios',
    count: 110,
    icon: 'bi bi-camera',
    color: '#eee5ff'
  },
  {
    label: 'Active Studios',
    count: 95,
    icon: 'bi bi-check-circle',
    color: '#e2f8ed'
  },
  {
    label: 'Total Revenue',
    count: '₹85,000',
    icon: 'bi bi-wallet2',
    color: '#fff0dc'
  },
  {
    label: 'Expired Studios',
    count: 5,
    icon: 'bi bi-exclamation-circle',
    color: '#ffe5eb'
  }
];
}
