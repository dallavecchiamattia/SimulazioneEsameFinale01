import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { isNil, omitBy } from 'lodash';
import { map } from 'rxjs';
import { Course, Paginated } from '../entities';

export type CourseFilter = {
  search?: string | null;
  categoria?: string | null;
  active?: boolean | null;
  mandatory?: boolean | null;
  page?: number | null;
  limit?: number | null;
}

export type CourseData = {
  title: string;
  description: string;
  category: string;
  durationHours: number;
  mandatory: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class CourseService {
  private http = inject(HttpClient);

  find(filters: CourseFilter = {}) {
    const params = omitBy(filters, isNil) as Record<string, string | number | boolean>;
    return this.http.get<Paginated<Course>>('/api/corsi', { params });
  }

  getById(id: string) {
    return this.http.get<Course>(`/api/corsi/${id}`);
  }

  create(data: CourseData) {
    return this.http.post<Course>('/api/corsi', data);
  }

  update(id: string, data: CourseData) {
    return this.http.put<Course>(`/api/corsi/${id}`, data);
  }

  deactivate(id: string) {
    return this.http.patch<Course>(`/api/corsi/${id}/disattiva`, {});
  }

  remove(id: string) {
    return this.http.delete<void>(`/api/corsi/${id}`);
  }

  // Categorie ricavate dal catalogo (nessun endpoint dedicato).
  categories() {
    return this.find({ limit: 100 }).pipe(
      map(res => [...new Set(res.data.map(course => course.category))]
        .sort((a, b) => a.localeCompare(b, 'it')))
    );
  }
}
