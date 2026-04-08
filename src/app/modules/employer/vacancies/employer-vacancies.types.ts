export interface Vacancy {
    id: number;
    title: string;
    description: string;
    vacancyTypeId: number;
    vacancyTypeName: string;
    createdAt: string;
}

export interface SaveVacancy {
    title: string;
    description: string;
    vacancyTypeId: number;
    skillIds: number[];
}

export interface VacancyType {
    id: number;
    name: string;
}

export interface Skill {
    id: number;
    name: string;
}
