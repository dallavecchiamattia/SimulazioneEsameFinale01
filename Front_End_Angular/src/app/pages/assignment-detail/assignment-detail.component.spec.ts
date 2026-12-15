import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AssignmentDetailComponent } from './assignment-detail.component';
import { testProviders } from '../../testing/test-providers';

describe('AssignmentDetailComponent', () => {
  let component: AssignmentDetailComponent;
  let fixture: ComponentFixture<AssignmentDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssignmentDetailComponent],
      providers: [testProviders]
    }).compileComponents();

    fixture = TestBed.createComponent(AssignmentDetailComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
