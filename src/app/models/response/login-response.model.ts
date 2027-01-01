import { AuthUser } from '../common/user.model';
export interface AuthStudio {
  studioId: string;
  studioCode: string;
  studioName: string;
  email?: string;
  phone?: string;
  whatsappNumber?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  logo?: string;

  trialStartDate?: string | null;
  trialEndDate?: string | null;
  subscriptionExpiryDate?: string | null;
  subscriptionStartDate?: string | null;
  subscriptionPlan?: string;
  subscriptionStatus?: string; // Add this
}

export interface LoginData {
  accessToken: string;
  user: AuthUser;
  studio: AuthStudio;
}