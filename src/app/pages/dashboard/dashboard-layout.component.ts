import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="bg-slate-50 flex h-screen overflow-hidden">
      <aside class="w-64 bg-slate-900 text-white flex flex-col shrink-0">
        <div class="h-16 flex items-center px-6 border-b border-slate-800">
          <span class="text-xl font-bold">Admin Portal</span>
        </div>

        <nav class="flex-1 px-4 py-6 space-y-2">
          <a routerLink="/dashboard/students"
             routerLinkActive="bg-blue-600 text-white"
             class="block px-4 py-2.5 hover:bg-slate-800 rounded-lg text-slate-300 font-medium transition-colors">
            Students
          </a>
          <a routerLink="/dashboard/courses"
             routerLinkActive="bg-blue-600 text-white"
             class="block px-4 py-2.5 hover:bg-slate-800 rounded-lg text-slate-300 font-medium transition-colors">
            Courses
          </a>
          <a routerLink="/dashboard/enrollments"
             routerLinkActive="bg-blue-600 text-white"
             class="block px-4 py-2.5 hover:bg-slate-800 rounded-lg text-slate-300 font-medium transition-colors">
            Enrollments & Grades
          </a>
        </nav>

        <div class="p-4 border-t border-slate-800">
          <button (click)="authService.logout()"
                  class="w-full px-4 py-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg text-left transition-colors">
            Sign Out
          </button>
        </div>
      </aside>

      <main class="flex-1 flex flex-col overflow-hidden">
        <header class="h-16 bg-white shadow-sm flex items-center justify-between px-8 z-10 shrink-0">
          <h2 class="text-xl font-semibold text-slate-800">Academic Management Portal</h2>
          <div class="text-sm text-slate-500">
            Welcome, <span class="font-bold text-slate-800">{{ authService.userName() }}</span>
          </div>
        </header>

        <div class="flex-1 overflow-y-auto p-8">
          <router-outlet />
        </div>
      </main>
    </div>
  `,
})
export class DashboardLayoutComponent {
  authService = inject(AuthService);
}
