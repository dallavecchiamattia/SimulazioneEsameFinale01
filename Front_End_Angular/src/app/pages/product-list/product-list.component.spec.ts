import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductListComponent } from './product-list.component';
import { productTestProviders, SAMPLE_PRODUCT } from '../../testing/test-providers';

describe('ProductListComponent', () => {
  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductListComponent],
      providers: [productTestProviders]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render products from the API', async () => {
    // La lista applica un debounce di 250ms ai filtri prima di chiamare l'API.
    await new Promise(resolve => setTimeout(resolve, 400));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(SAMPLE_PRODUCT.name);
  });
});
