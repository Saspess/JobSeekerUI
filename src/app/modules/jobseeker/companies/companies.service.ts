import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'environments/environment';
import { Company, CreateCompanyRequest } from './companies.types';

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
}
