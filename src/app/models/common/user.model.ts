export interface AuthUser {
  userId: string;
  name: string;
  email: string;
  phone: string;
  role: 'SUPER_ADMIN' | 'STUDIO_OWNER' | 'EMPLOYEE';
  preferredLanguage: 'en' | 'kn';
   permissions: string[];
}