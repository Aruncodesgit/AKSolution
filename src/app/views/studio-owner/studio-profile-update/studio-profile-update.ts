import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { StudioService } from '../../../core/services/studio.service';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import {
  SuccessDialog,
  SuccessDialogData
} from '../../shared/success-dialog/success-dialog';
import { Router } from '@angular/router';
@Component({
  imports: [CommonModule, ReactiveFormsModule, FormsModule, SuccessDialog],
  selector: 'app-studio-profile-update',
  styleUrl: './studio-profile-update.scss',
  templateUrl: './studio-profile-update.html',
})
export class StudioProfileUpdate {
  private fb = inject(FormBuilder);
  authServiceData = inject(AuthService);
  private studioService = inject(StudioService);
  showSuccessDialog = signal(false);
  useStudioNumber = signal(true);
  private router = inject(Router)
  profileForm = this.fb.group({

    // Owner details
    name: ['', Validators.required], 

    // Studio details
    studioName: ['', Validators.required],
    studioCode: [{ value: '', disabled: true }],
    studioEmail: [''],
    phone: ['', Validators.required],
    whatsappNumber: [''],
    address: [''],
    city: [''],
    state: [''],
    pincode: ['']

  });

  successData: SuccessDialogData = {
    title: '',
    message: '',
    description: '',
  };

  constructor() { }
  ngOnInit(): void {
    this.loadProfileData();
    this.profileForm.get('phone')?.valueChanges.subscribe(value => {
      if (this.useStudioNumber()) {
        this.profileForm.patchValue({
          whatsappNumber: value || ''
        }, { emitEvent: false });
      }
    });
  }


  // Populate existing profile details
  loadProfileData(): void {

    const user = this.authServiceData.currentUser();
    const studio = this.authServiceData.currentStudio();
    console.log(studio)
    if (!user || !studio) return;

    this.profileForm.patchValue({

      // Owner
      name: user.name || '', 

      // Studio
      studioName: studio.studioName || '',
      studioCode: studio.studioCode || '',
      studioEmail: studio.email || '',
      phone: studio.phone || '',
      whatsappNumber: studio.whatsappNumber || '',
      address: studio.address || '',
      city: studio.city || '',
      state: studio.state || '',
      pincode: studio.pincode || ''

    });
  }

  onStudioNumberToggle(checked: boolean): void {
    this.useStudioNumber.set(checked);

    if (checked) {
      this.profileForm.patchValue({
        whatsappNumber: this.profileForm.get('phone')?.value || ''
      });
    }
  }

  saveProfile(): void {

    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    const formData = this.profileForm.getRawValue();

    const payload = {
      name: formData.name, 

      studioName: formData.studioName,
      email: formData.studioEmail,
      phone: formData.phone,
      whatsappNumber: formData.whatsappNumber,
      address: formData.address,
      city: formData.city,
      state: formData.state,
      pincode: formData.pincode
    };

    this.studioService.updateProfile(payload).subscribe({
      next: (response: any) => {
        console.log(response)
        if (response.success) {

          this.authServiceData.currentUser.set(response.data.user);
          this.authServiceData.currentStudio.set(response.data.studio);

          this.successData = {
            title: 'Profile Updated!',
            message: 'Your studio profile has been updated successfully.',
            description: 'Your latest business information is now saved.',
          };

          this.showSuccessDialog.set(true);
          setTimeout(() => {
            this.router.navigate(['studio-owner/dashboard'])
          }, 1000);
        }

      },
      error: (error) => {
        console.error('Profile update failed:', error);
        alert(error.error?.message || 'Failed to update profile');
      }
    });

  }

  closeSuccessDialog(): void {
    this.showSuccessDialog.set(false);
  }
}
