
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { EventBooking, EventFilters, EventPayment } from '../../models/request'; 
import { EventResponse } from '../../models/response/event.response.model';


 

@Injectable({
  providedIn: 'root'
})
export class EventService {

  private http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:5000/api/event';

  // =====================================
  // CREATE EVENT BOOKING
  // POST /api/event/createEvent
  // =====================================

  createEvent(payload: EventBooking): Observable<EventResponse<any>> {

    return this.http.post<EventResponse<any>>(
      `${this.apiUrl}/createEvent`,
      payload,
      { withCredentials: true }
    );
  }

  // =====================================
  // GET ALL EVENTS
  // GET /api/event/getEvents
  // =====================================

  getEvents(filters: EventFilters = {}): Observable<EventResponse<any>> {
  let params = new HttpParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params = params.set(key, String(value));
    }
  });

  return this.http.get<EventResponse<any>>(
    `${this.apiUrl}/getEvents`,
    {
      params,
      withCredentials: true
    }
  );
}

  // =====================================
  // GET EVENT BY ID
  // GET /api/event/getEventById/:id
  // =====================================

  getEventById(id: string): Observable<EventResponse<any>> {

    return this.http.get<EventResponse<any>>(
      `${this.apiUrl}/getEventById/${id}`,
      { withCredentials: true }
    );
  }

  // =====================================
  // UPDATE EVENT
  // PUT /api/event/updateEvent/:id
  // =====================================

  updateEvent(
    id: string,
    payload: Partial<EventBooking>
  ): Observable<EventResponse<any>> {

    return this.http.put<EventResponse<any>>(
      `${this.apiUrl}/updateEvent/${id}`,
      payload,
      { withCredentials: true }
    );
  }

  // =====================================
  // CANCEL EVENT
  // PATCH /api/event/cancelEvent/:id
  // =====================================

  cancelEvent(id: string): Observable<EventResponse<any>> {

    return this.http.patch<EventResponse<any>>(
      `${this.apiUrl}/cancelEvent/${id}`,
      {},
      { withCredentials: true }
    );
  }

  // =====================================
  // ADD EVENT PAYMENT
  // POST /api/event/addPayment/:id
  // =====================================

  addEventPayment(
    id: string,
    payload: EventPayment
  ): Observable<EventResponse<any>> {

    return this.http.post<EventResponse<any>>(
      `${this.apiUrl}/addPayment/${id}`,
      payload,
      { withCredentials: true }
    );
  }

}
