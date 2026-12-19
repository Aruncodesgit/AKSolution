
import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class AlbumBillingService {

  private api = inject(ApiService);

  // Create album order
  createOrder(data: any) {
    return this.api.post<any>(
      'album-billing/createOrder', data
    );
  }

  // Get all album orders
  getOrders() {
    return this.api.get<any>(
      'album-billing/getOrders'
    );
  }

  // Get single album order
  getOrder(id: string) {
    return this.api.get<any>(
      `album-billing/getOrder/${id}`
    );
  }

  // Update actual sheet quantities
  updateActualSheets(id: string, data: any) {
    return this.api.put<any>(
      `album-billing/updateActualSheets/${id}`, data
    );
  }

  // Add payment
  addPayment(id: string, data: any) {
    return this.api.post<any>(
      `album-billing/addPayment/${id}`, data
    );
  }

  // Update order status
  updateOrderStatus(id: string, data: any) {
    return this.api.put<any>(
      `album-billing/updateOrderStatus/${id}`, data
    );
  }

}
