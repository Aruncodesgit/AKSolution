import { ChangeDetectorRef, Component, EventEmitter, Output } from '@angular/core';  
import { LanguageService } from '../../../core/services/language.service';
@Component({
  imports: [],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})
export class Header {
  selectedLanguage = 'en';
  @Output() toggleSidebar = new EventEmitter<void>();
  userDropdownLabels: any = {};
  constructor(private languageService: LanguageService,  private cdr: ChangeDetectorRef) { }
  ngOnInit() {
    this.getlanguage();
    this.selectedLanguage =  localStorage.getItem('language') || 'en';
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
}
