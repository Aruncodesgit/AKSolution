import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WelcomeNote } from './welcome-note';

describe('WelcomeNote', () => {
  let component: WelcomeNote;
  let fixture: ComponentFixture<WelcomeNote>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WelcomeNote],
    }).compileComponents();

    fixture = TestBed.createComponent(WelcomeNote);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
