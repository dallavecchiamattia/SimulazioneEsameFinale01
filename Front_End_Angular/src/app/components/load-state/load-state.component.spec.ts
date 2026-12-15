import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadStateComponent } from './load-state.component';
import { testProviders } from '../../testing/test-providers';

describe('LoadStateComponent', () => {
  let component: LoadStateComponent;
  let fixture: ComponentFixture<LoadStateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadStateComponent],
      providers: [testProviders]
    }).compileComponents();

    fixture = TestBed.createComponent(LoadStateComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
