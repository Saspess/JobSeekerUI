import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from 'environments/environment';
import { Observable } from 'rxjs';
import {
    AddWorkExperienceRequest,
    Company,
    CreateCompanyRequest,
    UpdateWorkExperienceRequest,
    WorkExperienceRecord,
} from './companies.types';
@Injectable({ providedIn: 'root' })
export class CompaniesService {
    private _httpClient = inject(HttpClient);
    getCompanies(search?: string): Observable<Company[]> {
        const params = search != null && search !== '' ? { search } : {};
        return this._httpClient.get<Company[]>(
            `${environment.apiEndpoint}/Companies`,
            { params }
        );
    }
    createCompany(model: CreateCompanyRequest): Observable<Company> {
        return this._httpClient.post<Company>(
            `${environment.apiEndpoint}/Companies`,
            model
        );
    }
    getWorkExperiences(userId: string): Observable<WorkExperienceRecord[]> {
        return this._httpClient.get<WorkExperienceRecord[]>(
            `${environment.apiEndpoint}/JobSeekers/${userId}/work-experience`
        );
    }
    addWorkExperience(
        userId: string,
        model: AddWorkExperienceRequest
    ): Observable<void> {
        return this._httpClient.post<void>(
            `${environment.apiEndpoint}/JobSeekers/${userId}/work-experience`,
            model
        );
    }
    updateWorkExperience(
        userId: string,
        recordId: number,
        model: UpdateWorkExperienceRequest
    ): Observable<void> {
        return this._httpClient.patch<void>(
            `${environment.apiEndpoint}/JobSeekers/${userId}/work-experience/${recordId}`,
            model
        );
    }
    removeWorkExperience(userId: string, recordId: number): Observable<void> {
        return this._httpClient.delete<void>(
            `${environment.apiEndpoint}/JobSeekers/${userId}/work-experience/${recordId}`
        );
    }
}
