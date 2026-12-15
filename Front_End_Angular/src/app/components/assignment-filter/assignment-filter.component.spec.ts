import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AssignmentFilterComponent } from './assignment-filter.component';
import { testProviders } from '../../testing/test-providers';

describe('AssignmentFilterComponent', () => {
  let component: AssignmentFilterComponent;
  let fixture: ComponentFixture<AssignmentFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssignmentFilterComponent],
      providers: [testProviders]
    }).compileComponents();

    fixture = TestBed.createComponent(AssignmentFilterComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
