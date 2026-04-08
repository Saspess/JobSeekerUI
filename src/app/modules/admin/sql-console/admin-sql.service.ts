import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from 'environments/environment';
import { Observable } from 'rxjs';
import { AdminSqlExecuteRequest, AdminSqlResult } from './admin-sql.types';
@Injectable({ providedIn: 'root' })
export class AdminSqlService {
    private _httpClient = inject(HttpClient);
    execute(model: AdminSqlExecuteRequest): Observable<AdminSqlResult> {
        return this._httpClient.post<AdminSqlResult>(
            `${environment.apiEndpoint}/Admins/sql/execute`,
            model
        );
    }
}
