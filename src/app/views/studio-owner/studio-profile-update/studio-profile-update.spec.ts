import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StudioProfileUpdate } from './studio-profile-update';

describe('StudioProfileUpdate', () => {
  let component: StudioProfileUpdate;
  let fixture: ComponentFixture<StudioProfileUpdate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudioProfileUpdate],
    }).compileComponents();

    fixture = TestBed.createComponent(StudioProfileUpdate);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
