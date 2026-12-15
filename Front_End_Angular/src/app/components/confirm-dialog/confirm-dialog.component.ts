import { Component, inject } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.component.html',
  styleUrl: './confirm-dialog.component.css',
})
export class ConfirmDialogComponent {
  modal = inject(NgbActiveModal);

  // Valorizzati da ConfirmService.
  title = '';
  message = '';
  confirmLabel = 'Conferma';
  danger = false;
}
