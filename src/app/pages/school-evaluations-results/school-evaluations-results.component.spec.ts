import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SchoolEvaluationsResultsComponent } from './school-evaluations-results.component';

describe('SchoolEvaluationsResultsComponent', () => {
  let component: SchoolEvaluationsResultsComponent;
  let fixture: ComponentFixture<SchoolEvaluationsResultsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SchoolEvaluationsResultsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SchoolEvaluationsResultsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
