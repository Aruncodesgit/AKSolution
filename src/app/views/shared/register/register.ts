import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MaterialFormModule } from '../../../material/material';
import { Router, RouterLink } from '@angular/router';
import { StudioService } from '../../../core/services/studio.service';
@Component({
  imports: [CommonModule, FormsModule, MaterialFormModule , RouterLink],
  selector: 'app-register',
  styleUrl: './register.scss',
  templateUrl: './register.html',
})
export class Register {
  showPassword = false;
   registerData = {
    studioName: '',
    email: '',
    password: ''
  };
  errorMessage = '';
successMessage = '';

  constructor(private studioService: StudioService, private router: Router,  private cdr: ChangeDetectorRef) {}

  

  onRegister() { 
     this.errorMessage = '';
  this.successMessage = '';
    this.studioService.registerStudio(this.registerData)
  .subscribe({
    next: (response) => {
      console.log('Registration successful', response);
      if(response) { 
        this.successMessage = 'Registered successfully! Redirecting you to the login page...';
           this.registerData = {
          studioName: '',
          email: '',
          password: ''
        };
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000); 
         this.cdr.detectChanges()
      }
    },
    error: (error) => {
       this.errorMessage =
        error?.error?.message || 'Registration failed. Please try again.';
      console.error('Registration failed', error);
       this.cdr.detectChanges()
    }
  }); 
  }
}
