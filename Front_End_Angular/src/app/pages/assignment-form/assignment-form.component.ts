import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, forkJoin, of } from 'rxjs';
import { Course, CourseAssignment, Employee } from '../../entities';
import { CourseAssignmentService } from '../../services/course-assignment.service';
import { CourseService } from '../../services/course.service';
import { UserService } from '../../services/user.service';
import { LoadStateComponent } from '../../components/load-state/load-state.component';
import { getApiErrorMessage, getApiValidationErrors } from '../../utils/api-error';
import { todayIso } from '../../utils/date-utils';

// Form "Assegna corso" (creazione) e modifica assegnazione (PUT): stesso componente.
@Component({
  selector: 'app-assignment-form',
  imports: [ReactiveFormsModule, RouterLink, LoadStateComponent],
  templateUrl: './assignment-form.component.html',
  styleUrl: './assignment-form.component.css',
})
export class AssignmentFormComponent {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private assignmentSrv = inject(CourseAssignmentService);
  private courseSrv = inject(CourseService);
  private userSrv = inject(UserService);

  protected id = this.route.snapshot.paramMap.get('id');
  protected editing = !!this.id;

  loading = signal(true);
  loadError = signal<string | null>(null);
  submitting = signal(false);
  errorMessage = signal<string | null>(null);
  courseInactiveHint = signal(false);

  employees = signal<Employee[]>([]);
  courses = signal<Course[]>([]);
  existing = signal<CourseAssignment | null>(null);

  form = this.fb.group({
    employeeId: ['', Validators.required],
    courseId: ['', Validators.required],
    assignedAt: [todayIso(), Validators.required],
    dueDate: ['', Validators.required]
  }, { validators: (group: AbstractControl): ValidationErrors | null => {
    const assignedAt = group.get('assignedAt')?.value;
    const dueDate = group.get('dueDate')?.value;
    return assignedAt && dueDate && dueDate < assignedAt ? { dueBeforeAssigned: true } : null;
  }});

  constructor() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.loadError.set(null);
    forkJoin({
      employees: this.userSrv.find({ limit: 100 }),
      // Solo corsi attivi: un corso non attivo non puo' ricevere nuove assegnazioni.
      courses: this.courseSrv.find({ active: true, limit: 100 }),
      existing: this.id ? this.assignmentSrv.getById(this.id) : of(null)
    }).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: ({ employees, courses, existing }) => {
        this.employees.set(employees.data);
        this.courses.set(courses.data);
        if (existing) {
          this.existing.set(existing);
          const courseActive = courses.data.some(c => c.id === existing.courseId);
          this.courseInactiveHint.set(!courseActive);
          this.form.patchValue({
            employeeId: existing.employeeId,
            courseId: courseActive ? existing.courseId! : '',
            assignedAt: existing.assignedAt,
            dueDate: existing.dueDate
          });
        }
      },
      error: err => this.loadError.set(getApiErrorMessage(err))
    });
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const data = {
      employeeId: value.employeeId!,
      courseId: value.courseId!,
      assignedAt: value.assignedAt!,
      dueDate: value.dueDate!
    };

    this.submitting.set(true);
    this.errorMessage.set(null);
    const request$ = this.id ? this.assignmentSrv.update(this.id, data) : this.assignmentSrv.create(data);
    request$.pipe(finalize(() => this.submitting.set(false))).subscribe({
      next: () => this.router.navigate(['/assegnazioni']),
      error: err => {
        const fields = getApiValidationErrors(err);
        let shown = false;
        for (const [property, message] of Object.entries(fields)) {
          const control = this.form.get(property);
          if (control) {
            control.setErrors({ server: message });
            control.markAsTouched();
            shown = true;
          }
        }
        if (!shown) {
          this.errorMessage.set(getApiErrorMessage(err));
        }
      }
    });
  }
}
