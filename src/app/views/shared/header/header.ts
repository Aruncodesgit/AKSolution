import { ChangeDetectorRef, Component, EventEmitter, inject, Output } from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';
import { SocketService } from '../../../core/services/socket.service';
@Component({
  imports: [],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})
export class Header {
  socketService = inject(SocketService);
  authServiceData = inject(AuthService);
  selectedLanguage = 'en';
  @Output() toggleSidebar = new EventEmitter<void>();
  userDropdownLabels: any = {};
  constructor(private languageService: LanguageService, private cdr: ChangeDetectorRef,
    private authService: AuthService, private router: Router) { }
  ngOnInit() {
    this.getlanguage();
    this.selectedLanguage = localStorage.getItem('language') || 'en';
    console.log(this.authServiceData)
  }
  changeLanguage(language: string) {
    this.selectedLanguage = language;
    this.languageService.loadLanguage(language);
  }

  getlanguage() {
    this.languageService.language$.subscribe(() => {
      this.userDropdownLabels = this.languageService.getHeaderSection('header');
      this.cdr.markForCheck();
    });
  }

  logout() {
    this.authService.logout().subscribe({
      next: () => {
        this.authService.clearAuthData();
        this.router.navigate(['/login']);
      },
      error: (error) => {
        console.error('Logout failed:', error);
      }
    });
  }
}
