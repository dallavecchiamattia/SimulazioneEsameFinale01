import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductTableComponent } from './product-table.component';
import { productTestProviders, SAMPLE_PRODUCT } from '../../testing/test-providers';

describe('ProductTableComponent', () => {
  let component: ProductTableComponent;
  let fixture: ComponentFixture<ProductTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductTableComponent],
      providers: [productTestProviders]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render products in the table', async () => {
    // La tabella applica un debounce di 250ms prima di chiamare l'API.
    await new Promise(resolve => setTimeout(resolve, 400));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(SAMPLE_PRODUCT.name);
  });
});
