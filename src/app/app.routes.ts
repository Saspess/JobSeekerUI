import { Route } from '@angular/router';
import { initialDataResolver } from 'app/app.resolvers';
import { AuthGuard } from 'app/core/auth/guards/auth.guard';
import { NoAuthGuard } from 'app/core/auth/guards/noAuth.guard';
import { LayoutComponent } from 'app/layout/layout.component';

// @formatter:off
/* eslint-disable max-len */
/* eslint-disable @typescript-eslint/explicit-function-return-type */
export const appRoutes: Route[] = [
    { path: '', pathMatch: 'full', redirectTo: 'sign-in' },
    {
        path: 'signed-in-redirect',
        pathMatch: 'full',
        loadComponent: () =>
            import(
                'app/core/auth/signed-in-redirect/signed-in-redirect.component'
            ).then((m) => m.SignedInRedirectComponent),
        canActivate: [AuthGuard],
    },

    // Auth routes for guests
    {
        path: '',
        canActivate: [NoAuthGuard],
        canActivateChild: [NoAuthGuard],
        component: LayoutComponent,
        data: {
            layout: 'empty',
        },
        children: [
            {
                path: 'confirmation-required',
                loadChildren: () =>
                    import(
                        'app/modules/auth/confirmation-required/confirmation-required.routes'
                    ),
            },
            {
                path: 'forgot-password',
                loadChildren: () =>
                    import(
                        'app/modules/auth/forgot-password/forgot-password.routes'
                    ),
            },
            {
                path: 'reset-password',
                loadChildren: () =>
                    import(
                        'app/modules/auth/reset-password/reset-password.routes'
                    ),
            },
            {
                path: 'sign-in',
                loadChildren: () =>
                    import('app/modules/auth/sign-in/sign-in.routes'),
            },
            {
                path: 'sign-up',
                loadChildren: () =>
                    import('app/modules/auth/sign-up/sign-up.routes'),
            },
        ],
    },

    // Auth routes for authenticated users
    {
        path: '',
        canActivate: [AuthGuard],
        canActivateChild: [AuthGuard],
        component: LayoutComponent,
        data: {
            layout: 'empty',
        },
        children: [
            {
                path: 'sign-out',
                loadChildren: () =>
                    import('app/modules/auth/sign-out/sign-out.routes'),
            },
            {
                path: 'unlock-session',
                loadChildren: () =>
                    import(
                        'app/modules/auth/unlock-session/unlock-session.routes'
                    ),
            },
        ],
    },

    // Landing routes
    {
        path: '',
        component: LayoutComponent,
        data: {
            layout: 'empty',
        },
        children: [
            {
                path: 'home',
                loadChildren: () =>
                    import('app/modules/landing/home/home.routes'),
            },
        ],
    },

    {
        path: '',
        canActivate: [AuthGuard],
        canActivateChild: [AuthGuard],
        component: LayoutComponent,
        resolve: {
            initialData: initialDataResolver,
        },
        children: [
            {
                path: 'admin/profile',
                loadChildren: () =>
                    import('app/modules/admin/profile/profile.routes'),
            },
            {
                path: 'admin/moderation',
                loadChildren: () =>
                    import('app/modules/admin/moderation/moderation.routes'),
            },
            {
                path: 'admin/sql',
                loadChildren: () =>
                    import('app/modules/admin/sql-console/sql-console.routes'),
            },
            {
                path: 'employer/profile',
                loadChildren: () =>
                    import('app/modules/employer/profile/profile.routes'),
            },
            {
                path: 'employer/company',
                loadChildren: () =>
                    import('app/modules/employer/companies/companies.routes'),
            },
            {
                path: 'employer/vacancies',
                loadChildren: () =>
                    import('app/modules/employer/vacancies/vacancies.routes'),
            },
            {
                path: 'employer/applications',
                loadChildren: () =>
                    import(
                        'app/modules/employer/applications/applications.routes'
                    ),
            },
            {
                path: 'jobseeker/profile',
                loadChildren: () =>
                    import('app/modules/jobseeker/profile/profile.routes'),
            },
            {
                path: 'jobseeker/vacancies',
                loadChildren: () =>
                    import('app/modules/jobseeker/vacancies/vacancies.routes'),
            },
            {
                path: 'jobseeker/skills',
                loadChildren: () =>
                    import('app/modules/jobseeker/skills/skills.routes'),
            },
            {
                path: 'jobseeker/companies',
                loadChildren: () =>
                    import('app/modules/jobseeker/companies/companies.routes'),
            },
            {
                path: 'jobseeker/education',
                loadChildren: () =>
                    import('app/modules/jobseeker/education/education.routes'),
            },
            {
                path: 'example',
                loadChildren: () =>
                    import('app/modules/admin/example/example.routes'),
            },
        ],
    },
];
