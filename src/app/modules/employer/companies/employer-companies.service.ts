import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'environments/environment';
import { Company, CreateCompanyRequest } from './companies.types';

@Injectable({ providedIn: 'root' })
export class EmployerCompaniesService {
    private _httpClient = inject(HttpClient);

    getCurrentCompany(userId: string): Observable<Company | null> {
        return this._httpClient.get<Company | null>(
            `${environment.apiEndpoint}/Employers/${userId}/company`
        );
    }

    createCompany(userId: string, model: CreateCompanyRequest): Observable<Company> {
        return this._httpClient.post<Company>(
            `${environment.apiEndpoint}/Employers/${userId}/company`,
            model
        );
    }

    updateCompany(userId: string, model: CreateCompanyRequest): Observable<void> {
        return this._httpClient.patch<void>(
            `${environment.apiEndpoint}/Employers/${userId}/company`,
            model
        );
    }
}
