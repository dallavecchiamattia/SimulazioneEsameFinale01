import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NavUserComponent } from './nav-user.component';
import { testProviders, TEST_USER } from '../../testing/test-providers';

describe('NavUserComponent', () => {
  let component: NavUserComponent;
  let fixture: ComponentFixture<NavUserComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavUserComponent],
      providers: [testProviders]
    }).compileComponents();

    fixture = TestBed.createComponent(NavUserComponent);
    fixture.componentRef.setInput('user', TEST_USER);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the user full name', () => {
    expect(fixture.nativeElement.textContent).toContain('Mario Rossi');
  });
});
