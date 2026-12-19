import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlbumAllBills } from './album-all-bills';

describe('AlbumAllBills', () => {
  let component: AlbumAllBills;
  let fixture: ComponentFixture<AlbumAllBills>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AlbumAllBills],
    }).compileComponents();

    fixture = TestBed.createComponent(AlbumAllBills);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
