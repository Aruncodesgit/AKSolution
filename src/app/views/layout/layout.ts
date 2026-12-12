import { Component } from '@angular/core'; 
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';  
import { Header } from '../shared/header/header';
import { Sidenav } from '../shared/sidenav/sidenav'; 
import { LanguageService } from '../../core/services/language.service';

@Component({
  imports: [CommonModule, RouterModule, Sidenav, Header],
  selector: 'app-layout'
  ,
  styleUrl: './layout.scss',
  templateUrl: './layout.html',
})
export class Layout {
  isSidebarCollapsed = false;
  isMobileDrawerOpen = false;
  constructor(private languageService: LanguageService) {}

  ngOnInit() {
  const language = localStorage.getItem('language') || 'en';

  this.languageService.loadLanguage(language);
}
  toggleSidebar() {

    if (window.innerWidth <= 767) {
      this.isMobileDrawerOpen = !this.isMobileDrawerOpen;
    } else {
      this.isSidebarCollapsed = !this.isSidebarCollapsed;
    }

  }

  closeMobileDrawer() {
    this.isMobileDrawerOpen = false;
  }
}
