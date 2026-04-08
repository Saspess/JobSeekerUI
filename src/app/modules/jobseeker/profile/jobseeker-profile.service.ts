import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from 'environments/environment';
import { Observable } from 'rxjs';
import {
    AddSkillRequest,
    CreateSkillRequest,
    JobSeekerProfile,
    Skill,
    UpdateAbout,
    UpdateUserGeneralInfo,
} from './jobseeker-profile.types';
@Injectable({ providedIn: 'root' })
export class JobSeekerProfileService {
    private _httpClient = inject(HttpClient);
    getProfile(userId: string): Observable<JobSeekerProfile> {
        return this._httpClient.get<JobSeekerProfile>(
            `${environment.apiEndpoint}/JobSeekers/${userId}`
        );
    }
    updateGeneralInfo(
        userId: string,
        model: UpdateUserGeneralInfo
    ): Observable<void> {
        return this._httpClient.patch<void>(
            `${environment.apiEndpoint}/JobSeekers/${userId}/general-info`,
            model
        );
    }
    updateAbout(userId: string, model: UpdateAbout): Observable<void> {
        return this._httpClient.patch<void>(
            `${environment.apiEndpoint}/JobSeekers/${userId}/about`,
            model
        );
    }
    getMySkills(userId: string): Observable<Skill[]> {
        return this._httpClient.get<Skill[]>(
            `${environment.apiEndpoint}/JobSeekers/${userId}/skills`
        );
    }
    getAllSkills(search?: string): Observable<Skill[]> {
        const params = search != null && search !== '' ? { search } : {};
        return this._httpClient.get<Skill[]>(
            `${environment.apiEndpoint}/Skills`,
            { params }
        );
    }
    createSkill(model: CreateSkillRequest): Observable<Skill> {
        return this._httpClient.post<Skill>(
            `${environment.apiEndpoint}/Skills`,
            model
        );
    }
    addSkill(userId: string, model: AddSkillRequest): Observable<void> {
        return this._httpClient.post<void>(
            `${environment.apiEndpoint}/JobSeekers/${userId}/skills`,
            model
        );
    }
    removeSkill(userId: string, skillId: number): Observable<void> {
        return this._httpClient.delete<void>(
            `${environment.apiEndpoint}/JobSeekers/${userId}/skills/${skillId}`
        );
    }
}
