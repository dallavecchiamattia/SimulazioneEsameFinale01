import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { CourseService } from '../../services/course.service';
import { LoadStateComponent } from '../../components/load-state/load-state.component';
import { getApiErrorMessage, getApiValidationErrors } from '../../utils/api-error';

// Creazione e modifica di un corso (stesso componente). Gli errori di validazione
// del backend vengono mostrati sui singoli campi.
@Component({
  selector: 'app-course-form',
  imports: [ReactiveFormsModule, RouterLink, LoadStateComponent],
  templateUrl: './course-form.component.html',
  styleUrl: './course-form.component.css',
})
export class CourseFormComponent {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private courseSrv = inject(CourseService);

  protected id = this.route.snapshot.paramMap.get('id');
  protected editing = !!this.id;

  loading = signal(false);
  loadError = signal<string | null>(null);
  submitting = signal(false);
  errorMessage = signal<string | null>(null);

  form = this.fb.group({
    title: ['', Validators.required],
    description: [''],
    category: ['', Validators.required],
    durationHours: [null as number | null, [Validators.required, Validators.min(0.01)]],
    mandatory: [false]
  });

  constructor() {
    if (this.id) {
      this.load();
    }
  }

  load() {
    this.loading.set(true);
    this.loadError.set(null);
    this.courseSrv.getById(this.id!).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: course => this.form.patchValue(course),
      error: err => this.loadError.set(getApiErrorMessage(err))
    });
  }

  submit() {
    this.form.controls.title.setValue(this.form.controls.title.value!.trim());
    this.form.controls.category.setValue(this.form.controls.category.value!.trim());
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const data = {
      title: value.title!,
      description: (value.description ?? '').trim(),
      category: value.category!,
      durationHours: Number(value.durationHours),
      mandatory: !!value.mandatory
    };

    this.submitting.set(true);
    this.errorMessage.set(null);
    const request$ = this.id ? this.courseSrv.update(this.id, data) : this.courseSrv.create(data);
    request$.pipe(finalize(() => this.submitting.set(false))).subscribe({
      next: () => this.router.navigate(['/catalogo']),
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
