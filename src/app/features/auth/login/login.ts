import { Component, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatAnchor } from '@angular/material/button';
import { initialData, LoginUser, loginUserSchema } from '../../../models/login-user';
import { MatInputModule } from '@angular/material/input';
import { FormField, form, FormRoot, submit } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';
import { LoginService } from './login-service';
import { HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Router } from '@angular/router';


@Component({
  imports: [MatCardModule, MatFormFieldModule, MatAnchor, MatInputModule, FormField, FormRoot],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})

export class Login {
  private loginService = inject(LoginService)
  private router = inject(Router)

  protected readonly apiError = signal<string | null>(null)

  loginUserModel = signal<LoginUser>(initialData)
  loginForm = form(this.loginUserModel, loginUserSchema)

  protected onSubmit(event: Event) {
    event.preventDefault() // prevent browser from doing a full page refresh

    this.apiError.set(null)

    submit(this.loginForm, async f => {

      // validate user credentials with DB
      try {
        const apiResponse = await firstValueFrom(
          this.loginService.validateLogin(this.loginForm().value())
        )
        console.log(`login success`)
        console.log('user data returned from login auth:', apiResponse.user);
        //console.log(`JWT Token: ${apiResponse.user.roles}`)

        // if the user doesn't have any roles yet, send them to the role selection page.
        if (apiResponse.user.roles.length === 0) {
          await this.router.navigate(['/profile/role-selection'])
        } else

          // if the user hasn't setup their person profile, ie first and last name, redirect them to the profile page
          if (!apiResponse.user.firstName || !apiResponse.user.lastName) {
            await this.router.navigate(['/profile'])
          } else {
            await this.router.navigate(['/'])
          }



      } catch (err: unknown) {
        if (err instanceof HttpErrorResponse) {
          if (err.status === 401) {
            this.apiError.set(err.error.message)
          }

          if (err.status === 500) {
            this.apiError.set(err.error.message)
          }

          if (err.status === 0) {
            this.apiError.set('Could not reach server to validate your login. Try again later')
          }

          console.log(`there was an error: ${err.status}`);
        }

      }

    })
  }

}
