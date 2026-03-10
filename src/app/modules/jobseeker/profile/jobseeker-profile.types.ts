export interface JobSeekerProfile {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string | null;
    about?: string | null;
    applicationCounts: ApplicationCount[];
    workExperiences: WorkExperience[];
    educations: Education[];
    skillsCount: number;
}

export interface ApplicationCount {
    typeName: string;
    count: number;
}

export interface WorkExperience {
    companyName: string;
    positionTitle: string;
    startDate: string;
    endDate?: string | null;
    isCurrent: boolean;
    description?: string | null;
}

export interface Education {
    educationName: string;
    fieldOfStudy?: string | null;
    yearFrom: number;
    yearTo?: number | null;
    isCurrent: boolean;
    description?: string | null;
}

export interface UpdateUserGeneralInfo {
    firstName: string;
    lastName: string;
    phone?: string | null;
}

export interface UpdateAbout {
    about?: string | null;
}

export interface Skill {
    id: number;
    name: string;
}

export interface CreateSkillRequest {
    name: string;
}

export interface AddSkillRequest {
    skillId: number;
}
