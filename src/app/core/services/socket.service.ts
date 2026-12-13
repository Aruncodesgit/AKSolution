
import { Injectable, signal } from '@angular/core';
import { io, Socket } from 'socket.io-client';

export interface BillCreatedEvent {
  billId: string;
  billNumber: string;
  grandTotal: number;
}

export interface BillPaymentUpdatedEvent {
  billId: string;
  balanceDue: number;
  paymentStatus: 'PAID' | 'PARTIAL' | 'UNPAID';
}

@Injectable({
  providedIn: 'root'
})
export class SocketService {

  private socket: Socket | null = null;
  private currentToken: string | null = null;

  private readonly socketUrl = 'http://localhost:5000';

  connectionStatus = signal<
    'connecting' | 'connected' | 'disconnected' | 'error'
  >('disconnected');

  connect(token: string): void {

    if (!token) return;

    if (this.socket?.connected && this.currentToken === token) {
      return;
    }

    if (this.socket) {
      this.currentToken = token;
      this.socket.auth = { token };

      if (this.socket.connected) {
        this.socket.disconnect();
      }

      this.connectionStatus.set('connecting');
      this.socket.connect();
      return;
    }

    this.currentToken = token;
    this.connectionStatus.set('connecting');

    this.socket = io(this.socketUrl, {
      autoConnect: false,
      withCredentials: true,
      auth: { token },
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000
    });

    this.socket.on('connect', () => {
      this.connectionStatus.set('connected');
      console.log('Socket connected:', this.socket?.id);
    });

    this.socket.on('disconnect', (reason) => {
      this.connectionStatus.set('disconnected');
      console.log('Socket disconnected:', reason);
    });

    this.socket.on('connect_error', (error) => {
      this.connectionStatus.set('error');
      console.error('Socket connection error:', error.message);
    });

    this.socket.on('reconnect_attempt', () => {
      this.connectionStatus.set('connecting');
    });

    this.socket.connect();
  }

  // Listen for newly created bills
  onBillCreated(
    callback: (data: BillCreatedEvent) => void
  ): () => void {

    if (!this.socket) return () => {};

    this.socket.on('bill:created', callback);

    return () => {
      this.socket?.off('bill:created', callback);
    };
  }

  // Listen for payment updates
  onBillPaymentUpdated(
    callback: (data: BillPaymentUpdatedEvent) => void
  ): () => void {

    if (!this.socket) return () => {};

    this.socket.on('bill:payment-updated', callback);

    return () => {
      this.socket?.off('bill:payment-updated', callback);
    };
  }

  disconnect(): void {

    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.currentToken = null;
    }

    this.connectionStatus.set('disconnected');
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }
}
