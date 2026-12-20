import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MaterialFormModule } from '../../../material/material';
import { Router, RouterLink } from '@angular/router';
import { StudioService } from '../../../core/services/studio.service';
import { AuthService } from '../../../core/services/auth.service';
@Component({
  imports: [CommonModule, FormsModule, MaterialFormModule, RouterLink],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {
  showPassword = false;
  errorMessage = '';

  registerData = {
    studioName: '',
    email: '',
    password: ''
  };

  constructor(
    private studioService: StudioService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  onLogin() {
    this.errorMessage = '';

    this.studioService.login(this.registerData).subscribe({
      next: (response: any) => {
        console.log('Login successful', response);

        this.authService.setAuthData(response.data);
        if (response.data.studio?.isProfileCompleted === false) {
          this.router.navigate(['/studio-owner/studioProfileUpdate']);
        } else {
          this.router.navigate(['/studio-owner/dashboard']);
        }
      },
      error: (error) => {
        this.errorMessage = error?.error?.message || 'Unable to login. Please try again.';
        console.log(this.errorMessage)
         this.cdr.detectChanges()
        console.error('Login failed', error);
      }
    });
  }
}
