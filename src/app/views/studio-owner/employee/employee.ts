
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EmployeeService } from '../../../core/services/employee.service';
import { CreateEmployeeRequest, UpdateEmployeePermissionsRequest, UpdateEmployeeRequest } from '../../../models/request';
  

type PanelMode = 'ADD' | 'EDIT' | 'PERMISSIONS';

interface EmployeeForm {
  name: string;
  email: string;
  phone: string;
  password: string;
  preferredLanguage: 'en' | 'kn';
  isActive: boolean;
}

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-employee',
  styleUrl: './employee.scss',
  templateUrl: './employee.html',
})
export class Employee implements OnInit {

  private employeeService = inject(EmployeeService);
  private cdr = inject(ChangeDetectorRef)
  panelMode: PanelMode = 'ADD';

  employees: any[] = [];

  selectedEmployee: any | null = null;
  selectedPermissions: string[] = [];

  isLoading = false;
  isSaving = false;

  successMessage = '';
  errorMessage = '';

  employeeForm: EmployeeForm = this.emptyEmployeeForm();

  permissionModules = [
    { key: 'DASHBOARD', label: 'Dashboard', description: 'View studio dashboard', icon: 'bi-speedometer2' },
    { key: 'ANALYTICS', label: 'Analytics', description: 'View studio analytics', icon: 'bi-bar-chart' }, 
    { key: 'STUDIO_BILLING', label: 'Studio Billing', description: 'Create and manage studio bills', icon: 'bi-receipt' },
    { key: 'ALBUM_BILLING', label: 'Album Billing', description: 'Manage album payments and bills', icon: 'bi-images' }, 
    { key: 'EVENT', label: 'Events', description: 'Manage studio events', icon: 'bi-calendar-event' },
    { key: 'EMPLOYEE', label: 'Employee', description: 'Manage and add employee', icon: 'bi-camera' },
    { key: 'LEDGER', label: 'Ledger', description: 'View and manage ledger', icon: 'bi-receipt' },
    { key: 'REFUND', label: 'Refund', description: 'View and manage refund', icon: 'bi-receipt' },
    { key: 'EXPENSES', label: 'Expenses', description: 'View and manage expenses', icon: 'bi-receipt' },
    { key: 'GALLERY', label: 'Gallery', description: 'Manage and view gallery', icon: 'bi-receipt' },
    { key: 'ALBUM_APPROVAL', label: 'Album Approvals', description: 'View and manage album approvals', icon: 'bi-receipt' },
    { key: 'STUDIO_SETTINGS', label: 'Studio Settings', description: 'Manage studio Settings', icon: 'bi-camera' },
    { key: 'SUBSCRIPTION_PLANS', label: 'Subscription & Plans', description: 'Manage and view subscription', icon: 'bi-camera' },
    { key: 'COUPONS', label: 'Coupons', description: 'Manage and view coupons', icon: 'bi-camera' },
  ];

  ngOnInit(): void {
    this.getEmployees();
  }

  emptyEmployeeForm(): EmployeeForm {
    return {
      name: '',
      email: '',
      phone: '',
      password: '',
      preferredLanguage: 'en',
      isActive: true
    };
  }

  get allPermissionsSelected(): boolean {
    return this.selectedPermissions.length === this.permissionModules.length;
  }

  // GET EMPLOYEES
  getEmployees(): void {
    this.isLoading = true;

    this.employeeService.getEmployees().subscribe({
      next: (response) => {
        this.employees = response.data || [];
        this.isLoading = false;
        this.cdr.detectChanges()
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.message || 'Failed to load employees';
      }
    });
  }

  // OPEN ADD PANEL
  openAddEmployee(): void {
    this.clearMessages();
    this.panelMode = 'ADD';
    this.selectedEmployee = null;
    this.employeeForm = this.emptyEmployeeForm();
  }

  // OPEN EDIT PANEL
  openEditEmployee(employee: any): void {
    this.clearMessages();
    this.panelMode = 'EDIT';
    this.selectedEmployee = employee;

    this.employeeForm = {
      name: employee.name,
      email: employee.email,
      phone: employee.phone || '',
      password: '',
      preferredLanguage: employee.preferredLanguage || 'en',
      isActive: employee.isActive
    };
  }

