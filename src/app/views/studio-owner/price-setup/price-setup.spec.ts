import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PriceSetup } from './price-setup';

describe('PriceSetup', () => {
  let component: PriceSetup;
  let fixture: ComponentFixture<PriceSetup>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PriceSetup],
    }).compileComponents();

    fixture = TestBed.createComponent(PriceSetup);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
