export interface LoginRequest {
  emailOrPhoneNo: string;
  passWord: string;
}

export interface LoginResponse {
  message: string;
  name: string;
}

export interface StudentSignUpRequest {
  email: string;
  name: string;
  phoneNo: string;
  password: string;
}

export interface StudentCreateRequest {
  firstName: string;
  lastName: string;
  email: string;
  enrollmentId: string;
  phoneNo: string;
  password: string;
  department: string;
  currentYear: number;
  dob: string;
  emergencyContact: string;
}

export interface CreatedStudentResponse {
  message: string;
  enrollmentId: string;
}

export interface Course {
  id: number;
  courseCode: string;
  title: string;
  department: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface Enrollment {
  id: number;
  semester?: number;
  status?: string;
  student?: {
    id: number;
    firstName?: string;
    lastName?: string;
    enrollmentId?: string;
  };
  course?: Course;
}

export interface AcademicRecordItem {
  id?: number;
  semester: number;
  grade: string;
  gradePoints: number;
  locked?: boolean;
  course?: Course;
}

export interface ApiErrorResponse {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  path?: string;
  fieldErrors?: Record<string, string>;
}
