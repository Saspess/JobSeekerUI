import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from 'environments/environment';
import { Observable } from 'rxjs';
import {
    AddEducationRecordRequest,
    CreateEducationRequest,
    EducationInstitution,
    EducationRecord,
    UpdateEducationRecordRequest,
} from './education.types';
@Injectable({ providedIn: 'root' })
export class EducationService {
    private _httpClient = inject(HttpClient);
    getInstitutions(search?: string): Observable<EducationInstitution[]> {
        const params = search != null && search !== '' ? { search } : {};
        return this._httpClient.get<EducationInstitution[]>(
            `${environment.apiEndpoint}/Education`,
            { params }
        );
    }
    createInstitution(
        model: CreateEducationRequest
    ): Observable<EducationInstitution> {
        return this._httpClient.post<EducationInstitution>(
            `${environment.apiEndpoint}/Education`,
            model
        );
    }
    getMyEducationRecords(userId: string): Observable<EducationRecord[]> {
        return this._httpClient.get<EducationRecord[]>(
            `${environment.apiEndpoint}/JobSeekers/${userId}/education`
        );
    }
    addEducationRecord(
        userId: string,
        model: AddEducationRecordRequest
    ): Observable<void> {
        return this._httpClient.post<void>(
            `${environment.apiEndpoint}/JobSeekers/${userId}/education`,
            model
        );
    }
    updateEducationRecord(
        userId: string,
        recordId: number,
        model: UpdateEducationRecordRequest
    ): Observable<void> {
        return this._httpClient.patch<void>(
            `${environment.apiEndpoint}/JobSeekers/${userId}/education/${recordId}`,
            model
        );
    }
    removeEducationRecord(userId: string, recordId: number): Observable<void> {
        return this._httpClient.delete<void>(
            `${environment.apiEndpoint}/JobSeekers/${userId}/education/${recordId}`
        );
    }
}
