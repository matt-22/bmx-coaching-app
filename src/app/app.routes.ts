import { Routes } from '@angular/router';
import { Register } from './features/auth/register/register';
import { AuthLayout } from './layout/auth/auth-layout/auth-layout';
import { Login } from './features/auth/login/login';
import { Profile } from './features/profile/profile';
import { authGuard } from './core/guards/auth-guard';
import { RoleSelection } from './features/profile/role-selection/role-selection';

export const routes: Routes = [
    {
        path: '',
        component: AuthLayout,
        children: [
            //{path: '', redirectTo: '/register', pathMatch: 'full'},
            {path: 'register', component: Register}
        ]
    },
    {
        path: 'register',
        title: 'Register for a new Account',
        component: Register
    },
    {
        path: 'login',
        title: 'Log into your account',
        component: Login
    },
    {
        path: 'profile',
        component: Profile,
        canActivate: [authGuard]
    },
    {
        path: 'profile/role-selection',
        component: RoleSelection,
        canActivate: [authGuard]
    }
];
