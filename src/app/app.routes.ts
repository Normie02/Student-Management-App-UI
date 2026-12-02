import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { CoursesComponent } from './pages/dashboard/courses/courses.component';
import { DashboardLayoutComponent } from './pages/dashboard/dashboard-layout.component';
import { EnrollmentsComponent } from './pages/dashboard/enrollments/enrollments.component';
import { StudentsComponent } from './pages/dashboard/students/students.component';
import { LoginComponent } from './pages/login/login.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: 'dashboard',
    component: DashboardLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'students', component: StudentsComponent },
      { path: 'courses', component: CoursesComponent },
      { path: 'enrollments', component: EnrollmentsComponent },
      { path: '', redirectTo: 'students', pathMatch: 'full' },
    ],
  },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' },
];
