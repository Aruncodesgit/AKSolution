import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PricingPlan } from './pricing-plan';

describe('PricingPlan', () => {
  let component: PricingPlan;
  let fixture: ComponentFixture<PricingPlan>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PricingPlan],
    }).compileComponents();

    fixture = TestBed.createComponent(PricingPlan);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
