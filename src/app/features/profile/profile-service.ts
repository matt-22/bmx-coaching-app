import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { ProfileUserModel } from '@app/models/profile-user';



@Service()
export class ProfileService {
    private http = inject(HttpClient)
    private apiUrl = "http://localhost:8080/api/v1/users/my-profile"

    // gets the currently logged in users profile from the DB
    getMyProfile() {
        return this.http.get<ProfileUserModel>(this.apiUrl, {withCredentials: true})
    }

    // send only the editable profile fields to the api
    updateMyProfile(data: Pick<ProfileUserModel['user'], 'firstName' | 'lastName'>) {
        console.log('calling http.put from profile-service.ts')
        return this.http.put(this.apiUrl, data, { withCredentials: true })
    }
}
