import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IncomeLedger } from './income-ledger';

describe('IncomeLedger', () => {
  let component: IncomeLedger;
  let fixture: ComponentFixture<IncomeLedger>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IncomeLedger],
    }).compileComponents();

    fixture = TestBed.createComponent(IncomeLedger);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
