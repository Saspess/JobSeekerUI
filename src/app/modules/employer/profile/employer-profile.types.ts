export interface EmployerProfile {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string | null;
}

export interface UpdateUserGeneralInfo {
    firstName: string;
    lastName: string;
    phone?: string | null;
}
