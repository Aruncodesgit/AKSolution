import { Component, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-subscription-status',
  styleUrl: './subscription-status.scss',
  templateUrl: './subscription-status.html',
})
export class SubscriptionStatus {
  authService = inject(AuthService); 
}
