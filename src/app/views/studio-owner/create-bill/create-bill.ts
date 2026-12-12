import { Component } from '@angular/core';
import { MaterialFormModule } from '../../../material/material';

@Component({
  imports: [MaterialFormModule],
  selector: 'app-create-bill',
  styleUrl: './create-bill.scss',
  templateUrl: './create-bill.html',
})
export class CreateBill {}
