import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlbumBilling } from './album-billing';

describe('AlbumBilling', () => {
  let component: AlbumBilling;
  let fixture: ComponentFixture<AlbumBilling>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AlbumBilling],
    }).compileComponents();

    fixture = TestBed.createComponent(AlbumBilling);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
