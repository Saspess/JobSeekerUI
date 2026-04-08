/* eslint-disable */
import { FuseNavigationItem } from '@fuse/components/navigation';

function profileItem(link: string): FuseNavigationItem {
    return {
        id: 'profile',
        title: 'Profile',
        type: 'basic',
        icon: 'heroicons_outline:user-circle',
        link,
    };
}

const adminProfileItem = profileItem('/admin/profile');
const adminModerationItem: FuseNavigationItem = {
    id: 'admin-moderation',
    title: 'Moderation',
    type: 'basic',
    icon: 'heroicons_outline:shield-exclamation',
    link: '/admin/moderation',
};
const adminSqlConsoleItem: FuseNavigationItem = {
    id: 'admin-sql',
    title: 'SQL console',
    type: 'basic',
    icon: 'heroicons_outline:command-line',
    link: '/admin/sql',
};
const employerProfileItem = profileItem('/employer/profile');
const employerCompanyItem: FuseNavigationItem = {
    id: 'employer-company',
    title: 'Company',
    type: 'basic',
    icon: 'heroicons_outline:building-office-2',
    link: '/employer/company',
};
const employerVacanciesItem: FuseNavigationItem = {
    id: 'employer-vacancies',
    title: 'Vacancies',
    type: 'basic',
    icon: 'heroicons_outline:briefcase',
    link: '/employer/vacancies',
};
const employerApplicationsItem: FuseNavigationItem = {
    id: 'employer-applications',
    title: 'Applications',
    type: 'basic',
    icon: 'heroicons_outline:inbox-stack',
    link: '/employer/applications',
};
const jobseekerProfileItem = profileItem('/jobseeker/profile');
const jobseekerVacanciesItem: FuseNavigationItem = {
    id: 'jobseeker-vacancies',
    title: 'Vacancies',
    type: 'basic',
    icon: 'heroicons_outline:briefcase',
    link: '/jobseeker/vacancies',
};

const jobseekerSkillsItem: FuseNavigationItem = {
    id: 'skills',
    title: 'Skills',
    type: 'basic',
    icon: 'heroicons_outline:academic-cap',
    link: '/jobseeker/skills',
};

const jobseekerCompaniesItem: FuseNavigationItem = {
    id: 'companies',
    title: 'Companies',
    type: 'basic',
    icon: 'heroicons_outline:building-office-2',
    link: '/jobseeker/companies',
};

const jobseekerEducationItem: FuseNavigationItem = {
    id: 'education',
    title: 'Education',
    type: 'basic',
    icon: 'heroicons_outline:book-open',
    link: '/jobseeker/education',
};

export const adminNavigation: FuseNavigationItem[] = [
    adminProfileItem,
    adminModerationItem,
    adminSqlConsoleItem,
];
export const employerNavigation: FuseNavigationItem[] = [
    employerProfileItem,
    employerCompanyItem,
    employerVacanciesItem,
    employerApplicationsItem,
];
export const jobseekerNavigation: FuseNavigationItem[] = [
    jobseekerProfileItem,
    jobseekerVacanciesItem,
    jobseekerSkillsItem,
    jobseekerCompaniesItem,
    jobseekerEducationItem,
];

export const defaultNavigation: FuseNavigationItem[] = [
    adminProfileItem,
    adminModerationItem,
    adminSqlConsoleItem,
];
export const compactNavigation: FuseNavigationItem[] = [
    adminProfileItem,
    adminModerationItem,
    adminSqlConsoleItem,
];
export const futuristicNavigation: FuseNavigationItem[] = [
    adminProfileItem,
    adminModerationItem,
    adminSqlConsoleItem,
];
export const horizontalNavigation: FuseNavigationItem[] = [
    adminProfileItem,
    adminModerationItem,
    adminSqlConsoleItem,
];
