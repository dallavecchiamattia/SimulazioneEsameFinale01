import { HttpErrorResponse } from '@angular/common/http';

// Modello degli errori restituiti dal backend (vedi its_2527_api_server/src/errors):
// - ValidationError (400): { error, message, details: [{ property, value, constraints }] }
// - Forbidden (403):       { error, message }
// - NotFound (404):        { error, message }
// - UserExists (400):      { error, message }
// - LoginError (401):      { error, message }
// - generico (500):        { error, message }
export type ApiValidationDetail = {
  property: string;
  value: unknown;
  constraints?: Record<string, string>;
};

export type ApiErrorBody = {
  error: string;
  message: string;
  details?: ApiValidationDetail[];
};

export type ApiFieldErrors = Record<string, string>;

const STATUS_MESSAGES: Record<number, string> = {
  0: 'Impossibile contattare il server. Controlla la connessione e riprova.',
  400: 'La richiesta non è valida.',
  401: 'Sessione scaduta o credenziali non valide. Effettua di nuovo il login.',
  403: 'Non hai i permessi per eseguire questa operazione.',
  404: 'La risorsa richiesta non esiste.',
  500: 'Errore interno del server. Riprova più tardi.'
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object';
}

function readDetails(value: unknown): ApiValidationDetail[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }

  const details = value
    .filter(isRecord)
    .map(item => ({
      property: typeof item['property'] === 'string' ? item['property'] : '',
      value: item['value'],
      constraints: isRecord(item['constraints'])
        ? Object.fromEntries(
            Object.entries(item['constraints'])
              .filter(([, message]) => typeof message === 'string')
              .map(([key, message]) => [key, message as string])
          )
        : undefined
    }))
    .filter(item => item.property.length > 0);

  return details.length ? details : undefined;
}

// Estrae il corpo { error, message, details? } dalla risposta HTTP, se presente.
export function getApiErrorBody(err: unknown): ApiErrorBody | null {
  if (!(err instanceof HttpErrorResponse) || !isRecord(err.error)) {
    return null;
  }

  const message = err.error['message'];
  if (typeof message !== 'string' || !message.trim()) {
    return null;
  }

  return {
    error: typeof err.error['error'] === 'string' ? err.error['error'] : 'Error',
    message,
    details: readDetails(err.error['details'])
  };
}

// Messaggio leggibile per l'utente. Usa prima il messaggio del backend,
// poi un fallback per stato HTTP (evita di mostrare HTML o testi tecnici).
export function getApiErrorMessage(err: unknown): string {
  if (!(err instanceof HttpErrorResponse)) {
    return err instanceof Error && err.message
      ? err.message
      : 'Si è verificato un errore imprevisto';
  }

  const body = getApiErrorBody(err);
  if (body) {
    return body.message;
  }

  if (err.status === 0) {
    return STATUS_MESSAGES[0];
  }

  if (STATUS_MESSAGES[err.status]) {
    return STATUS_MESSAGES[err.status];
  }

  if (typeof err.error === 'string') {
    const text = err.error.trim();
    if (text && !text.startsWith('<')) {
      return text;
    }
  }

  return err.message || 'Si è verificato un errore imprevisto';
}

// Errori per singolo campo, pronti da applicare ai controlli del form.
export function getApiValidationErrors(err: unknown): ApiFieldErrors {
  const details = getApiErrorBody(err)?.details ?? [];
  const fieldErrors: ApiFieldErrors = {};

  for (const detail of details) {
    if (!detail.constraints) {
      continue;
    }

    const messages = Object.values(detail.constraints).filter(message => !!message);
    if (messages.length) {
      fieldErrors[detail.property] = messages.join(', ');
    }
  }

  return fieldErrors;
}

export function isApiError(err: unknown, code: string): boolean {
  return getApiErrorBody(err)?.error === code;
}

export function isUnauthorized(err: unknown): boolean {
  return err instanceof HttpErrorResponse && err.status === 401;
}

export function isForbidden(err: unknown): boolean {
  return err instanceof HttpErrorResponse && err.status === 403;
}

export function isNotFound(err: unknown): boolean {
  return err instanceof HttpErrorResponse && err.status === 404;
}
