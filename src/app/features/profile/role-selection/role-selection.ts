import { Component, signal } from '@angular/core';
import { MatCard, MatCardHeader, MatCardTitle, MatCardContent } from '@angular/material/card';
import { MatButton } from '@angular/material/button';

type UserRole = 'parent' | 'rider' | 'both'

@Component({
  imports: [MatCard, MatCardHeader, MatCardTitle, MatCardContent, MatButton],
  selector: 'app-role-selection',
  styleUrl: './role-selection.scss',
  templateUrl: './role-selection.html',
})
export class RoleSelection {
  selectedRole = signal<UserRole | null>(null)

  selectRole(role: UserRole) : void {
    this.selectedRole.set(role)
  }

  continue(): void {
    const role = this.selectedRole()

    if (!role) {
      return
    }

    // to do: save the selected role to DB
    console.log('Selected role:', role)
  }
}
