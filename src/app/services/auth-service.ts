import { inject, Service, signal } from '@angular/core';
import { environment } from '../../environments/environment.development';
import { GetUserResponse, LoginRequest, RegisterRequest } from '../interfaces/user-dtos';
import { HttpClient } from '@angular/common/http';
import { catchError, finalize, Observable, switchMap, tap, throwError } from 'rxjs';

@Service()
export class AuthService {

    private endPoint = `${environment.apiUrl}/auth`
    public currentUser = signal<GetUserResponse | null>(null)
    private http = inject(HttpClient)

    register(request: RegisterRequest): Observable<void> {
        return this.http.post<void>(`${this.endPoint}/register`, request)
    }

    loadCurrentUser(): Observable<GetUserResponse> {
        return this.http.get<GetUserResponse>(`${this.endPoint}/me`)
            .pipe(
                tap(user => {
                    this.currentUser.set(user)
                }),
                catchError((error) => {
                    console.log("error from authservice")
                    this.currentUser.set(null)
                    return throwError(() => error)
                })
            )
    }

    login(credentials: { email: string; password: string }): Observable<GetUserResponse> {
        return this.http.post<{ token: string; refreshToken: string }>(
            `${this.endPoint}/login`,
            credentials
        ).pipe(
            tap((res) => localStorage.setItem('token', res.token)),
            switchMap(() => this.loadCurrentUser()) // Atualiza o signal currentUser automaticamente
        );
    }

    // auth-service.ts
    logout(): Observable<void> {
        const refreshToken = localStorage.getItem('refreshToken');
        return this.http.post<void>(`${this.endPoint}/logout`, { refreshToken }).pipe(
            finalize(() => {
                localStorage.removeItem('token');
                localStorage.removeItem('refreshToken');
                this.currentUser.set(null);
            })
        );
    }



}
