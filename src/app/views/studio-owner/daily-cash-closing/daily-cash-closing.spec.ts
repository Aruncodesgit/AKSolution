import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DailyCashClosing } from './daily-cash-closing';

describe('DailyCashClosing', () => {
  let component: DailyCashClosing;
  let fixture: ComponentFixture<DailyCashClosing>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DailyCashClosing],
    }).compileComponents();

    fixture = TestBed.createComponent(DailyCashClosing);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
