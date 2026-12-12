import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MaterialFormModule } from '../../../material/material';
import { RouterLink } from '@angular/router';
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

  onLogin() {
    console.log('Registration details:', this.registerData);

    // Connect your registration API here later.
  }
}
