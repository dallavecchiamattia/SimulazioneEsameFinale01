import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { isNil, omitBy } from 'lodash';
import { AssignmentStatus, CourseAssignment, Paginated } from '../entities';

export type AssignmentFilter = {
  employeeId?: string | null;
  courseId?: string | null;
  categoria?: string | null;
  status?: AssignmentStatus | string | null;
  assignedFrom?: string | null;
  assignedTo?: string | null;
  dueFrom?: string | null;
  dueTo?: string | null;
  search?: string | null;
  page?: number | null;
  limit?: number | null;
}

export type AssignmentData = {
  courseId: string;
  employeeId: string;
  assignedAt: string;
  dueDate: string;
}

@Injectable({
  providedIn: 'root',
})
export class CourseAssignmentService {
  private http = inject(HttpClient);

  find(filters: AssignmentFilter = {}) {
    const params = omitBy(filters, isNil) as Record<string, string | number>;
    return this.http.get<Paginated<CourseAssignment>>('/api/assegnazioni-corsi', { params });
  }

  getById(id: string) {
    return this.http.get<CourseAssignment>(`/api/assegnazioni-corsi/${id}`);
  }

  create(data: AssignmentData) {
    return this.http.post<CourseAssignment>('/api/assegnazioni-corsi', data);
  }

  update(id: string, data: AssignmentData) {
    return this.http.put<CourseAssignment>(`/api/assegnazioni-corsi/${id}`, data);
  }

  complete(id: string, completedAt: string) {
    return this.http.patch<CourseAssignment>(`/api/assegnazioni-corsi/${id}/completa`, { completedAt });
  }

  cancel(id: string) {
    return this.http.patch<CourseAssignment>(`/api/assegnazioni-corsi/${id}/annulla`, {});
  }

  remove(id: string) {
    return this.http.delete<void>(`/api/assegnazioni-corsi/${id}`);
  }
}
