import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegisterComponent } from './register.component';
import { testProviders } from '../../testing/test-providers';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterComponent],
      providers: [testProviders]
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should require matching passwords', () => {
    component.registerForm.patchValue({
      firstName: 'Mario',
      lastName: 'Rossi',
      username: 'mario@example.com',
      password: 'Password1!',
      confirmPassword: 'Password2!'
    });

    expect(component.registerForm.hasError('passwordsMismatch')).toBe(true);
  });

  it('should validate the password pattern', () => {
    component.registerForm.controls.password.setValue('password');
    expect(component.registerForm.controls.password.hasError('passwordPattern')).toBe(true);

    component.registerForm.controls.password.setValue('Password1!');
    expect(component.registerForm.controls.password.hasError('passwordPattern')).toBe(false);
  });
});
