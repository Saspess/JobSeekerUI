import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from 'environments/environment';
import { Observable } from 'rxjs';
import {
    CreateApplication,
    JobSeekerApplication,
    PublicVacancy,
} from './jobseeker-vacancies.types';
@Injectable({ providedIn: 'root' })
export class JobSeekerVacanciesService {
    private _http = inject(HttpClient);
    getVacancies(search?: string): Observable<PublicVacancy[]> {
        const params = search ? `?search=${encodeURIComponent(search)}` : '';
        return this._http.get<PublicVacancy[]>(
            `${environment.apiEndpoint}/Vacancies${params}`
        );
    }
    getMyApplications(userId: string): Observable<JobSeekerApplication[]> {
        return this._http.get<JobSeekerApplication[]>(
            `${environment.apiEndpoint}/JobSeekers/${userId}/applications`
        );
    }
    apply(model: CreateApplication): Observable<JobSeekerApplication> {
        return this._http.post<JobSeekerApplication>(
            `${environment.apiEndpoint}/Applications`,
            model
        );
    }
}
