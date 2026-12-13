export interface PricingResponse {
  success: boolean;
  message: string;
  data: PricingItem[];
}

export interface SinglePricingResponse {
  success: boolean;
  message: string;
  data: PricingItem;
}

export interface PricingItem {
  _id: string;
  studioId: string;
  deliveryType: 'INSTANT' | 'LATER';
  serviceType: string;
  itemName: string;
  price: number;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}