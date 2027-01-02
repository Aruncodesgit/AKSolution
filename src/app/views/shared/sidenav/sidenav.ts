import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LanguageService } from '../../../core/services/language.service';
import { AuthService } from '../../../core/services/auth.service';
@Component({
  imports: [CommonModule, RouterLink,
    RouterLinkActive],
  selector: 'app-sidenav',
  styleUrl: './sidenav.scss',
  templateUrl: './sidenav.html',
})
export class Sidenav implements OnInit {
   private authServiceData = inject(AuthService);

  companylabel: any = {};
  menuLabels: any = {};
  sideNavigationLabels: any = {};

  // Logged-in user roles
  get isSuperAdmin(): boolean {
    return this.authServiceData.currentUser()?.role === 'SUPER_ADMIN';
  }

  get isStudioUser(): boolean {
    const role = this.authServiceData.currentUser()?.role;

    return role === 'STUDIO_OWNER' || role === 'EMPLOYEE';
  }

  // Permission checking
  hasPermission(permission: string): boolean {

    const user = this.authServiceData.currentUser();

    if (!user) return false;

    // Super Admin access
    if (user.role === 'SUPER_ADMIN') {
      return true;
    }

    // Studio Owner access
    if (user.role === 'STUDIO_OWNER') {
      return true;
    }

    // Employee access
    if (user.role === 'EMPLOYEE') {
      return user.permissions?.includes(permission) ?? false;
    }

    return false;
  }

  constructor(
    private languageService: LanguageService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.getlanguage();
  }

  getlanguage(): void {

    this.languageService.language$.subscribe(() => {

      this.sideNavigationLabels =
        this.languageService.getSideNavigationSection('side_navigation');

      this.cdr.markForCheck();

    });
  }
}
