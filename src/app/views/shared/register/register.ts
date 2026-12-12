import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MaterialFormModule } from '../../../material/material';
import { RouterLink } from '@angular/router';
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

  onRegister() {
    console.log('Registration details:', this.registerData);

    // Connect your registration API here later.
  }
}
