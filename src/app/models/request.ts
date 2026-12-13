export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  studioName: string;
  email: string;
  password: string;
}


export interface PricingRequest {
  deliveryType: 'INSTANT' | 'LATER';
  serviceType: string;
  itemName: string;
  price: number;
  description?: string;
}
