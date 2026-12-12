import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaymentsTransactions } from './payments-transactions';

describe('PaymentsTransactions', () => {
  let component: PaymentsTransactions;
  let fixture: ComponentFixture<PaymentsTransactions>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentsTransactions],
    }).compileComponents();

    fixture = TestBed.createComponent(PaymentsTransactions);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
