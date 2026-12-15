import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NavbarComponent } from './navbar.component';
import { AuthServiceStub, TEST_ADMIN, TEST_USER, testProviders } from '../../testing/test-providers';
import { AuthService } from '../../services/auth.service';

describe('NavbarComponent', () => {
  let component: NavbarComponent;
  let fixture: ComponentFixture<NavbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [testProviders]
    }).compileComponents();

    fixture = TestBed.createComponent(NavbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show only login and register links for anonymous users', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Academy');
    expect(text).toContain('Login');
    expect(text).not.toContain('Registrazione');
    expect(text).not.toContain('Dashboard');
    expect(text).not.toContain('Catalogo corsi');
  });

  it('should show employee links for a user', async () => {
    (TestBed.inject(AuthService) as unknown as AuthServiceStub).setUser(TEST_USER);
    fixture.detectChanges();
    await fixture.whenStable();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Dashboard');
    expect(text).toContain('I miei corsi');
    expect(text).not.toContain('Catalogo corsi');
    expect(text).not.toContain('Statistiche');
  });

  it('should show referent links for an admin', async () => {
    (TestBed.inject(AuthService) as unknown as AuthServiceStub).setUser(TEST_ADMIN);
    fixture.detectChanges();
    await fixture.whenStable();
    const text = fixture.nativeElement.textContent;
    for (const label of ['Dashboard', 'Catalogo corsi', 'Assegnazioni', 'Dipendenti', 'Statistiche']) {
      expect(text).toContain(label);
    }
    expect(text).not.toContain('I miei corsi');
  });
});
