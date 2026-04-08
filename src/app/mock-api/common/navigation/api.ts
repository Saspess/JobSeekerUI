import { Injectable } from '@angular/core';
import { FuseMockApiService } from '@fuse/lib/mock-api';
import {
    adminNavigation,
    employerNavigation,
    jobseekerNavigation,
} from 'app/mock-api/common/navigation/data';
import { cloneDeep } from 'lodash-es';

function navigationResponse(nav: {
    default: unknown[];
}): [number, Record<string, unknown>] {
    const defaultNav = cloneDeep(nav.default);
    return [
        200,
        {
            compact: defaultNav,
            default: defaultNav,
            futuristic: defaultNav,
            horizontal: defaultNav,
        },
    ];
}

@Injectable({ providedIn: 'root' })
export class NavigationMockApi {
    constructor(private _fuseMockApiService: FuseMockApiService) {
        this.registerHandlers();
    }

    registerHandlers(): void {
        this._fuseMockApiService
            .onGet('api/common/navigation/admin')
            .reply(() => navigationResponse({ default: adminNavigation }));
        this._fuseMockApiService
            .onGet('api/common/navigation/employer')
            .reply(() => navigationResponse({ default: employerNavigation }));
        this._fuseMockApiService
            .onGet('api/common/navigation/jobseeker')
            .reply(() => navigationResponse({ default: jobseekerNavigation }));
    }
}
