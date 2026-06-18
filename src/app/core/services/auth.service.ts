import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private http   = inject(HttpClient);
  private router = inject(Router);

  private apiUrl = 'http://localhost:3000';

  // BehaviorSubject holds current user — null means not logged in
  private currentUserSubject = new BehaviorSubject<User | null>(
    this.getUserFromStorage()
  );

  // Public observable any component can subscribe to
  currentUser$ = this.currentUserSubject.asObservable();

  // ── Helpers ──────────────────────────────────────────
  private getUserFromStorage(): User | null {
    const data = localStorage.getItem('currentUser');
    return data ? JSON.parse(data) : null;
  }

  get currentUser(): User | null {
    return this.currentUserSubject.value;
  }

  get isLoggedIn(): boolean {
    return !!this.currentUserSubject.value;
  }

  // ── Auth Methods ──────────────────────────────────────
  login(email: string, password: string): Observable<User[]> {
    return this.http
      .get<User[]>(`${this.apiUrl}/users?email=${email}&password=${password}`)
      .pipe(
        tap(users => {
          if (users.length > 0) {
            const user = users[0];
            // Store user & fake token in localStorage
            localStorage.setItem('currentUser', JSON.stringify(user));
            localStorage.setItem('token', 'fake-jwt-token-' + user.id);
            this.currentUserSubject.next(user);
          }
        })
      );
  }

  signup(name: string, email: string, password: string): Observable<User> {
    return this.http
      .post<User>(`${this.apiUrl}/users`, { name, email, password })
      .pipe(
        tap(user => {
          localStorage.setItem('currentUser', JSON.stringify(user));
          localStorage.setItem('token', 'fake-jwt-token-' + user.id);
          this.currentUserSubject.next(user);
        })
      );
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('token');
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }
}
