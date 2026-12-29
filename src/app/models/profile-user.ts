import { maxLength, required, schema } from "@angular/forms/signals";

export interface ProfileUserModel {
    // account holders details, aka the logged in users details
    // every logged in user has these details, regardless of their role
    // if they are also a rider or a parent, refer to the profile-rider and profile-parent models/profiles
    user: {
        id: number;
        email: string;
        firstName: string;
        lastName: string;
        phone: string;
        roles: string[];
    }
}

export const initialData: ProfileUserModel = {
    user: {
        id: 0,
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        roles: []
    }
}

export const profileSchema = schema<ProfileUserModel>((rootPath) => {

    // first name is required and can't be longer than 35 chracters
    required(rootPath.user.firstName, { message: 'Your first name is required' });
    maxLength(rootPath.user.firstName, 35, { message: "First name can't exceed 35 characters in length" })

    // last name is required and can't be longer than 35 chracters
    required(rootPath.user.lastName, { message: 'Your last name is required' });
    maxLength(rootPath.user.lastName, 35, { message: "last name can't exceed 35 characters in length" })
})
