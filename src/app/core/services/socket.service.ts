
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

export interface AlbumCreatedEvent {
  albumId: string;
}

export interface AlbumPaymentUpdatedEvent {
  albumId: string;
}

export interface EventCreatedEvent {
  eventId: string;
}

export interface EventPaymentUpdatedEvent {
  eventId: string;
}

export interface ExpenseCreatedEvent {
  expenseId: string;
}

export interface CashTransactionCreatedEvent {
  transactionId: string;
  transactionType: string;
  amount: number;
}

export interface RefundCreatedEvent {
  refundId: string;
  sourceModule: string;
  referenceId: string;
  referenceNumber: string;
  paymentId: string;
  amount: number;
  paymentMethod: 'CASH' | 'UPI';
  transactionDate: string;
}

@Injectable({
  providedIn: 'root'
})
export class SocketService {

  private socket: Socket | null = null;
  private currentToken: string | null = null;

  private readonly socketUrl = 'https://aksolution-backend.vercel.app';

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
    path: '/api/socket-io/socket.io',
    transports: ['websocket'],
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


  // Album created
onAlbumCreated(callback: (data: AlbumCreatedEvent) => void): () => void {
  if (!this.socket) return () => {};

  this.socket.on('album:created', callback);

  return () => {
    this.socket?.off('album:created', callback);
  };
}

// Album payment updated
onAlbumPaymentUpdated(
  callback: (data: AlbumPaymentUpdatedEvent) => void
): () => void {
  if (!this.socket) return () => {};

  this.socket.on('album:payment-updated', callback);

  return () => {
    this.socket?.off('album:payment-updated', callback);
  };
}

// Event booking created
onEventCreated(callback: (data: EventCreatedEvent) => void): () => void {
  if (!this.socket) return () => {};

  this.socket.on('event:created', callback);

  return () => {
    this.socket?.off('event:created', callback);
  };
}

// Event payment updated
onEventPaymentUpdated(
  callback: (data: EventPaymentUpdatedEvent) => void
): () => void {
  if (!this.socket) return () => {};

  this.socket.on('event:payment-updated', callback);

  return () => {
    this.socket?.off('event:payment-updated', callback);
  };
}

// Expense created
onExpenseCreated(
  callback: (data: ExpenseCreatedEvent) => void
): () => void {
  if (!this.socket) return () => {};

  this.socket.on('expense:created', callback);

  return () => {
    this.socket?.off('expense:created', callback);
  };
}


onCashTransactionCreated(
  callback: (data: CashTransactionCreatedEvent) => void
): () => void {

  if (!this.socket) return () => {};

  this.socket.on('cash:transaction-created', callback);

  return () => {
    this.socket?.off('cash:transaction-created', callback);
  };
}

onRefundCreated(
  callback: (data: RefundCreatedEvent) => void
): () => void {

  if (!this.socket) return () => {};

  this.socket.on('refund:created', callback);

  return () => {
    this.socket?.off('refund:created', callback);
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
