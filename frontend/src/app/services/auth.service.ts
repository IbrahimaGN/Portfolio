import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiResponse } from '../core/models/portfolio.models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  private tokenKey = 'portfolio_jwt_token';
  private userKey = 'portfolio_user';

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.hasToken());
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  private currentUserSubject = new BehaviorSubject<any>(this.getStoredUser());
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {}

  // Un jeton n'est valable que s'il existe et n'est pas expiré (champ "exp" du JWT)
  private hasToken(): boolean {
    const token = localStorage.getItem(this.tokenKey);
    if (!token) {
      return false;
    }
    try {
      const charge = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const { exp } = JSON.parse(atob(charge));
      if (typeof exp === 'number' && exp * 1000 <= Date.now()) {
        localStorage.removeItem(this.tokenKey);
        localStorage.removeItem(this.userKey);
        return false;
      }
      return true;
    } catch {
      // Jeton illisible : on le considère comme invalide
      localStorage.removeItem(this.tokenKey);
      return false;
    }
  }

  private getStoredUser(): any {
    const user = localStorage.getItem(this.userKey);
    if (!user) {
      return null;
    }
    try {
      return JSON.parse(user);
    } catch {
      localStorage.removeItem(this.userKey);
      return null;
    }
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  login(credentials: { email: string; password: string }): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/login`, credentials).pipe(
      tap(res => {
        if (res.success && res.token) {
          localStorage.setItem(this.tokenKey, res.token);
          if (res.user) {
            localStorage.setItem(this.userKey, JSON.stringify(res.user));
            this.currentUserSubject.next(res.user);
          }
          this.isAuthenticatedSubject.next(true);
        }
      })
    );
  }

  // PUT /api/auth/change-password (route protégée : le jeton est ajouté par l'intercepteur)
  changePassword(data: { currentPassword: string; newPassword: string }): Observable<ApiResponse<null>> {
    return this.http.put<ApiResponse<null>>(`${this.apiUrl}/change-password`, data);
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.isAuthenticatedSubject.next(false);
    this.currentUserSubject.next(null);
  }

  isLoggedIn(): boolean {
    return this.hasToken();
  }
}
