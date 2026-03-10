export interface EducationInstitution {
    id: number;
    name: string;
}

export interface EducationRecord {
    id: number;
    educationId: number;
    educationName: string;
    fieldOfStudy?: string | null;
    yearFrom: number;
    yearTo?: number | null;
    isCurrent: boolean;
    description?: string | null;
}

export interface CreateEducationRequest {
    name: string;
}

export interface AddEducationRecordRequest {
    educationId: number;
    fieldOfStudy?: string | null;
    yearFrom: number;
    yearTo?: number | null;
    isCurrent: boolean;
    description?: string | null;
}

export interface UpdateEducationRecordRequest {
    fieldOfStudy?: string | null;
    yearFrom: number;
    yearTo?: number | null;
    isCurrent: boolean;
    description?: string | null;
}
