import { Component, effect, inject, input, output } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { filter, Subject, takeUntil } from 'rxjs';

export type ProductFilterEvent = {
  name: string | null,
  minPrice: number | null,
  maxPrice: number | null
}

@Component({
  selector: 'app-product-filter',
  imports: [ReactiveFormsModule],
  templateUrl: './product-filter.component.html',
  styleUrl: './product-filter.component.css',
})
export class ProductFilterComponent {
  protected destroyed$ = new Subject<void>();
  protected fb = inject(FormBuilder);

  filters = input<ProductFilterEvent>();

  filterChange = output<ProductFilterEvent>();

  filterForm = this.fb.group({
      name: new FormControl<string | null>(''),
      minPrice: new FormControl<number | null>(
        null,
        {
          updateOn: 'submit',
          validators: [Validators.min(0)]
        }
      ),
      maxPrice: new FormControl<number | null>(
        null,
        {
          updateOn: 'submit',
          validators: [Validators.min(0)]
        }
      )
    });

  constructor() {
    effect(() => {
      const value = this.filters();
      if (value) {
        this.filterForm.patchValue(value, { emitEvent: false });
      }
    });
  }

  ngOnInit() {
    this.filterForm.valueChanges
      .pipe(
        takeUntil(this.destroyed$),
        filter(() => this.filterForm.valid),
        //startWith({}),
      ).subscribe(filter => {
        this.filterChange.emit(filter as ProductFilterEvent);
      });
  }

  applyFilters() {
    this.filterForm.markAllAsTouched();
    if (this.filterForm.valid) {
      this.filterChange.emit(this.filterForm.getRawValue() as ProductFilterEvent);
    }
  }

  resetFilters() {
    this.filterForm.reset({ name: '', minPrice: null, maxPrice: null });
    this.applyFilters();
  }

  ngOnDestroy() {
    this.destroyed$.next();
    this.destroyed$.complete();
  }
}
