import { ChangeDetectorRef, Component, EventEmitter, inject, Output } from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';
import { SocketService } from '../../../core/services/socket.service';
import { SubscriptionReminderService } from '../../../core/services/subscription-reminder.service';
@Component({
  imports: [],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})
export class Header {
  socketService = inject(SocketService);
  private subscriptionReminderService = inject(SubscriptionReminderService);
  selectedLanguage = 'en';
  @Output() toggleSidebar = new EventEmitter<void>();
  userDropdownLabels: any = {};
  showNotifications = false;
  notificationCount = 0;
  subscriptionNotification: any = null;

  toggleNotifications() {
    this.showNotifications = !this.showNotifications;
  }
  constructor(private languageService: LanguageService, private cdr: ChangeDetectorRef,
    private authService: AuthService, private router: Router) { }
  ngOnInit() {
    this.getlanguage();
    this.selectedLanguage = localStorage.getItem('language') || 'en';
     this.loadSubscriptionReminder();
  }
  changeLanguage(language: string) {
    this.selectedLanguage = language;
    this.languageService.loadLanguage(language);
  }

  loadSubscriptionReminder() {
  this.subscriptionReminderService.getSubscriptionReminder().subscribe({
    next: (response: any) => {
      this.subscriptionNotification = response.notification;
      this.notificationCount = response.notification ? 1 : 0;
      this.cdr.markForCheck();
    },
    error: (error) => {
      console.error('Subscription reminder loading failed:', error);
    }
  });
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
