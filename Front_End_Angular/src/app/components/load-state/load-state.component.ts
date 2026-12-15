import { Component, input, output } from '@angular/core';

// Messaggio di errore (con "Riprova") riutilizzato dalle pagine "container".
@Component({
  selector: 'app-load-state',
  templateUrl: './load-state.component.html',
  styleUrl: './load-state.component.css',
})
export class LoadStateComponent {
  errorMessage = input<string | null>(null);
  retry = output();
}
