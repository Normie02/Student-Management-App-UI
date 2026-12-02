import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AcademicRecordItem, Enrollment } from '../../../models/api.models';
import { AcademicService } from '../../../services/academic.service';
import { extractApiError } from '../../../utils/error.util';

@Component({
  selector: 'app-enrollments',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="space-y-8">
      @if (bannerMessage()) {
        <div class="p-4 rounded-xl text-sm font-medium border"
             [class.bg-green-50]="!bannerError()" [class.text-green-700]="!bannerError()" [class.border-green-200]="!bannerError()"
             [class.bg-red-50]="bannerError()" [class.text-red-600]="bannerError()" [class.border-red-200]="bannerError()">
          {{ bannerMessage() }}
        </div>
      }

      <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 class="text-lg font-bold text-slate-800 mb-4">Enroll Student in Course</h3>
        <form [formGroup]="enrollForm" (ngSubmit)="onEnroll()" class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input type="number" formControlName="studentId" placeholder="Student ID"
                 class="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
          <input type="number" formControlName="courseId" placeholder="Course ID"
                 class="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
          <input type="number" formControlName="semester" placeholder="Semester (1-8)"
                 class="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
          <button type="submit" [disabled]="enrollForm.invalid"
                  class="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-2 px-6 rounded-lg transition-colors">
            Enroll Student
          </button>
        </form>
      </div>

      <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div class="flex flex-wrap justify-between items-center gap-4 mb-4">
          <h3 class="text-lg font-bold text-slate-800">Student Active Enrollments</h3>
          <form [formGroup]="lookupForm" (ngSubmit)="loadActiveEnrollments()" class="flex gap-2">
            <input type="number" formControlName="studentId" placeholder="Enter Student ID"
                   class="px-3 py-1.5 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500">
            <button type="submit" [disabled]="lookupForm.invalid"
                    class="bg-slate-800 hover:bg-slate-900 text-white text-sm font-medium px-4 py-1.5 rounded-lg">
              Fetch Courses & Transcript
            </button>
          </form>
        </div>

        @if (activeEnrollments().length > 0) {
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-sm">
              <thead>
                <tr class="bg-slate-50 text-slate-500 border-b">
                  <th class="py-2.5 px-4">Enrollment ID</th>
                  <th class="py-2.5 px-4">Course</th>
                  <th class="py-2.5 px-4">Semester</th>
                  <th class="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                @for (item of activeEnrollments(); track item.id) {
                  <tr>
                    <td class="py-2.5 px-4">{{ item.id }}</td>
                    <td class="py-2.5 px-4 font-medium">{{ item.course?.courseCode || 'Course' }} — {{ item.course?.title || '' }}</td>
                    <td class="py-2.5 px-4">{{ item.semester }}</td>
                    <td class="py-2.5 px-4 text-right">
                      <button (click)="dropEnrollment(item.id)"
                              class="text-xs bg-red-50 hover:bg-red-100 text-red-600 font-semibold px-3 py-1 rounded">
                        Drop Course
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else {
          <p class="text-sm text-slate-400">Enter a Student ID above to inspect active enrollments.</p>
        }
      </div>

      <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 class="text-lg font-bold text-slate-800 mb-4">Submit Academic Grade</h3>
        <form [formGroup]="gradeForm" (ngSubmit)="onSubmitGrade()" class="grid grid-cols-1 md:grid-cols-6 gap-3">
          <input type="number" formControlName="studentId" placeholder="Student ID"
                 class="px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500">
          <input type="number" formControlName="courseId" placeholder="Course ID"
                 class="px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500">
          <input type="number" formControlName="semester" placeholder="Semester"
                 class="px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500">
          <input type="text" formControlName="grade" placeholder="Grade (e.g. A+)"
                 class="px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500">
          <input type="number" step="0.1" formControlName="gradePoints" placeholder="Points (e.g. 9.5)"
                 class="px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500">
          <button type="submit" [disabled]="gradeForm.invalid"
                  class="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium py-2 px-4 rounded-lg">
            Save Grade
          </button>
        </form>

        @if (transcripts().length > 0) {
          <div class="mt-6">
            <h4 class="font-semibold text-slate-700 text-sm mb-2">Student Transcript</h4>
            <table class="w-full text-left border-collapse text-sm">
              <thead>
                <tr class="bg-slate-50 text-slate-500 border-b">
                  <th class="py-2 px-4">Semester</th>
                  <th class="py-2 px-4">Course</th>
                  <th class="py-2 px-4">Grade</th>
                  <th class="py-2 px-4">Grade Points</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                @for (rec of transcripts(); track $index) {
                  <tr>
                    <td class="py-2 px-4">{{ rec.semester }}</td>
                    <td class="py-2 px-4">{{ rec.course?.courseCode || 'N/A' }}</td>
                    <td class="py-2 px-4 font-bold">{{ rec.grade }}</td>
                    <td class="py-2 px-4">{{ rec.gradePoints }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>
  `,
})
export class EnrollmentsComponent {
  private fb = inject(FormBuilder);
  private academicService = inject(AcademicService);

  bannerMessage = signal('');
  bannerError = signal(false);
  activeEnrollments = signal<Enrollment[]>([]);
  transcripts = signal<AcademicRecordItem[]>([]);

  enrollForm = this.fb.nonNullable.group({
    studentId: [null as number | null, Validators.required],
    courseId: [null as number | null, Validators.required],
    semester: [1, [Validators.required, Validators.min(1), Validators.max(8)]],
  });

  lookupForm = this.fb.nonNullable.group({
    studentId: [null as number | null, Validators.required],
  });

  gradeForm = this.fb.nonNullable.group({
    studentId: [null as number | null, Validators.required],
    courseId: [null as number | null, Validators.required],
    semester: [1, Validators.required],
    grade: ['', Validators.required],
    gradePoints: [null as number | null, Validators.required],
  });

  private showBanner(msg: string, isError = false) {
    this.bannerMessage.set(msg);
    this.bannerError.set(isError);
  }

  onEnroll() {
    const { studentId, courseId, semester } = this.enrollForm.getRawValue();
    if (!studentId || !courseId) return;

    this.academicService.enrollStudent(studentId, courseId, semester).subscribe({
      next: () => {
        this.showBanner(`Student #${studentId} enrolled in Course #${courseId} for Semester ${semester}.`);
        this.enrollForm.reset({ semester: 1 });
      },
      error: (err) => this.showBanner(extractApiError(err, 'Enrollment failed.'), true),
    });
  }

  loadActiveEnrollments() {
    const studentId = this.lookupForm.getRawValue().studentId;
    if (!studentId) return;

    this.academicService.getStudentActiveCourses(studentId).subscribe({
      next: (list) => this.activeEnrollments.set(list || []),
      error: (err) => this.showBanner(extractApiError(err, 'Could not load active courses.'), true),
    });

    this.academicService.getStudentTranscript(studentId).subscribe({
      next: (records) => this.transcripts.set(records || []),
      error: () => this.transcripts.set([]),
    });
  }

  dropEnrollment(enrollmentId: number) {
    this.academicService.dropCourse(enrollmentId).subscribe({
      next: (msg) => {
        this.showBanner(msg || 'Course dropped.');
        this.loadActiveEnrollments();
      },
      error: (err) => this.showBanner(extractApiError(err, 'Failed to drop course.'), true),
    });
  }

  onSubmitGrade() {
    const { studentId, courseId, semester, grade, gradePoints } = this.gradeForm.getRawValue();
    if (!studentId || !courseId || gradePoints === null) return;

    this.academicService.submitGrade(studentId, courseId, semester, grade, gradePoints).subscribe({
      next: () => {
        this.showBanner(`Grade ${grade} recorded for Student #${studentId}.`);
        this.gradeForm.reset({ semester: 1 });
      },
      error: (err) => this.showBanner(extractApiError(err, 'Failed to save grade.'), true),
    });
  }
}
