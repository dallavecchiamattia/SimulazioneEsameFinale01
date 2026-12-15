import { Injectable, inject } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ConfirmDialogComponent } from '../components/confirm-dialog/confirm-dialog.component';

export type ConfirmOptions = {
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
}

// Dialog di conferma per le azioni distruttive: await confirm.ask({...}) -> true/false.
@Injectable({
  providedIn: 'root',
})
export class ConfirmService {
  private modal = inject(NgbModal);

  async ask(options: ConfirmOptions): Promise<boolean> {
    const ref = this.modal.open(ConfirmDialogComponent, { centered: true });
    Object.assign(ref.componentInstance, {
      title: options.title,
      message: options.message,
      confirmLabel: options.confirmLabel ?? 'Conferma',
      danger: options.danger ?? false
    });
    try {
      return (await ref.result) === true;
    } catch {
      return false;
    }
  }
}
