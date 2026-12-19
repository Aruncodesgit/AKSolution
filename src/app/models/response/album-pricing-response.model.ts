export interface AlbumPricingList {
  _id: string;
  albumSize: string;
  photoSource: 'CUSTOMER_PHOTOS' | 'STUDIO_OUTDOOR';
  padPrice: number;
  regularSheetPrice: number;
  creationSheetPrice: number;
  specialSheetPrice: number;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AlbumPricingResponse {
  success: boolean;
  message: string;
  data: AlbumPricingList[];
}

export interface SingleAlbumPricingResponse {
  success: boolean;
  message: string;
  data: AlbumPricingList;
}