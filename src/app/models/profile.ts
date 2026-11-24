import { maxLength, required, schema } from "@angular/forms/signals";

export interface ProfileModel {
    id: number;
    email: string;
    firstName: string;
    lastName: string
}

export const initialData: ProfileModel = {
    id: 0,
    firstName: '',
    lastName: '',
    email: ''
}

export const profileSchema = schema<ProfileModel>((rootPath) => {

    // first name is required and can't be longer than 35 chracters
    required(rootPath.firstName, { message: 'Your first name is required'});
    maxLength(rootPath.firstName, 35, { message: "First name can't exceed 35 characters in length"})

    // last name is required and can't be longer than 35 chracters
    required(rootPath.lastName, { message: 'Your last name is required'});
    maxLength(rootPath.lastName, 35, { message: "last name can't exceed 35 characters in length"})
})
