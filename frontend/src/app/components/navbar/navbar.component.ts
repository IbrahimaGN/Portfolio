import { Component, OnInit } from '@angular/core';
import { ThemeService } from '../../services/theme.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent implements OnInit {
  isMenuOpen = false;
  isDark = true;
  isLoggedIn = false;

  constructor(
    public themeService: ThemeService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.themeService.isDark$.subscribe(dark => this.isDark = dark);
    this.authService.isAuthenticated$.subscribe(auth => this.isLoggedIn = auth);
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu(): void {
    this.isMenuOpen = false;
  }

  toggleTheme(): void {
    this.themeService.toggle();
  }
}
