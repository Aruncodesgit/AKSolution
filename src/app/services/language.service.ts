import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LanguageService {

  private languageData = new BehaviorSubject<any>({});
  language$ = this.languageData.asObservable();

  constructor(private http: HttpClient) {}

  loadLanguage(language: string) { 
   this.http.get<any>(`assets/language/${language}.json`).subscribe({
      next: (data) => { 
        this.languageData.next(data); 
        localStorage.setItem('language', language); 
      },
      error: (error) => {
        console.error('Language loading failed:', error);
      }
    });
  } 
  
  getSideNavigationSection(value: string) {
    return this.languageData.value[value] || {};
  }

  getHeaderSection(value: string) {
    return this.languageData.value[value] || {};
  }
}




