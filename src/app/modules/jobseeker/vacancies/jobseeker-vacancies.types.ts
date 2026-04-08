export interface PublicVacancy {
    id: number;
    title: string;
    description: string;
    companyName: string;
    vacancyTypeName: string;
    createdAt: string;
    skills: string[];
}

export interface JobSeekerApplication {
    id: number;
    vacancyId: number;
    vacancyTitle: string;
    companyName: string;
    vacancyTypeName: string;
    coverLetter: string;
    status: 'Active' | 'Invited' | 'Rejected';
    createdAt: string;
}

export interface CreateApplication {
    vacancyId: number;
    coverLetter: string;
}
