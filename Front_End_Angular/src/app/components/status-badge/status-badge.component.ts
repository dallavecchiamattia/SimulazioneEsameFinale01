import { Component, computed, input } from '@angular/core';
import { AssignmentStatus } from '../../entities';

const STATUS_CLASSES: Record<AssignmentStatus, string> = {
  Assegnato: 'text-bg-primary',
  Completato: 'text-bg-success',
  Scaduto: 'text-bg-danger',
  Annullato: 'text-bg-secondary'
};

@Component({
  selector: 'app-status-badge',
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.css',
})
export class StatusBadgeComponent {
  status = input.required<AssignmentStatus>();
  cssClass = computed(() => STATUS_CLASSES[this.status()] ?? 'text-bg-light');
}
