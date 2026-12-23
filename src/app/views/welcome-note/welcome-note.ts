import { Component, inject, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  imports: [CommonModule],
  selector: 'app-welcome-note',
  styleUrl: './welcome-note.scss',
  templateUrl: './welcome-note.html',
})
export class WelcomeNote implements OnInit {
  authServiceData = inject(AuthService);
  @Input() netOperatingBalance = 0;
  @Input() outstandingAmount = 0;
  @Input() resultType = ''
  ngOnInit(): void {



  }



}
