import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CompleteDialogComponent } from './complete-dialog.component';
import { testProviders } from '../../testing/test-providers';

describe('CompleteDialogComponent', () => {
  let component: CompleteDialogComponent;
  let fixture: ComponentFixture<CompleteDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompleteDialogComponent],
      providers: [...testProviders, NgbActiveModal]
    }).compileComponents();

    fixture = TestBed.createComponent(CompleteDialogComponent);
    component = fixture.componentInstance;
    component.assignment = { assignedAt: '2026-01-01', courseTitleSnapshot: 'Corso' } as never;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
