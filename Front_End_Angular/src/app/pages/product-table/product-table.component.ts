import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Router } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { ProductFilterComponent, ProductFilterEvent } from '../../components/product-filter/product-filter.component';
import { VatService } from '../../services/vat.service';
import { CartSourceService } from '../../services/cart-source.service';
import { AuthService } from '../../services/auth.service';
import { getDiscountPercent, getDiscountedPrice, getVatPrice } from '../../cart-utils';
import { Product } from '../../entities';
import { NgbTooltip } from '@ng-bootstrap/ng-bootstrap/tooltip';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, of, switchMap, tap } from 'rxjs';
import { getApiErrorMessage } from '../../utils/api-error';

// Vista alternativa (tabella) della stessa API usata dalle card:
// cambia solo la rappresentazione, ProductService resta invariato.
// Extra pronti: ordinamento per colonna, dettaglio, aggiunta al carrello (come nelle card).
@Component({
  selector: 'app-product-table',
  imports: [CurrencyPipe, ProductFilterComponent, NgbTooltip],
  templateUrl: './product-table.component.html',
  styleUrl: './product-table.component.css',
})
export class ProductTableComponent {
  protected productSrv = inject(ProductService);
  protected cartSrv = inject(CartSourceService);
  protected vatSrv = inject(VatService);
  protected router = inject(Router);
  protected authSrv = inject(AuthService);

  user = this.authSrv.currentUser;
  vat = this.vatSrv.vat;

  protected filters = signal<ProductFilterEvent>({ name: null, minPrice: null, maxPrice: null });
  protected sortKey = signal<'name' | 'netPrice' | 'weight'>('name');
  protected sortAsc = signal(true);

  protected loading = signal(true);
  errorMessage = signal<string | null>(null);

  private reload = signal(0);
  private request = computed(() => ({ filters: this.filters(), reload: this.reload() }));

  private products = toSignal(
    toObservable(this.request).pipe(
      debounceTime(250),
      tap(() => {
        this.errorMessage.set(null);
        this.loading.set(true);
      }),
      switchMap(({ filters }) => this.productSrv.find(filters).pipe(
        tap(() => this.loading.set(false)),
        catchError(err => {
          this.errorMessage.set(getApiErrorMessage(err));
          this.loading.set(false);
          return of([] as Product[]);
        })
      ))
    ),
    { initialValue: [] as Product[] }
  );

  protected sortedProducts = computed(() => {
    const key = this.sortKey();
    return [...this.products()].sort((a, b) => {
      const result = key === 'name'
        ? a.name.localeCompare(b.name)
        : (a[key] as number) - (b[key] as number);
      return this.sortAsc() ? result : -result;
    });
  });

  price(product: Product) {
    return getDiscountedPrice(getVatPrice(product.netPrice, this.vat()), product.discount);
  }

  discountPercent(product: Product) {
    return getDiscountPercent(product.discount);
  }

  setSort(key: 'name' | 'netPrice' | 'weight') {
    if (this.sortKey() === key) {
      this.sortAsc.update(value => !value);
    } else {
      this.sortKey.set(key);
      this.sortAsc.set(true);
    }
  }

  setFilters(filters: ProductFilterEvent) {
    this.filters.set(filters);
  }

  retry() {
    this.reload.update(value => value + 1);
  }

  add(id: string) {
    this.cartSrv.add(id, 1);
  }

  navigateToDetail(id: string) {
    this.router.navigate(['/products', id]);
  }
}
