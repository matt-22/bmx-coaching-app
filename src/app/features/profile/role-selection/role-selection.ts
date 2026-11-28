import { Component, inject, signal } from '@angular/core';
import { MatCard, MatCardHeader, MatCardTitle, MatCardContent } from '@angular/material/card';
import { MatButton } from '@angular/material/button';
import { RoleSelectionService } from './role-selection-service';

type UserRole = 'parent' | 'rider' | 'both'

@Component({
  imports: [MatCard, MatCardHeader, MatCardTitle, MatCardContent, MatButton],
  selector: 'app-role-selection',
  styleUrl: './role-selection.scss',
  templateUrl: './role-selection.html',
})
export class RoleSelection {
  private readonly roleSelectionService = inject(RoleSelectionService)

  selectedRole = signal<UserRole | null>(null)
  saving = signal(false)
  error = signal<string | null>(null)

  selectRole(role: UserRole) : void {
    this.selectedRole.set(role)
    this.error.set(null)
  }

  continue(): void {

    const selection = this.selectedRole()
    
    if (!selection || this.saving()) {
      return
    }

    this.saving.set(true)
    this.error.set(null)

    this.roleSelectionService.saveRoles(selection).subscribe({
      next: response => {
        console.log('Roles saved successfully:', response.user.roles)

        this.saving.set(false)

        // todo: navigate to next onboarding page
      },
      error: err => {
        console.error('Error saving roles:', err)

        this.error.set(
          err.error?.message ?? 'Unable to save your selection. Pleast try again.'
        )
        this.saving.set(false)
      }
    })

  }
}
