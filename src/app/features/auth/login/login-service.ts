import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { LoginUser } from '../../../models/login-user';

export interface LoginResponse {
    token: string;
    user: {
        id: number;
        email: string;
        firstName: string;
        lastName: string;
        roles: [];
        //profileComplete: boolean;
    }
}

@Service()
export class LoginService {
    private http = inject(HttpClient)
    private apiUrl = "http://localhost:8080/api/v1/auth/login"

    // get request, get username and password
    validateLogin(loginFormData: LoginUser) {
        //console.log(loginFormData)
        return this.http.post<LoginResponse>(this.apiUrl, loginFormData)
    }

    checkSession() {
        return this.http.get<{ user: { id: string } }>(
            'http://localhost:8080/api/v1/auth/me'
        )
    }
}
