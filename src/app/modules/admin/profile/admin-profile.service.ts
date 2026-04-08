import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from 'environments/environment';
import { Observable } from 'rxjs';
import { AdminProfile, UpdateUserGeneralInfo } from './admin-profile.types';
@Injectable({ providedIn: 'root' })
export class AdminProfileService {
    private _httpClient = inject(HttpClient);
    getProfile(userId: string): Observable<AdminProfile> {
        return this._httpClient.get<AdminProfile>(
            `${environment.apiEndpoint}/Admins/${userId}`
        );
    }
    updateGeneralInfo(
        userId: string,
        model: UpdateUserGeneralInfo
    ): Observable<void> {
        return this._httpClient.patch<void>(
            `${environment.apiEndpoint}/Admins/${userId}/general-info`,
            model
        );
    }
}
