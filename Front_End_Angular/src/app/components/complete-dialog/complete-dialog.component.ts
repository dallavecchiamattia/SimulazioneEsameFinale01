import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { finalize } from 'rxjs';
import { CourseAssignment } from '../../entities';
import { CourseAssignmentService } from '../../services/course-assignment.service';
import { getApiErrorMessage, getApiValidationErrors } from '../../utils/api-error';
import { todayIso } from '../../utils/date-utils';

// Modal "Segna come completato": data di completamento (default oggi), non precedente
// all'assegnazione e non futura. Chiude il modal con l'assegnazione aggiornata.
@Component({
  selector: 'app-complete-dialog',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './complete-dialog.component.html',
  styleUrl: './complete-dialog.component.css',
})
export class CompleteDialogComponent {
  modal = inject(NgbActiveModal);
  private fb = inject(FormBuilder);
  private assignmentSrv = inject(CourseAssignmentService);

  // Valorizzato da chi apre il modal.
  assignment!: CourseAssignment;

  today = todayIso();
  submitting = signal(false);
  errorMessage = signal<string | null>(null);

  form = this.fb.group({
    completedAt: [this.today, [Validators.required, (c: AbstractControl) => this.dateRange(c)]]
  });

  private dateRange(control: AbstractControl): ValidationErrors | null {
    const value = control.value as string;
    if (!value) return null;
    if (value > todayIso()) return { future: true };
    if (this.assignment && value < this.assignment.assignedAt) return { beforeAssigned: true };
    return null;
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.errorMessage.set(null);
    this.assignmentSrv.complete(this.assignment.id, this.form.getRawValue().completedAt!)
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: updated => this.modal.close(updated),
        error: err => {
          const fields = getApiValidationErrors(err);
          this.errorMessage.set(fields['completedAt'] ?? getApiErrorMessage(err));
        }
      });
  }
}
