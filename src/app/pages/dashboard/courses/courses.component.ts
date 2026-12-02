import { Component, OnInit, inject, signal } from '@angular/core';
import { Course } from '../../../models/api.models';
import { AcademicService } from '../../../services/academic.service';
import { extractApiError } from '../../../utils/error.util';

@Component({
  selector: 'app-courses',
  standalone: true,
  template: `
    <div class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div class="p-6 border-b border-slate-200 flex flex-wrap justify-between items-center gap-4">
        <div>
          <h3 class="text-lg font-bold text-slate-800">Available Courses</h3>
          <p class="text-sm text-slate-500">Showing {{ courses().length }} of {{ totalElements() }} courses</p>
        </div>

        <div class="flex items-center gap-3">
          <select (change)="onPageSizeChange($event)"
                  class="text-sm border border-slate-300 rounded-lg px-3 py-1.5 text-slate-700 outline-none">
            <option [value]="10" [selected]="pageSize() === 10">10 per page</option>
            <option [value]="20" [selected]="pageSize() === 20">20 per page</option>
            <option [value]="50" [selected]="pageSize() === 50">50 per page</option>
          </select>
          <button (click)="loadCourses()"
                  class="text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 py-1.5 px-4 rounded-lg font-medium transition-colors">
            Refresh
          </button>
        </div>
      </div>

      @if (errorMessage()) {
        <div class="p-4 bg-red-50 text-red-600 text-sm">{{ errorMessage() }}</div>
      }

      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-slate-50 text-slate-500 text-sm border-b border-slate-200">
              <th class="py-3 px-6 font-medium">ID</th>
              <th class="py-3 px-6 font-medium">Code</th>
              <th class="py-3 px-6 font-medium">Title</th>
              <th class="py-3 px-6 font-medium">Department</th>
              <th class="py-3 px-6 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="text-sm text-slate-700 divide-y divide-slate-100">
            @if (loading()) {
              <tr><td colspan="5" class="py-6 text-center text-slate-500">Loading courses...</td></tr>
            } @else {
              @for (course of courses(); track course.id) {
                <tr class="hover:bg-slate-50">
                  <td class="py-3 px-6">{{ course.id }}</td>
                  <td class="py-3 px-6 font-semibold text-slate-800">{{ course.courseCode }}</td>
                  <td class="py-3 px-6">{{ course.title }}</td>
                  <td class="py-3 px-6">{{ course.department }}</td>
                  <td class="py-3 px-6 text-right">
                    <button (click)="viewPrerequisites(course)"
                            class="text-xs bg-blue-50 hover:bg-blue-100 text-blue-600 font-semibold px-3 py-1 rounded-md">
                      Prerequisites
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="5" class="py-6 text-center text-slate-400">No courses found in database</td></tr>
              }
            }
          </tbody>
        </table>
      </div>

      <div class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-sm">
        <span class="text-slate-600">
          Page <strong>{{ currentPage() + 1 }}</strong> of <strong>{{ totalPages() || 1 }}</strong>
        </span>
        <div class="flex gap-2">
          <button (click)="prevPage()" [disabled]="currentPage() === 0 || loading()"
                  class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 disabled:opacity-40 hover:bg-slate-100">
            Previous
          </button>
          <button (click)="nextPage()" [disabled]="currentPage() + 1 >= totalPages() || loading()"
                  class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 disabled:opacity-40 hover:bg-slate-100">
            Next
          </button>
        </div>
      </div>
    </div>

    @if (selectedCourse()) {
      <div class="mt-6 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div class="flex justify-between items-center mb-3">
          <h4 class="font-bold text-slate-800">
            Prerequisites for {{ selectedCourse()?.courseCode }} — {{ selectedCourse()?.title }}
          </h4>
          <button (click)="selectedCourse.set(null)" class="text-sm text-slate-400 hover:text-slate-600">Close</button>
        </div>
        @if (prerequisites().length > 0) {
          <ul class="list-disc pl-5 text-sm text-slate-700 space-y-1">
            @for (pre of prerequisites(); track pre.id) {
              <li><strong>{{ pre.courseCode }}</strong>: {{ pre.title }} ({{ pre.department }})</li>
            }
          </ul>
        } @else {
          <p class="text-sm text-slate-500">No prerequisites required for this course.</p>
        }
      </div>
    }
  `,
})
export class CoursesComponent implements OnInit {
  private academicService = inject(AcademicService);

  courses = signal<Course[]>([]);
  loading = signal(false);
  errorMessage = signal('');
  currentPage = signal(0);
  pageSize = signal(10);
  totalPages = signal(0);
  totalElements = signal(0);

  selectedCourse = signal<Course | null>(null);
  prerequisites = signal<Course[]>([]);

  ngOnInit() {
    this.loadCourses();
  }

  loadCourses() {
    this.loading.set(true);
    this.errorMessage.set('');

    this.academicService.getCourses(this.currentPage(), this.pageSize()).subscribe({
      next: (pageData) => {
        this.courses.set(pageData.content || []);
        this.totalPages.set(pageData.totalPages);
        this.totalElements.set(pageData.totalElements);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(extractApiError(err, 'Failed to load courses.'));
      },
    });
  }

  onPageSizeChange(event: Event) {
    const size = Number((event.target as HTMLSelectElement).value);
    this.pageSize.set(size);
    this.currentPage.set(0);
    this.loadCourses();
  }

  prevPage() {
    if (this.currentPage() > 0) {
      this.currentPage.update((p) => p - 1);
      this.loadCourses();
    }
  }

  nextPage() {
    if (this.currentPage() + 1 < this.totalPages()) {
      this.currentPage.update((p) => p + 1);
      this.loadCourses();
    }
  }

  viewPrerequisites(course: Course) {
    this.selectedCourse.set(course);
    this.prerequisites.set([]);
    this.academicService.getCoursePrerequisites(course.id).subscribe({
      next: (list) => this.prerequisites.set(list || []),
      error: (err) => this.errorMessage.set(extractApiError(err)),
    });
  }
}
