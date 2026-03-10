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
const employerProfileItem = profileItem('/employer/profile');
const employerCompanyItem: FuseNavigationItem = {
    id: 'employer-company',
    title: 'Company',
    type: 'basic',
    icon: 'heroicons_outline:building-office-2',
    link: '/employer/company',
};
const jobseekerProfileItem = profileItem('/jobseeker/profile');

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

export const adminNavigation: FuseNavigationItem[] = [adminProfileItem];
export const employerNavigation: FuseNavigationItem[] = [employerProfileItem, employerCompanyItem];
export const jobseekerNavigation: FuseNavigationItem[] = [jobseekerProfileItem, jobseekerSkillsItem, jobseekerCompaniesItem, jobseekerEducationItem];

export const defaultNavigation: FuseNavigationItem[] = [adminProfileItem];
export const compactNavigation: FuseNavigationItem[] = [adminProfileItem];
export const futuristicNavigation: FuseNavigationItem[] = [adminProfileItem];
export const horizontalNavigation: FuseNavigationItem[] = [adminProfileItem];
