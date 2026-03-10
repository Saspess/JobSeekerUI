export interface User {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    status?: string;
    userRole?: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
}

export interface LoginRequestModel {
    email: string;
    password: string;
}

export interface LoginResponseModel {
    userId: number;
    accessToken: string;
    email: string;
    userRole: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
}

export interface RegisterRequestModel {
    email: string;
    password: string;
    confirmPassword: string;
    role: string;
    firstName: string;
    lastName: string;
    phone?: string;
}
