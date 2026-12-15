import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CourseAssignmentService } from './course-assignment.service';

describe('CourseAssignmentService', () => {
  let service: CourseAssignmentService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(CourseAssignmentService);
    http = TestBed.inject(HttpTestingController);
  });

  it('omits null filters from the query string', () => {
    service.find({ status: 'Assegnato', categoria: null, search: undefined, page: 2 }).subscribe();
    const req = http.expectOne(r => r.url === '/api/assegnazioni-corsi');
    expect(req.request.params.get('status')).toBe('Assegnato');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.has('categoria')).toBe(false);
    expect(req.request.params.has('search')).toBe(false);
    req.flush({ data: [], pagination: { page: 1, limit: 10, totalItems: 0, totalPages: 0 } });
  });

  it('completes an assignment with PATCH', () => {
    service.complete('abc', '2026-12-01').subscribe();
    const req = http.expectOne('/api/assegnazioni-corsi/abc/completa');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ completedAt: '2026-12-01' });
    req.flush({});
  });
});
