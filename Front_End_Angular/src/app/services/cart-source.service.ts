import { HttpClient } from '@angular/common/http';
import { CartItem } from '../entities';
import { effect, inject, Injectable, signal } from '@angular/core';
import { catchError, EMPTY, finalize, of } from 'rxjs';
import { AuthService } from './auth.service';
import { getApiErrorMessage } from '../utils/api-error';

@Injectable({
  providedIn: 'root',
})
export class CartSourceService {
  private http = inject(HttpClient);
  private authSrv = inject(AuthService);

  private internal = signal<CartItem[]>([]);
  cart = this.internal.asReadonly();

  private internalError = signal<string | null>(null);
  error = this.internalError.asReadonly();

  private internalLoading = signal(false);
  loading = this.internalLoading.asReadonly();

  constructor() {
    effect(() => {
      const isAuthenticated = this.authSrv.isAuthenticated();
      if (isAuthenticated) {
        this.fetch();
      } else {
        this.internal.set([]);
        this.clearError();
      }
    })
  }

  clearError() {
    this.internalError.set(null);
  }

  fetch() {
    this.internalLoading.set(true);
    this.clearError();

    this.http.get<CartItem[]>('/api/cart-items')
      .pipe(
        catchError(err => {
          this.internalError.set(getApiErrorMessage(err));
          return of([] as CartItem[]);
        }),
        finalize(() => this.internalLoading.set(false))
      )
      .subscribe(items => this.internal.set(items));
  }

  setQuantity(id: string, newQuantity: number): void {
    if (newQuantity < 0) {
      newQuantity = 0;
    }

    this.clearError();

    this.http.put<CartItem>(`/api/cart-items/${id}`, { quantity: newQuantity })
      .pipe(
        catchError(err => {
          this.internalError.set(getApiErrorMessage(err));
          return EMPTY;
        })
      )
      .subscribe(updated => {
        const index = this.internal().findIndex(item => item.id === id);
        if (index === -1) {
          return;
        }
        const clone = structuredClone(this.internal());
        clone[index] = updated;
        this.internal.set(clone);
      });
  }

  removeItem(id: string): void {
    this.clearError();

    this.http.delete(`/api/cart-items/${id}`)
      .pipe(
        catchError(err => {
          this.internalError.set(getApiErrorMessage(err));
          return EMPTY;
        })
      )
      .subscribe(() => {
        const index = this.internal().findIndex(item => item.id === id);
        if (index === -1) {
          return;
        }
        const clone = structuredClone(this.internal());
        clone.splice(index, 1);
        this.internal.set(clone);
      });
  }

  add(id: string, quantity: number) {
    const payload = {
      productId: id,
      quantity
    };

    this.clearError();

    this.http.post<CartItem>('/api/cart-items', payload)
      .pipe(
        catchError(err => {
          this.internalError.set(getApiErrorMessage(err));
          return EMPTY;
        })
      )
      .subscribe(newItem => {
        const index = this.internal().findIndex(item => item.product.id === id);
        const clone = structuredClone(this.internal());
        if (index === -1) {
          clone.push(newItem);
        } else {
          clone[index] = newItem;
        }

        this.internal.set(clone);
      })
  }
}
