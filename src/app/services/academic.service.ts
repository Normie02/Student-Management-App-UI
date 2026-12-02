import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import {
  AcademicRecordItem,
  Course,
  CreatedStudentResponse,
  Enrollment,
  PageResponse,
  StudentCreateRequest,
} from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class AcademicService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiBaseUrl;

  createStudent(payload: StudentCreateRequest) {
    return this.http.post<CreatedStudentResponse>(`${this.baseUrl}/student/create`, payload);
  }

  getCourses(page = 0, size = 10) {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PageResponse<Course>>(`${this.baseUrl}/v1/courses`, { params });
  }

  getCoursePrerequisites(courseId: number) {
    return this.http.get<Course[]>(`${this.baseUrl}/v1/courses/${courseId}/prerequisites`);
  }

  enrollStudent(studentId: number, courseId: number, semester: number) {
    return this.http.post<Enrollment>(
      `${this.baseUrl}/v1/enrollment/student/${studentId}/course/${courseId}/semester/${semester}`,
      {}
    );
  }

  dropCourse(enrollmentId: number) {
    return this.http.delete(`${this.baseUrl}/v1/enrollment/${enrollmentId}`, { responseType: 'text' });
  }

  getStudentActiveCourses(studentId: number) {
    return this.http.get<Enrollment[]>(`${this.baseUrl}/v1/enrollment/student/${studentId}/active`);
  }

  getCourseRoster(courseId: number) {
    return this.http.get<Enrollment[]>(`${this.baseUrl}/v1/enrollment/courses/${courseId}/roster`);
  }

  submitGrade(studentId: number, courseId: number, semester: number, grade: string, gradePoints: number) {
    const params = new HttpParams().set('grade', grade).set('gradePoints', gradePoints);
    return this.http.post<AcademicRecordItem>(
      `${this.baseUrl}/v1/grades/student/${studentId}/course/${courseId}/semester/${semester}`,
      {},
      { params }
    );
  }

  lockSemesterGrades(semester: number) {
    return this.http.post(`${this.baseUrl}/v1/grades/lock/semester/${semester}`, {}, { responseType: 'text' });
  }

  getStudentTranscript(studentId: number) {
    return this.http.get<AcademicRecordItem[]>(`${this.baseUrl}/v1/grades/student/${studentId}/transcripts`);
  }
}
