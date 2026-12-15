import { Component, input, output } from '@angular/core';

// Stato di caricamento / errore (con "Riprova") riutilizzato dalle pagine "container".
@Component({
  selector: 'app-load-state',
  templateUrl: './load-state.component.html',
  styleUrl: './load-state.component.css',
})
export class LoadStateComponent {
  loading = input(false);
  errorMessage = input<string | null>(null);
  retry = output();
}
