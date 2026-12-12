import { AuthUser } from '../common/user.model';

export interface AuthStudio {
  studioId: string;
  studioCode: string;
  studioName: string;
  subscriptionPlan: string;
  subscriptionStatus: string;
  trialEndDate: string;
}

export interface LoginData {
  accessToken: string;
  user: AuthUser;
  studio: AuthStudio;
}