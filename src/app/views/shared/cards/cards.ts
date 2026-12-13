import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';

export interface DashboardCard {
  label: string;
  count: string | number;
  icon: string;
  color?: string;
}

@Component({
  imports: [CommonModule],
  selector: 'app-cards',
  styleUrl: './cards.scss',
  templateUrl: './cards.html',
})
export class Cards implements OnInit {
    @Input() cards: DashboardCard[] = [];

    ngOnInit(): void {
      console.log(this.cards)
    }
}
