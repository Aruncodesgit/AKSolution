import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AllBills } from './all-bills';

describe('AllBills', () => {
  let component: AllBills;
  let fixture: ComponentFixture<AllBills>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AllBills],
    }).compileComponents();

    fixture = TestBed.createComponent(AllBills);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
