import { maxLength, required, schema } from "@angular/forms/signals";

export interface ProfileModel {
    user: {
        id: number;
        email: string;
        firstName: string;
        lastName: string;
        phone: string;
    }

}

export const initialData: ProfileModel = {
    user: {
        id: 0,
        firstName: '',
        lastName: '',
        email: '',
        phone: ''
    }

}

export const profileSchema = schema<ProfileModel>((rootPath) => {

    // first name is required and can't be longer than 35 chracters
    required(rootPath.user.firstName, { message: 'Your first name is required' });
    maxLength(rootPath.user.firstName, 35, { message: "First name can't exceed 35 characters in length" })

    // last name is required and can't be longer than 35 chracters
    required(rootPath.user.lastName, { message: 'Your last name is required' });
    maxLength(rootPath.user.lastName, 35, { message: "last name can't exceed 35 characters in length" })
})
