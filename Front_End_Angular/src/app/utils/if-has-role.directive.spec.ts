import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IfHasRoleDirective } from './if-has-role.directive';
import { AuthServiceStub, testProviders, TEST_ADMIN } from '../testing/test-providers';
import { AuthService } from '../services/auth.service';

@Component({
  template: `<span *ifHasRole="'admin'">admin only</span>`,
  imports: [IfHasRoleDirective]
})
class TestHostComponent {}

describe('IfHasRoleDirective', () => {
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

  it('should hide admin content for anonymous users', () => {
    expect(fixture.componentInstance).toBeTruthy();
    expect(fixture.nativeElement.textContent).not.toContain('admin only');
  });

  it('should show admin content for admins', async () => {
    authSrv.setUser(TEST_ADMIN);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('admin only');
  });
});
