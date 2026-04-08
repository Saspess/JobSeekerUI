import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from 'environments/environment';
import { Observable } from 'rxjs';
import {
    EmployerApplication,
    UpdateApplicationStatus,
} from './employer-applications.types';
@Injectable({ providedIn: 'root' })
export class EmployerApplicationsService {
    private _httpClient = inject(HttpClient);
    getApplications(employerId: string): Observable<EmployerApplication[]> {
        return this._httpClient.get<EmployerApplication[]>(
            `${environment.apiEndpoint}/Employers/${employerId}/applications`
        );
    }
    updateStatus(
        applicationId: number,
        model: UpdateApplicationStatus
    ): Observable<void> {
        return this._httpClient.patch<void>(
            `${environment.apiEndpoint}/Applications/${applicationId}/status`,
            model
        );
    }
}
