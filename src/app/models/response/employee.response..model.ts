
export interface Employee {
  _id: string;
  studioId: string;
  name: string;
  email: string;
  phone: string;
  role: 'EMPLOYEE';
  preferredLanguage: 'en' | 'kn';
  permissions: string[];
  isActive: boolean;
  isOnline: boolean;
  lastLogin: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateEmployeeResponse {
  success: boolean;
  message: string;
  data: Employee;
}

export interface GetEmployeesResponse {
  success: boolean;
  message: string;
  data: Employee[];
}

export interface UpdateEmployeeResponse {
  success: boolean;
  message: string;
  data: Employee;
}
