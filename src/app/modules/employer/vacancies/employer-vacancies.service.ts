import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from 'environments/environment';
import { Observable } from 'rxjs';
import {
    SaveVacancy,
    Skill,
    Vacancy,
    VacancyType,
} from './employer-vacancies.types';
@Injectable({ providedIn: 'root' })
export class EmployerVacanciesService {
    private _httpClient = inject(HttpClient);
    getVacancies(employerId: string): Observable<Vacancy[]> {
        return this._httpClient.get<Vacancy[]>(
            `${environment.apiEndpoint}/Employers/${employerId}/vacancies`
        );
    }
    createVacancy(model: SaveVacancy): Observable<Vacancy> {
        return this._httpClient.post<Vacancy>(
            `${environment.apiEndpoint}/Vacancies`,
            model
        );
    }
    updateVacancy(id: number, model: SaveVacancy): Observable<void> {
        return this._httpClient.patch<void>(
            `${environment.apiEndpoint}/Vacancies/${id}`,
            model
        );
    }
    getVacancyTypes(): Observable<VacancyType[]> {
        return this._httpClient.get<VacancyType[]>(
            `${environment.apiEndpoint}/VacancyTypes`
        );
    }
    getSkills(search?: string): Observable<Skill[]> {
        const params = search ? `?search=${encodeURIComponent(search)}` : '';
        return this._httpClient.get<Skill[]>(
            `${environment.apiEndpoint}/Skills${params}`
        );
    }
    getVacancySkills(vacancyId: number): Observable<Skill[]> {
        return this._httpClient.get<Skill[]>(
            `${environment.apiEndpoint}/Vacancies/${vacancyId}/skills`
        );
    }
    createSkill(name: string): Observable<Skill> {
        return this._httpClient.post<Skill>(
            `${environment.apiEndpoint}/Skills`,
            { name }
        );
    }
}
