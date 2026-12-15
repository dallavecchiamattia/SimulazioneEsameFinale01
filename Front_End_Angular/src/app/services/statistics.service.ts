import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { isNil, omitBy } from 'lodash';
import { AcademyStats } from '../entities';

export type StatisticsFilter = {
  mese: string;
  categoria?: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class StatisticsService {
  private http = inject(HttpClient);

  academy(filters: StatisticsFilter) {
    const params = omitBy(filters, isNil) as Record<string, string>;
    return this.http.get<AcademyStats[]>('/api/statistiche/academy', { params });
  }
}
