import { Component, inject, OnInit } from '@angular/core';
import { Cards } from '../../shared/cards/cards';
import { WelcomeNote } from '../../welcome-note/welcome-note';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';

@Component({
  imports: [CommonModule, WelcomeNote, Cards],
  selector: 'app-o-dashboard',
  styleUrl: './o-dashboard.scss',
  templateUrl: './o-dashboard.html',
})
export class ODashboard implements OnInit {
  authServiceData = inject(AuthService);
  planType = 'TRIAL';
  progressPercent = 10;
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

  constructor(private router: Router) { }

  ngOnInit(): void {
    this.getTrialProgress()
  }


  getRemainingDays(endDate: string | null | undefined): number {

    if (!endDate) return 0;

    const today = new Date();
    const trialEnd = new Date(endDate);

    today.setHours(0, 0, 0, 0);
    trialEnd.setHours(0, 0, 0, 0);

    const difference = trialEnd.getTime() - today.getTime();

    return Math.max(
      0,
      Math.ceil(difference / (1000 * 60 * 60 * 24))
    );
  }


  getTrialProgress(): void {

    const studio = this.authServiceData.currentStudio();

    if (!studio?.trialStartDate || !studio?.trialEndDate) {
      this.progressPercent = 0;
      return;
    }

    const start = new Date(studio.trialStartDate);
    const end = new Date(studio.trialEndDate);
    const today = new Date();

    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    const totalDays = end.getTime() - start.getTime();
    const remainingDays = end.getTime() - today.getTime();

    if (totalDays <= 0) {
      this.progressPercent = 0;
      return;
    }

    this.progressPercent = Math.min(
      100,
      Math.max(0, Math.round((remainingDays / totalDays) * 100))
    );
  }

  upgradePlan() {
    this.router.navigate(['/studio-owner/plan'])
  }

}
