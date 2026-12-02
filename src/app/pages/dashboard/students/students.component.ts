import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AcademicService } from '../../../services/academic.service';
import { extractApiError } from '../../../utils/error.util';

@Component({
  selector: 'app-students',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div class="mb-5">
        <h3 class="text-lg font-bold text-slate-800">Register New Student</h3>
        <p class="text-sm text-slate-500">Create a complete academic profile in the student directory.</p>
      </div>

      <form [formGroup]="studentForm" (ngSubmit)="onSubmit()" class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <input type="text" formControlName="firstName" placeholder="First Name"
                 class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
          @if (isInvalid('firstName')) {
            <span class="text-xs text-red-500 mt-1 block">First name is required</span>
          }
        </div>

        <div>
          <input type="text" formControlName="lastName" placeholder="Last Name"
                 class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
          @if (isInvalid('lastName')) {
            <span class="text-xs text-red-500 mt-1 block">Last name is required</span>
          }
        </div>

        <div>
          <input type="email" formControlName="email" placeholder="Email (must be unique)"
                 class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
          @if (isInvalid('email')) {
            <span class="text-xs text-red-500 mt-1 block">Enter a valid unique email</span>
          }
        </div>

        <div>
          <input type="text" formControlName="enrollmentId" placeholder="Enrollment ID (e.g. 2026CSE001)"
                 class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
          @if (isInvalid('enrollmentId')) {
            <span class="text-xs text-red-500 mt-1 block">Enrollment ID is required</span>
          }
        </div>

        <div>
          <input type="text" formControlName="phoneNo" placeholder="10-digit Phone"
                 class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
          @if (isInvalid('phoneNo')) {
            <span class="text-xs text-red-500 mt-1 block">Must be exactly 10 digits</span>
          }
        </div>

        <div>
          <input type="password" formControlName="password" placeholder="Password (8-12 chars)"
                 class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
          @if (isInvalid('password')) {
            <span class="text-xs text-red-500 mt-1 block">Password must be 8–12 characters</span>
          }
        </div>

        <div>
          <input type="text" formControlName="department" placeholder="Department (e.g. CSE)"
                 class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
          @if (isInvalid('department')) {
            <span class="text-xs text-red-500 mt-1 block">Department is required</span>
          }
        </div>

        <div>
          <input type="number" formControlName="currentYear" placeholder="Current Year (1-5)"
                 class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
          @if (isInvalid('currentYear')) {
            <span class="text-xs text-red-500 mt-1 block">Year must be between 1 and 5</span>
          }
        </div>

        <div>
          <input type="date" formControlName="dob"
                 class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-600">
          @if (isInvalid('dob')) {
            <span class="text-xs text-red-500 mt-1 block">Date of birth is required</span>
          }
        </div>

        <div>
          <input type="text" formControlName="emergencyContact" placeholder="Emergency Contact"
                 class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
          @if (isInvalid('emergencyContact')) {
            <span class="text-xs text-red-500 mt-1 block">Emergency contact is required</span>
          }
        </div>

        <div class="md:col-span-3 flex justify-end mt-2">
          <button type="submit" [disabled]="submitting()"
                  class="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-2 px-6 rounded-lg transition-colors">
            {{ submitting() ? 'Registering...' : 'Register Student' }}
          </button>
        </div>
      </form>

      @if (feedbackMessage()) {
        <div class="mt-4 p-3 rounded-lg text-sm font-medium"
             [class.bg-green-50]="!isError()" [class.text-green-700]="!isError()"
             [class.bg-red-50]="isError()" [class.text-red-600]="isError()">
          {{ feedbackMessage() }}
        </div>
      }
    </div>
  `,
})
export class StudentsComponent {
  private fb = inject(FormBuilder);
  private academicService = inject(AcademicService);

  submitting = signal(false);
  feedbackMessage = signal('');
  isError = signal(false);

  studentForm = this.fb.nonNullable.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    enrollmentId: ['', Validators.required],
    phoneNo: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(12)]],
    department: ['', Validators.required],
    currentYear: [1, [Validators.required, Validators.min(1), Validators.max(5)]],
    dob: ['', Validators.required],
    emergencyContact: ['', Validators.required],
  });

  isInvalid(controlName: string): boolean {
    const control = this.studentForm.get(controlName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  onSubmit() {
    if (this.studentForm.invalid) {
      this.studentForm.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.feedbackMessage.set('');

    this.academicService.createStudent(this.studentForm.getRawValue()).subscribe({
      next: (res) => {
        this.submitting.set(false);
        this.isError.set(false);
        this.feedbackMessage.set(`Success: ${res.message} (ID: ${res.enrollmentId})`);
        this.studentForm.reset({ currentYear: 1 });
      },
      error: (err) => {
        this.submitting.set(false);
        this.isError.set(true);
        this.feedbackMessage.set(extractApiError(err, 'Failed to register student.'));
      },
    });
  }
}
