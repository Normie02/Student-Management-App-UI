import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { extractApiError } from '../../utils/error.util';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="bg-slate-50 min-h-screen flex items-center justify-center p-4">
      <div class="max-w-md w-full bg-white rounded-xl shadow-lg p-8 border border-slate-100">
        <div class="text-center mb-6">
          <h1 class="text-2xl font-bold text-slate-800">Student Management Portal</h1>
          <p class="text-slate-500 mt-1">
            {{ isSignUpMode() ? 'Create a new student account' : 'Sign in to your account' }}
          </p>
        </div>

        @if (!isSignUpMode()) {
          <form [formGroup]="loginForm" (ngSubmit)="onLogin()" class="space-y-5">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Email or Phone Number</label>
              <input type="text" formControlName="emailOrPhoneNo" placeholder="you@example.com"
                     class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all">
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input type="password" formControlName="passWord" placeholder="••••••••"
                     class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all">
            </div>

            @if (errorMessage()) {
              <div class="p-3 rounded-lg bg-red-50 text-red-600 text-sm text-center font-medium">
                {{ errorMessage() }}
              </div>
            }
            @if (successMessage()) {
              <div class="p-3 rounded-lg bg-green-50 text-green-700 text-sm text-center font-medium">
                {{ successMessage() }}
              </div>
            }

            <button type="submit" [disabled]="loading() || loginForm.invalid"
                    class="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg transition-colors flex justify-center items-center">
              <span>{{ loading() ? 'Authenticating...' : 'Sign In' }}</span>
              @if (loading()) {
                <svg class="animate-spin ml-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              }
            </button>
          </form>
        } @else {
          <form [formGroup]="signUpForm" (ngSubmit)="onSignUp()" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
              <input type="text" formControlName="name" placeholder="Sai Prem Kumar"
                     class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input type="email" formControlName="email" placeholder="student@example.com"
                     class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">10-Digit Phone</label>
              <input type="text" formControlName="phoneNo" placeholder="9876543210"
                     class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input type="password" formControlName="password" placeholder="Min 6 characters"
                     class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
            </div>

            @if (errorMessage()) {
              <div class="p-3 rounded-lg bg-red-50 text-red-600 text-sm text-center font-medium">
                {{ errorMessage() }}
              </div>
            }

            <button type="submit" [disabled]="loading() || signUpForm.invalid"
                    class="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg transition-colors">
              {{ loading() ? 'Creating Account...' : 'Sign Up' }}
            </button>
          </form>
        }

        <div class="mt-6 text-center text-sm text-slate-500">
          <button type="button" (click)="toggleMode()" class="text-blue-600 hover:underline font-semibold">
            {{ isSignUpMode() ? 'Already have an account? Sign In' : 'New student? Create an account' }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  isSignUpMode = signal(false);
  loading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  loginForm = this.fb.nonNullable.group({
    emailOrPhoneNo: ['', Validators.required],
    passWord: ['', Validators.required],
  });

  signUpForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phoneNo: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  toggleMode() {
    this.isSignUpMode.update((v) => !v);
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  onLogin() {
    if (this.loginForm.invalid) return;
    this.loading.set(true);
    this.errorMessage.set('');

    this.authService.login(this.loginForm.getRawValue()).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/dashboard/students']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(extractApiError(err, 'Invalid credentials. Please try again.'));
      },
    });
  }

  onSignUp() {
    if (this.signUpForm.invalid) return;
    this.loading.set(true);
    this.errorMessage.set('');

    this.authService.signUp(this.signUpForm.getRawValue()).subscribe({
      next: () => {
        this.loading.set(false);
        this.isSignUpMode.set(false);
        this.successMessage.set('Account created! Please sign in.');
        this.signUpForm.reset();
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(extractApiError(err, 'Sign-up failed.'));
      },
    });
  }
}
