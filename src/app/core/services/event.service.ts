import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { EventBooking, EventFilters, EventPayment } from '../../models/request';
import { EventResponse } from '../../models/response/event.response.model';

@Injectable({
  providedIn: 'root'
})
export class EventService {

  private api = inject(ApiService);

  // CREATE EVENT BOOKING
  createEvent(payload: EventBooking) {
    return this.api.post<EventResponse<any>>(
      'event/createEvent',
      payload
    );
  }

  // GET ALL EVENTS
  getEvents(filters: EventFilters = {}) {

    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.set(key, String(value));
      }
    });

    const query = params.toString();

    return this.api.get<EventResponse<any>>(
      `event/getEvents${query ? `?${query}` : ''}`
    );
  }

  // GET EVENT BY ID
  getEventById(id: string) {
    return this.api.get<EventResponse<any>>(
      `event/getEventById/${id}`
    );
  }

  // UPDATE EVENT
  updateEvent(
    id: string,
    payload: Partial<EventBooking>
  ) {
    return this.api.put<EventResponse<any>>(
      `event/updateEvent/${id}`,
      payload
    );
  }

  // CANCEL EVENT
  cancelEvent(id: string) {
    return this.api.patch<EventResponse<any>>(
      `event/cancelEvent/${id}`,
      {}
    );
  }

  // ADD EVENT PAYMENT
  addEventPayment(
    id: string,
    payload: EventPayment
  ) {
    return this.api.post<EventResponse<any>>(
      `event/addPayment/${id}`,
      payload
    );
  }
} 