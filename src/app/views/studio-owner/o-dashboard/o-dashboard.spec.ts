import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ODashboard } from './o-dashboard';

describe('ODashboard', () => {
  let component: ODashboard;
  let fixture: ComponentFixture<ODashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ODashboard],
    }).compileComponents();

    fixture = TestBed.createComponent(ODashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
