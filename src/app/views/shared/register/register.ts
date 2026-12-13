import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MaterialFormModule } from '../../../material/material';
import { RouterLink } from '@angular/router';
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

  constructor(private studioService: StudioService) {}

  

  onRegister() { 
    this.studioService.registerStudio(this.registerData)
  .subscribe({
    next: (response) => {
      console.log('Registration successful', response);
    },
    error: (error) => {
      console.error('Registration failed', error);
    }
  }); 
  }
}
