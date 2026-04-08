export interface Company {
    id: number;
    name: string;
    description?: string | null;
    website?: string | null;
}

export interface CreateCompanyRequest {
    name: string;
    description?: string | null;
    website?: string | null;
}

export interface WorkExperienceRecord {
    id: number;
    companyId: number;
    companyName: string;
    positionTitle: string;
    startDate: string;
    endDate?: string | null;
    isCurrent: boolean;
    description?: string | null;
}

export interface AddWorkExperienceRequest {
    companyId: number;
    positionTitle: string;
    startDate: string;
    endDate?: string | null;
    isCurrent: boolean;
    description?: string | null;
}

export interface UpdateWorkExperienceRequest {
    positionTitle: string;
    startDate: string;
    endDate?: string | null;
    isCurrent: boolean;
    description?: string | null;
}
