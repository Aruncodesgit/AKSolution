
import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { CreateEmployeeRequest, UpdateEmployeePermissionsRequest, UpdateEmployeeRequest } from '../../models/request';
import { CreateEmployeeResponse, GetEmployeesResponse, UpdateEmployeeResponse } from '../../models/response/employee.response..model';
  

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {

  private api = inject(ApiService);

  // CREATE EMPLOYEE
  createEmployee(data: CreateEmployeeRequest) {
    return this.api.post<CreateEmployeeResponse>(
      'employee/create',
      data
    );
  }

  // GET EMPLOYEE LIST
  getEmployees() {
    return this.api.get<GetEmployeesResponse>(
      'employee/list'
    );
  }

  // UPDATE EMPLOYEE
  updateEmployee(id: string, data: UpdateEmployeeRequest) {
    return this.api.put<UpdateEmployeeResponse>(
      `employee/update/${id}`,
      data
    );
  }

  // UPDATE EMPLOYEE PERMISSIONS
  updateEmployeePermissions(
    id: string,
    data: UpdateEmployeePermissionsRequest
  ) {
    return this.api.put<UpdateEmployeeResponse>(
      `employee/update-permissions/${id}`,
      data
    );
  }

}
