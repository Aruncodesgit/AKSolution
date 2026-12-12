import { Component } from '@angular/core';
import { FullCalendarModule, CalendarOptions } from '@fullcalendar/angular';
import dayGridPlugin from '@fullcalendar/angular/daygrid';
import timeGridPlugin from '@fullcalendar/angular/timegrid';
import interactionPlugin from '@fullcalendar/angular/interaction';
import themePlugin from '@fullcalendar/angular/themes/monarch';
@Component({
  selector: 'app-event-booking',
  standalone: true,
  imports: [FullCalendarModule],
  templateUrl: './event-booking.html',
  styleUrl: './event-booking.scss'
})
export class EventBooking {
  calendarOptions: CalendarOptions = {
  plugins: [
    themePlugin,
  dayGridPlugin,
  timeGridPlugin,
  interactionPlugin
  ],

  initialView: 'dayGridMonth',

  headerToolbar: {
    left: 'prev,next today',
    center: 'title',
    right: 'dayGridMonth,timeGridWeek,timeGridDay'
  },

  buttons: {
    today: {
      text: 'Today'
    },
    dayGridMonth: {
      text: 'Month'
    },
    timeGridWeek: {
      text: 'Week'
    },
    timeGridDay: {
      text: 'Day'
    }
  },

  height: 'auto',
  fixedWeekCount: false,
  dayMaxEvents: 2,
  nowIndicator: true,
  selectable: true,

  events: [
    {
      id: '1',
      title: 'Wedding - Rahul',
      start: '2026-12-14T10:00:00',
      backgroundColor: '#873fe0',
      borderColor: '#873fe0'
    },
    {
      id: '2',
      title: 'Birthday - Priya',
      start: '2026-12-16T17:00:00',
      backgroundColor: '#299b70',
      borderColor: '#299b70'
    },
    {
      id: '3',
      title: 'Reception - Vikram',
      start: '2026-12-18T19:00:00',
      backgroundColor: '#e49a38',
      borderColor: '#e49a38'
    }
  ],

  dateClick: (info) => {
    this.onDateClick(info.dateStr);
  },

  eventClick: (info) => {
    alert('Selected booking: ' + info.event.title);
  }
};
   

  onDateClick(date: string): void {
    alert('Create a booking for: ' + date);
    // Later: open Add Booking form with this date prefilled.
  }

  addBooking(): void {
    alert('Open Add Booking form here.');
    // Later: navigate to your Add Booking page.
  }
}