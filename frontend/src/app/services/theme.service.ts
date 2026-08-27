import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private storageKey = 'portfolio-theme';
  private isDarkSubject = new BehaviorSubject<boolean>(true);
  public isDark$ = this.isDarkSubject.asObservable();

  constructor() {
    this.initTheme();
  }

  initTheme(): void {
    const saved = localStorage.getItem(this.storageKey);
    if (saved === 'light') {
      document.documentElement.classList.remove('dark');
      this.isDarkSubject.next(false);
    } else {
      document.documentElement.classList.add('dark');
      this.isDarkSubject.next(true);
    }
  }

  toggle(): void {
    const currentlyDark = document.documentElement.classList.contains('dark');
    if (currentlyDark) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem(this.storageKey, 'light');
      this.isDarkSubject.next(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem(this.storageKey, 'dark');
      this.isDarkSubject.next(true);
    }
  }

  isDark(): boolean {
    return this.isDarkSubject.value;
  }
}
