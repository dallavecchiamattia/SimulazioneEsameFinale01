import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IfAuthenticatedDirective } from './if-authenticated.directive';
import { AuthServiceStub, testProviders, TEST_USER } from '../testing/test-providers';
import { AuthService } from '../services/auth.service';

@Component({
  template: `<span *ifAuthenticated>contenuto privato</span>
             <span *ifAuthenticated="false">contenuto pubblico</span>`,
  imports: [IfAuthenticatedDirective]
})
class TestHostComponent {}

describe('IfAuthenticatedDirective', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let authSrv: AuthServiceStub;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [testProviders]
    }).compileComponents();

    authSrv = TestBed.inject(AuthService) as unknown as AuthServiceStub;
    fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
  });

  it('should hide private content for anonymous users', () => {
    expect(fixture.nativeElement.textContent).not.toContain('contenuto privato');
    expect(fixture.nativeElement.textContent).toContain('contenuto pubblico');
  });

  it('should show private content for authenticated users', async () => {
    authSrv.setUser(TEST_USER);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('contenuto privato');
  });
});
