import { Component } from '@angular/core';
import { MaterialFormModule } from '../../../material/material';

@Component({
  imports: [MaterialFormModule],
  selector: 'app-create-plan',
  styleUrl: './create-plan.scss',
  templateUrl: './create-plan.html',
})
export class CreatePlan {}
