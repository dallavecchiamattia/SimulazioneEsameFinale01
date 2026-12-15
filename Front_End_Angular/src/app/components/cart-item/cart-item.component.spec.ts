import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CartItemComponent } from './cart-item.component';
import { testProviders } from '../../testing/test-providers';
import { CartItem } from '../../entities';

const item: CartItem = {
  id: 'cart-1',
  quantity: 2,
  product: {
    id: 'product-1',
    name: 'Prodotto di test',
    description: 'Descrizione',
    netPrice: 10,
    weight: 100,
    discount: 0
  }
};

describe('CartItemComponent', () => {
  let component: CartItemComponent;
  let fixture: ComponentFixture<CartItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CartItemComponent],
      providers: [testProviders]
    }).compileComponents();

    fixture = TestBed.createComponent(CartItemComponent);
    fixture.componentRef.setInput('item', item);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the product name', () => {
    expect(fixture.nativeElement.textContent).toContain('Prodotto di test');
  });
});
