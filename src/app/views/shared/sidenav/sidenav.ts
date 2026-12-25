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
  private authServiceData = inject(AuthService)
  companylabel: any = {};
  menuLabels: any = {};
  sideNavigationLabels: any = {};
  isSuperAdmin: boolean = false;
  isStudioOwner: boolean = true;
  isEmployee: boolean = false;
  constructor(private languageService: LanguageService, private cdr: ChangeDetectorRef) {

  }

  ngOnInit() {
    this.getlanguage();
  }

  hasPermission(permission: string): boolean {
    const user = this.authServiceData.currentUser();
    if (user?.role === 'STUDIO_OWNER') {
      return true;
    }

    return user?.permissions?.includes(permission) ?? false;
  }

  getlanguage() {
    this.languageService.language$.subscribe(() => {
      this.sideNavigationLabels = this.languageService.getSideNavigationSection('side_navigation');
      this.cdr.markForCheck();
    });
  }
}