  // OPEN PERMISSIONS PANEL
  openPermissions(employee: any): void {
    this.clearMessages();
    this.panelMode = 'PERMISSIONS';
    this.selectedEmployee = employee;
    this.selectedPermissions = [...(employee.permissions || [])];
  }

  // TOGGLE SINGLE PERMISSION
  togglePermission(key: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;

    if (checked) {
      if (!this.selectedPermissions.includes(key)) {
        this.selectedPermissions = [...this.selectedPermissions, key];
      }
    } else {
      this.selectedPermissions = this.selectedPermissions.filter(
        permission => permission !== key
      );
    }
  }

  // SELECT / DESELECT ALL
  toggleAllPermissions(): void {
    this.selectedPermissions = this.allPermissionsSelected
      ? []
      : this.permissionModules.map(module => module.key);
  }

  // SAVE EMPLOYEE - CREATE / UPDATE
  saveEmployee(): void {
    this.clearMessages();

    if (!this.employeeForm.name.trim()) {
      this.errorMessage = 'Employee name is required';
      return;
    }

    if (!this.employeeForm.email.trim()) {
      this.errorMessage = 'Email address is required';
      return;
    }

    if (this.panelMode === 'ADD') {
      if (!this.employeeForm.password || this.employeeForm.password.length < 8) {
        this.errorMessage = 'Password must contain at least 8 characters';
        return;
      }

      const payload: CreateEmployeeRequest = {
        name: this.employeeForm.name.trim(),
        email: this.employeeForm.email.trim(),
        phone: this.employeeForm.phone.trim(),
        password: this.employeeForm.password,
        permissions: []
      };

      this.isSaving = true;

      this.employeeService.createEmployee(payload).subscribe({
        next: (response) => {
          this.isSaving = false;
          this.successMessage = response.message || 'Employee created successfully';
          this.resetPanel();
          this.getEmployees();
          this.cdr.detectChanges()
        },
        error: (error) => {
          this.isSaving = false;
          this.errorMessage = error.error?.message || 'Failed to create employee';
        }
      });

    } else if (this.panelMode === 'EDIT' && this.selectedEmployee) {

      const payload: UpdateEmployeeRequest = {
        name: this.employeeForm.name.trim(),
        email: this.employeeForm.email.trim(),
        phone: this.employeeForm.phone.trim(),
        preferredLanguage: this.employeeForm.preferredLanguage,
        isActive: this.employeeForm.isActive
      };

      this.isSaving = true;

      this.employeeService.updateEmployee(
        this.selectedEmployee._id,
        payload
      ).subscribe({
        next: (response) => {
          this.isSaving = false;
          this.successMessage = response.message || 'Employee updated successfully';
          this.resetPanel(); 
          setTimeout(() => {
            this.successMessage = ''
          }, 1000);
          this.getEmployees(); 
          this.cdr.detectChanges()
        },
        error: (error) => {
          this.isSaving = false;
          this.errorMessage = error.error?.message || 'Failed to update employee';
        }
      });
    }
  }

  // UPDATE PERMISSIONS
  updatePermissions(): void {
    if (!this.selectedEmployee) {
      return;
    }

    this.clearMessages();

    const payload: UpdateEmployeePermissionsRequest = {
      permissions: this.selectedPermissions
    };

    this.isSaving = true;

    this.employeeService.updateEmployeePermissions(
      this.selectedEmployee._id,
      payload
    ).subscribe({
      next: (response) => {
        this.isSaving = false;
        this.successMessage = response.message || 'Permissions updated successfully';
        this.resetPanel();
        this.getEmployees();
         setTimeout(() => {
            this.successMessage = ''
          }, 1000);
          this.cdr.detectChanges()
      },
      error: (error) => {
        this.isSaving = false;
        this.errorMessage = error.error?.message || 'Failed to update permissions';
      }
    });
  }

  // RESET PANEL
  resetPanel(): void {
    this.panelMode = 'ADD';
    this.selectedEmployee = null;
    this.selectedPermissions = [];
    this.employeeForm = this.emptyEmployeeForm();
  }

  clearMessages(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }
}
