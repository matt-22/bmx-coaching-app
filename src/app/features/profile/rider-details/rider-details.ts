import { Component } from '@angular/core';
import { MatCard, MatCardContent, MatCardHeader, MatCardTitle } from '@angular/material/card';

@Component({
  imports: [MatCard, MatCardHeader, MatCardTitle, MatCardContent],
  selector: 'app-rider-details',
  styleUrl: './rider-details.scss',
  templateUrl: './rider-details.html',
})
export class RiderDetails {}
