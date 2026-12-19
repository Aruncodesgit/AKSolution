import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlbumPricingComponent } from './album-pricing';

describe('AlbumPricing', () => {
  let component: AlbumPricingComponent;
  let fixture: ComponentFixture<AlbumPricingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AlbumPricingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AlbumPricingComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
