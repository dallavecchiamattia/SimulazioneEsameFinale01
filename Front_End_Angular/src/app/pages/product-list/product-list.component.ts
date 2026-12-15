import { Component, inject, signal } from '@angular/core';
import { ProductService } from '../../services/product.service';
import { ProductCardComponent } from "../../components/product-card/product-card.component";
import { VatService } from '../../services/vat.service';
import { CartSourceService } from '../../services/cart-source.service';
import { AsyncPipe } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { catchError, combineLatest, debounceTime, map, of, startWith, Subject, switchMap, tap } from 'rxjs';
import { ProductFilterComponent, ProductFilterEvent } from '../../components/product-filter/product-filter.component';
import { ActivatedRoute, Router } from '@angular/router';
import { isNil, omitBy } from 'lodash';
import { AuthService } from '../../services/auth.service';
import { Product } from '../../entities';
import { getApiErrorMessage } from '../../utils/api-error';

@Component({
  selector: 'app-product-list',
  imports: [
    ProductCardComponent,
    AsyncPipe,
    ReactiveFormsModule,
    ProductFilterComponent,
],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.css',
})
export class ProductListComponent {
  protected productSrv = inject(ProductService);
  protected cartSrv = inject(CartSourceService);
  protected vatSrv = inject(VatService);
  protected router = inject(Router);
  protected activatedRoute = inject(ActivatedRoute);
  protected authSrv = inject(AuthService);

  user = this.authSrv.currentUser;

  vat = this.vatSrv.vat;

  errorMessage = signal<string | null>(null);
  loading = signal(true);

  private reload$ = new Subject<void>();

  protected filters$ = this.activatedRoute.queryParams
                        .pipe(
                          map(params => {
                            return {
                              name: params['name'] as string,
                              minPrice: params['minPrice'] ? parseFloat(params['minPrice']) : null,
                              maxPrice: params['maxPrice'] ? parseFloat(params['maxPrice']) : null
                            }
                          })
                        );

  products$ = combineLatest([
                  this.filters$,
                  this.reload$.pipe(startWith(undefined))
                ])
                .pipe(
                  map(([filters]) => filters),
                  debounceTime(250),
                  tap(() => {
                    this.errorMessage.set(null);
                    this.loading.set(true);
                  }),
                  switchMap(filter => this.productSrv.find(filter).pipe(
                    tap(() => this.loading.set(false)),
                    catchError(err => {
                      this.errorMessage.set(getApiErrorMessage(err));
                      this.loading.set(false);
                      return of([] as Product[]);
                    })
                  ))
                );

  add(id: string, quantity: number) {
    this.cartSrv.add(id, quantity);
  }

  setFilters(filters: ProductFilterEvent) {
    const q = omitBy(filters, val => isNil(val) || val === '');
    const queryParams = Object.fromEntries(
      Object.entries(q).map(([key, value]) => [key, String(value)])
    );
    this.router.navigate([], { queryParams });
  }

  retry() {
    this.reload$.next();
  }

  navigateToDetail(id: string) {
    this.router.navigate(['/products', id]);
  }
}
