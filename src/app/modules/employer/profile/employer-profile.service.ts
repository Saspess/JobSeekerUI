import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from 'environments/environment';
import { Observable } from 'rxjs';
import {
    EmployerProfile,
    UpdateUserGeneralInfo,
} from './employer-profile.types';
@Injectable({ providedIn: 'root' })
export class EmployerProfileService {
    private _httpClient = inject(HttpClient);
    getProfile(userId: string): Observable<EmployerProfile> {
        return this._httpClient.get<EmployerProfile>(
            `${environment.apiEndpoint}/Employers/${userId}`
        );
    }
    updateGeneralInfo(
        userId: string,
        model: UpdateUserGeneralInfo
    ): Observable<void> {
        return this._httpClient.patch<void>(
            `${environment.apiEndpoint}/Employers/${userId}/general-info`,
            model
        );
    }
}
