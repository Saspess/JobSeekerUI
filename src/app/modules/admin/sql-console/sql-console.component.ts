import { CommonModule } from '@angular/common';
import { Component, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AdminSqlService } from './admin-sql.service';
import {
    AdminSqlGridResult,
    AdminSqlMessageResult,
    AdminSqlResult,
} from './admin-sql.types';
@Component({
    selector: 'app-sql-console',
    standalone: true,
    encapsulation: ViewEncapsulation.None,
    imports: [
        CommonModule,
        FormsModule,
        MatButtonModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        MatProgressSpinnerModule,
    ],
    templateUrl: './sql-console.component.html',
})
export class SqlConsoleComponent {
    sqlText = 'SELECT TOP (50) * FROM dbo.Users';
    loading = false;
    result: AdminSqlResult | null = null;
    errorMessage: string | null = null;
    constructor(private _adminSql: AdminSqlService) {}
    run(): void {
        this.errorMessage = null;
        this.result = null;
        const sql = this.sqlText?.trim();
        if (!sql) {
            this.errorMessage = 'Enter a SQL statement.';
            return;
        }
        this.loading = true;
        this._adminSql.execute({ sql }).subscribe({
            next: (r) => {
                this.result = r;
                this.loading = false;
            },
            error: (err) => {
                this.loading = false;
                this.errorMessage = this.formatHttpError(err);
            },
        });
    }
    asGrid(r: AdminSqlResult): AdminSqlGridResult | null {
        return r?.kind === 'grid' ? (r as AdminSqlGridResult) : null;
    }
    asMessage(r: AdminSqlResult): AdminSqlMessageResult | null {
        return r?.kind === 'message' ? (r as AdminSqlMessageResult) : null;
    }
    cellText(value: unknown): string {
        if (value === null || value === undefined) {
            return '';
        }
        if (value instanceof ArrayBuffer || ArrayBuffer.isView(value)) {
            return '[binary]';
        }
        if (typeof value === 'object') {
            return JSON.stringify(value);
        }
        return String(value);
    }
    private formatHttpError(err: {
        error?: unknown;
        message?: string;
    }): string {
        const e = err?.error;
        if (typeof e === 'string') {
            return e;
        }
        if (
            e &&
            typeof e === 'object' &&
            'detail' in e &&
            typeof (
                e as {
                    detail: string;
                }
            ).detail === 'string'
        ) {
            return (
                e as {
                    detail: string;
                }
            ).detail;
        }
        if (e && typeof e === 'object' && 'title' in e) {
            return String(
                (
                    e as {
                        title: string;
                    }
                ).title
            );
        }
        return err?.message ?? 'Request failed';
    }
}
