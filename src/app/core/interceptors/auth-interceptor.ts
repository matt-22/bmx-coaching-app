import { HttpInterceptorFn } from '@angular/common/http';


export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // const token = sessionStorage.getItem('access_token')

  // if (!token) {
  //   return next(req)
  // }

  // const authReq = req.clone({
  //   setHeaders: {
  //     Authorization: `Bearer ${token}`
  //   }
  // })

  // if the requested url does not start with /api/ it's probably going to an external api, so return and exit
  // my api endpoints start with /api/v1

  // ****************************************************************************
  const API_URL = 'http://localhost:8080'   // needs to be changed for prod
  // ****************************************************************************

  if (!req.url.startsWith('/api') && !req.url.startsWith(`http://localhost:8080/api/`)) {
    return next(req)
  }

  const authReq = req.clone({
    withCredentials: true
  })

  return next(authReq);
};
