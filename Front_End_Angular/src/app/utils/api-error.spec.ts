import { HttpErrorResponse } from '@angular/common/http';
import {
  getApiErrorBody,
  getApiErrorMessage,
  getApiValidationErrors,
  isApiError,
  isForbidden,
  isNotFound,
  isUnauthorized
} from './api-error';

function httpError(status: number, error: unknown) {
  return new HttpErrorResponse({ status, error });
}

describe('api-error', () => {
  it('should read the backend error body', () => {
    const err = httpError(400, {
      error: 'ValidationError',
      message: 'password too weak',
      details: [
        { property: 'password', value: 'abc', constraints: { matches: 'password too weak' } }
      ]
    });

    expect(getApiErrorBody(err)).toEqual({
      error: 'ValidationError',
      message: 'password too weak',
      details: [
        { property: 'password', value: 'abc', constraints: { matches: 'password too weak' } }
      ]
    });
  });

  it('should use the backend message', () => {
    const err = httpError(404, { error: 'NotFound', message: 'Entity not found' });
    expect(getApiErrorMessage(err)).toBe('Entity not found');
  });

  it('should map validation details to form field errors', () => {
    const err = httpError(400, {
      error: 'ValidationError',
      message: 'validation failed',
      details: [
        {
          property: 'username',
          value: 'not-an-email',
          constraints: { isEmail: 'username must be an email' }
        }
      ]
    });

    expect(getApiValidationErrors(err)).toEqual({
      username: 'username must be an email'
    });
  });

  it('should not show an HTML error body', () => {
    const err = httpError(404, '<!DOCTYPE html><html><body>Cannot GET /api/unknown</body></html>');
    expect(getApiErrorMessage(err)).toBe('La risorsa richiesta non esiste.');
  });

  it('should handle connection errors', () => {
    const err = new HttpErrorResponse({ status: 0 });
    expect(getApiErrorMessage(err)).toContain('Impossibile contattare il server');
  });

  it('should handle non-HTTP errors', () => {
    expect(getApiErrorMessage(new Error('boom'))).toBe('boom');
  });

  it('should expose status and error-code helpers', () => {
    expect(isUnauthorized(httpError(401, 'Unauthorized'))).toBe(true);
    expect(isForbidden(httpError(403, { error: 'Forbidden', message: 'no' }))).toBe(true);
    expect(isNotFound(httpError(404, { error: 'NotFound', message: 'no' }))).toBe(true);
    expect(isApiError(httpError(400, { error: 'UserExists', message: 'no' }), 'UserExists')).toBe(true);
  });
});
