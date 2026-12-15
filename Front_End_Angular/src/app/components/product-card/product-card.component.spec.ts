import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductCardComponent } from './product-card.component';
import { productTestProviders, SAMPLE_PRODUCT } from '../../testing/test-providers';

describe('ProductCardComponent', () => {
  let component: ProductCardComponent;
  let fixture: ComponentFixture<ProductCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductCardComponent],
      providers: [productTestProviders]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductCardComponent);
    fixture.componentRef.setInput('product', SAMPLE_PRODUCT);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render product name and description', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain(SAMPLE_PRODUCT.name);
    expect(text).toContain(SAMPLE_PRODUCT.description);
  });
});
