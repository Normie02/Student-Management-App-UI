import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoginRequest, LoginResponse, StudentSignUpRequest } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private baseUrl = environment.apiBaseUrl;

  userName = signal<string>(localStorage.getItem('user_name') || 'User');

  login(credentials: LoginRequest) {
    return this.http.post<LoginResponse>(`${this.baseUrl}/login`, credentials).pipe(
      tap((res) => {
        localStorage.setItem('jwt_token', res.message);
        localStorage.setItem('user_name', res.name || credentials.emailOrPhoneNo);
        this.userName.set(res.name || credentials.emailOrPhoneNo);
      })
    );
  }

  signUp(payload: StudentSignUpRequest) {
    return this.http.post(`${this.baseUrl}/student/signup`, payload);
  }

  logout() {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('user_name');
    this.userName.set('User');
    this.router.navigate(['/login']);
  }
}
