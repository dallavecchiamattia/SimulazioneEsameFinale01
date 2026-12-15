import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SideCartComponent } from './side-cart.component';
import { testProviders } from '../../testing/test-providers';

describe('SideCartComponent', () => {
  let component: SideCartComponent;
  let fixture: ComponentFixture<SideCartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SideCartComponent],
      providers: [testProviders]
    }).compileComponents();

    fixture = TestBed.createComponent(SideCartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show an empty message when the cart is empty', () => {
    expect(fixture.nativeElement.textContent).toContain('Il carrello è vuoto');
  });
});
