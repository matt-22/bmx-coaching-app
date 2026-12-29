import { Component, inject, OnInit, signal } from '@angular/core';
import { MatCard, MatCardHeader, MatCardTitle, MatCardContent, MatCardActions } from '@angular/material/card';
import { ProfileService } from '../profile-service';
import { initialData, profileSchema, ProfileUserModel } from '@app/models/profile-user';
import { form, FormRoot, FormField, submit } from '@angular/forms/signals';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatAnchor } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { firstValueFrom } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  imports: [MatCard, MatCardHeader, MatCardTitle, MatCardContent, FormRoot, MatFormField, MatLabel, MatInput, FormField, MatAnchor, MatCardActions, MatIcon],
  selector: 'app-my-details',
  styleUrl: './my-details.scss',
  templateUrl: './my-details.html',
})
export class MyDetails implements OnInit {
  private readonly profileService = inject(ProfileService)

  protected readonly apiError = signal<string | null>(null)
  protected readonly saveSuccess = signal(false)

  readonly userDetails = signal<ProfileUserModel | null>(null)

  readonly loading = signal(true)
  readonly isEditing = signal(false)
  readonly error = signal<string | null>(null)

  readonly profileModel = signal<ProfileUserModel>(initialData)

  readonly userDetailsForm = form(this.profileModel, profileSchema)

  editDetails() {
    this.isEditing.set(true)
  }

  cancelEdit() {
    this.isEditing.set(false)
  }

  ngOnInit(): void {
    this.profileService.getMyProfile().subscribe({
      next: (profileData) => {
        console.log('Profile API response (from my-details component):', profileData)

        this.profileModel.set({
          user: {
            id: profileData.user.id,
            firstName: profileData.user.firstName ?? '',
            lastName: profileData.user.lastName ?? '',
            email: profileData.user.email,
            phone: profileData.user.phone ?? '',
            roles: profileData.user.roles ?? []
          }
        })
        this.loading.set(false)
      },
      error: (err) => {
        console.error('Failed to load profile:', err)
        this.error.set('Unable to load your profile.')
        this.loading.set(false)
      }
    })
  }

  protected onSubmit(event: Event): void {
    event.preventDefault // prevent browser from doing a full page refresh on submit
    this.apiError.set(null)
    this.saveSuccess.set(false)

    submit(this.userDetailsForm, async () => {
      try {
        const values = this.userDetailsForm().value()

        await firstValueFrom(
          this.profileService.updateMyProfile({
            firstName: values.user.firstName,
            lastName: values.user.lastName
          })
        )
        this.saveSuccess.set(true)
      } catch (err: unknown) {
        console.error('Failed to save profile', err)

        if (err instanceof HttpErrorResponse) {
          this.apiError.set(
            err.error?.message ?? 'Unable to save your profile, please try again.'
          )
        } else {
          this.apiError.set('Unable to save your profile, please try again.')
        }
      }
    })
  }

}
