import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';

export type UserRole = 'parent' | 'rider' | 'both'

interface saveRolesResponse {
    user: {
        id: number;
        roles: string[];
    }
}

@Service()
export class RoleSelectionService {
    private http = inject(HttpClient)

    private apiUrl = 'http://localhost:8080/api/v1/users/my-roles'

    saveRoles(selection: UserRole) {
        return this.http.post<saveRolesResponse>(this.apiUrl, {selection}, { withCredentials: true})
    }
}
