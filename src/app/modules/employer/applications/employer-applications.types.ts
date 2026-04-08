export interface EmployerApplication {
    id: number;
    vacancyId: number;
    vacancyTitle: string;
    jobSeekerId: number;
    applicantFirstName: string;
    applicantLastName: string;
    coverLetter: string;
    status: 'Active' | 'Invited' | 'Rejected';
    createdAt: string;
}

export interface UpdateApplicationStatus {
    status: 'Invited' | 'Rejected';
}
