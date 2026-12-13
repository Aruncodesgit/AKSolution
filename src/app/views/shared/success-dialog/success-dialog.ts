
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface SuccessDialogData {
  title: string;
  message: string;
  description?: string;
  details?: {
    label: string;
    value: string;
  }[];
}

@Component({
  selector: 'app-success-dialog',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './success-dialog.html',
  styleUrl: './success-dialog.scss'
})
export class SuccessDialog {

  @Input() visible = false;
  @Input() data: SuccessDialogData = {
    title: 'Success!',
    message: 'Your changes have been saved.',
    description: 'Everything is up to date.'
  };

  @Output() closed = new EventEmitter<void>();

  close(): void {
    this.closed.emit();
  }
}
