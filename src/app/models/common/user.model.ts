export interface AuthUser {
  userId: string;
  name: string;
  email: string;
  phone: string;
  role: 'STUDIO_OWNER' | 'EMPLOYEE';
  preferredLanguage: 'en' | 'kn';
   permissions: string[];
}