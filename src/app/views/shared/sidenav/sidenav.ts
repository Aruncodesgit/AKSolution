import { Component, OnInit } from '@angular/core'; 
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef } from '@angular/core';
import { LanguageService } from '../../../services/language.service';
import { RouterLink, RouterLinkActive } from '@angular/router';
@Component({
  imports: [CommonModule ,  RouterLink,
    RouterLinkActive],
  selector: 'app-sidenav',
  styleUrl: './sidenav.scss',
  templateUrl: './sidenav.html',
})
export class Sidenav implements OnInit {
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

  getlanguage() {
    this.languageService.language$.subscribe(() => {
      this.sideNavigationLabels = this.languageService.getSideNavigationSection('side_navigation');
     this.cdr.markForCheck();
    });
  }
}
