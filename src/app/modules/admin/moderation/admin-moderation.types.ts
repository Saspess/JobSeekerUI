export interface AdminUserListItem {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
    roleName: string;
}

export interface AdminVacancyListItem {
    id: number;
    title: string;
    companyName: string;
    vacancyTypeName: string;
    createdAt: string;
}

export interface AdminSkillListItem {
    id: number;
    name: string;
}
