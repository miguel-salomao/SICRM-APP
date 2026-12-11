import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, map, of, shareReplay, tap } from 'rxjs';
import { CurrentUser } from '../interfaces/currentUser-dtos';
import { AuthResponse } from '../interfaces/authResponse-dtos';
import { MenuItem } from '../interfaces/menuItem-dtos';
import { LoginRequest, RegisterRequest } from '../interfaces/user-dtos';


@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private refreshInFlight$: Observable<boolean> | null = null;

  readonly accessToken = signal<string | null>(null);
  readonly currentUser = signal<CurrentUser | null>(null);

  readonly menus = computed<MenuItem[]>(() => {
    const roles = new Set(
      (this.currentUser()?.roles ?? []).map((r) =>
        r.startsWith('ROLE_') ? r : `ROLE_${r}`
      )
    );
    const items: MenuItem[] = [];

    if (roles.has('ROLE_ADMIN')) {
      items.push({ label: 'Admin', link: '/admin' });
    }
    if (roles.has('ROLE_SELLER')) {
      items.push({ label: 'Vendas', link: '/seller' });
    }

    return items;
  });


  login(req: LoginRequest): Observable<CurrentUser> {
    return this.http
      .post<AuthResponse>('/api/auth/login', req, { withCredentials: true })
      .pipe(
        tap((res) => this.setSession(res)),
        map((res) => res.user)
      );
  }


  register(req: RegisterRequest): Observable<unknown> {
    return this.http.post('/api/auth/register', req);
  }


  ensureSession(): Observable<boolean> {
    if (this.accessToken() && this.currentUser()) {
      return of(true);
    }

    if (!this.refreshInFlight$) {
      this.refreshInFlight$ = this.http
        .post<AuthResponse>('/api/auth/refresh', {}, { withCredentials: true })
        .pipe(
          tap((res) => this.setSession(res)),
          map(() => true),
          catchError(() => {
            this.clearSession();
            return of(false);
          }),
          finalize(() => {
            this.refreshInFlight$ = null;
          }),
          shareReplay({ bufferSize: 1, refCount: true })
        );
    }

    return this.refreshInFlight$;
  }

  logout(): Observable<void> {
    return this.http.post<void>('/api/auth/logout', {}, { withCredentials: true }).pipe(
      catchError(() => of(void 0)),
      finalize(() => this.clearSession())
    );
  }

  private setSession(res: AuthResponse): void {
    this.accessToken.set(res.accessToken);
    this.currentUser.set(res.user);
  }

  clearSession(): void {
    this.accessToken.set(null);
    this.currentUser.set(null);
  }
}
