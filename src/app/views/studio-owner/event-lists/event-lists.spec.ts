import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EventLists } from './event-lists';

describe('EventLists', () => {
  let component: EventLists;
  let fixture: ComponentFixture<EventLists>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EventLists],
    }).compileComponents();

    fixture = TestBed.createComponent(EventLists);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
