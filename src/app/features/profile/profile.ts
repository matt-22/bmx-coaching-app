import { Component, inject, signal, OnInit } from '@angular/core';
import { MatCard, MatCardHeader, MatCardTitle, MatCardContent } from '@angular/material/card';
import { MatFormField, MatLabel, MatError } from '@angular/material/form-field';
import { email, form, FormField, FormRoot, submit } from '@angular/forms/signals';
import { ProfileService } from './profile-service';
import { initialData, ProfileModel, profileSchema } from '../../models/profile-user';
import { MatInput } from '@angular/material/input';
import { firstValueFrom } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { MatAnchor } from '@angular/material/button';

@Component({
  standalone: true,
  imports: [MatCard, MatCardHeader, MatCardTitle, MatCardContent, MatFormField, MatLabel, MatInput, FormField, FormRoot, MatAnchor, MatError],
  selector: 'app-profile',
  styleUrl: './profile.scss',
  templateUrl: './profile.html',
})
export class Profile implements OnInit {
  private readonly profileService = inject(ProfileService)

  protected readonly apiError = signal<string | null>(null)
  protected readonly saveSuccess = signal(false)

  readonly profile = signal<ProfileModel | null>(null)
  readonly loading = signal(true)
  readonly error = signal<string | null>(null)

  readonly profileModel = signal<ProfileModel>(initialData)

  readonly profileForm = form(this.profileModel, profileSchema)

  ngOnInit(): void {
    this.profileService.getMyProfile().subscribe({
      next: (profileData) => {
        console.log('Profile API response:', profileData)
        //this.profileModel.set(profileData)
        this.profileModel.set({
          user: {
            id: profileData.user.id,
            firstName: profileData.user.firstName ?? '',
            lastName: profileData.user.lastName ?? '',
            email: profileData.user.email,
            phone: profileData.user.phone ?? ''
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
    event.preventDefault() // prevent browser from doing a full page refresh
    this.apiError.set(null)
    this.saveSuccess.set(false)

    submit(this.profileForm, async () => {
      try {
        const values = this.profileForm().value()

        await firstValueFrom(
          this.profileService.updateMyProfile({
            firstName: values.user.firstName,
            lastName: values.user.lastName
          })
        )

        this.saveSuccess.set(true)

      } catch (err: unknown) {
        console.error('Failed to save profile:', err)

        if (err instanceof HttpErrorResponse) {
          this.apiError.set(
            err.error?.message ?? 'Unable to save your profile, please try again'
          )
        } else {
          this.apiError.set('Unable to save your profile. Please try again.')
        }

      }
    })

  }

}
