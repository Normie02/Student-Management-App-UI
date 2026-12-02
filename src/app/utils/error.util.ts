import { HttpErrorResponse } from '@angular/common/http';
import { ApiErrorResponse } from '../models/api.models';

export function extractApiError(err: unknown, fallback = 'An unexpected error occurred.'): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return 'Cannot connect to backend server (http://localhost:8080). Verify Spring Boot and CORS are running.';
    }
    const body = err.error as ApiErrorResponse | string | null;
    if (body && typeof body === 'object') {
      if (body.fieldErrors && Object.keys(body.fieldErrors).length > 0) {
        return Object.entries(body.fieldErrors)
          .map(([field, msg]) => `${field}: ${msg}`)
          .join(' | ');
      }
      if (body.message) {
        return body.message;
      }
    }
    if (typeof body === 'string' && body.trim()) {
      return body;
    }
  }
  return fallback;
}
