import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CourseFilterComponent } from './course-filter.component';
import { testProviders } from '../../testing/test-providers';

describe('CourseFilterComponent', () => {
  let component: CourseFilterComponent;
  let fixture: ComponentFixture<CourseFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CourseFilterComponent],
      providers: [testProviders]
    }).compileComponents();

    fixture = TestBed.createComponent(CourseFilterComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
