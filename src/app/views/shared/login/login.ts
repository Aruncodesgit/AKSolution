import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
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
   registerData = {
    studioName: '',
    email: '',
    password: ''
  };
  constructor(private studioService: StudioService, private authService : AuthService,  private router : Router) {}

  onLogin() {
  this.studioService.login(this.registerData).subscribe({
    next: (response: any) => {

      console.log('Login successful', response);

      this.authService.setAuthData(response.data);

      this.router.navigate(['/studio-owner/dashboard']);
    },
    error: (error) => {
      console.error('Login failed', error);
    }
  });
} 
}
