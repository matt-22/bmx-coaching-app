import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { LoginService } from '../../features/auth/login/login-service';

export const authGuard: CanActivateFn = () => {
  const loginService = inject(LoginService)
  const router = inject(Router)

  return loginService.checkSession().pipe(
    map(() => true),
    catchError(() =>
      of(router.createUrlTree(['/login']))
    )
  );
};
