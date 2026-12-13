
// Pricing response interface
export interface PricingItem {
  _id: string;
  studioId: string;
  itemName: string;
  category: string;
  price: number;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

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