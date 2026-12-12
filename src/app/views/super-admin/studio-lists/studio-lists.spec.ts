import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StudioLists } from './studio-lists';

describe('StudioLists', () => {
  let component: StudioLists;
  let fixture: ComponentFixture<StudioLists>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudioLists],
    }).compileComponents();

    fixture = TestBed.createComponent(StudioLists);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
