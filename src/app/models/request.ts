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
  itemName: string;
  category: string;
  price: number;
  description?: string;
}
