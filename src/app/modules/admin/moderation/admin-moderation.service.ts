import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from 'environments/environment';
import { Observable } from 'rxjs';
import {
    AdminSkillListItem,
    AdminUserListItem,
    AdminVacancyListItem,
} from './admin-moderation.types';
@Injectable({ providedIn: 'root' })
export class AdminModerationService {
    private _httpClient = inject(HttpClient);
    private _base = `${environment.apiEndpoint}/Admins`;
    searchUsers(search?: string): Observable<AdminUserListItem[]> {
        let params = new HttpParams();
        if (search?.trim()) {
            params = params.set('search', search.trim());
        }
        return this._httpClient.get<AdminUserListItem[]>(
            `${this._base}/users`,
            { params }
        );
    }
    deleteUser(id: number): Observable<void> {
        return this._httpClient.delete<void>(`${this._base}/users/${id}`);
    }
    searchVacancies(search?: string): Observable<AdminVacancyListItem[]> {
        let params = new HttpParams();
        if (search?.trim()) {
            params = params.set('search', search.trim());
        }
        return this._httpClient.get<AdminVacancyListItem[]>(
            `${this._base}/vacancies`,
            { params }
        );
    }
    deleteVacancy(id: number): Observable<void> {
        return this._httpClient.delete<void>(`${this._base}/vacancies/${id}`);
    }
    searchSkills(search?: string): Observable<AdminSkillListItem[]> {
        let params = new HttpParams();
        if (search?.trim()) {
            params = params.set('search', search.trim());
        }
        return this._httpClient.get<AdminSkillListItem[]>(
            `${this._base}/skills`,
            { params }
        );
    }
    deleteSkill(id: number): Observable<void> {
        return this._httpClient.delete<void>(`${this._base}/skills/${id}`);
    }
}
