import { computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

export type UrlFilters<K extends string> = Record<K, string | null>;

// Sincronizza filtri e pagina con i query params dell'URL: link condivisibili e
// pulsante "indietro" del browser funzionanti. Va chiamata in un contesto di injection.
export function injectUrlFilters<K extends string>(keys: readonly K[]) {
  const route = inject(ActivatedRoute);
  const router = inject(Router);
  const params = toSignal(route.queryParamMap, { initialValue: route.snapshot.queryParamMap });

  const filters = computed(() => {
    const result = {} as UrlFilters<K>;
    for (const key of keys) {
      result[key] = params().get(key) || null;
    }
    return result;
  });

  const page = computed(() => Math.max(1, Number(params().get('page')) || 1));

  const navigate = (queryParams: Record<string, string | number | null>) =>
    router.navigate([], { relativeTo: route, queryParams, queryParamsHandling: 'merge' });

  // Sostituisce tutti i filtri e torna alla pagina 1.
  const setFilters = (value: Partial<UrlFilters<K>>) => {
    const queryParams: Record<string, string | number | null> = { page: null };
    for (const key of keys) {
      queryParams[key] = value[key] || null;
    }
    return navigate(queryParams);
  };

  const setPage = (value: number) => navigate({ page: value > 1 ? value : null });

  return { filters, page, setFilters, setPage };
}
