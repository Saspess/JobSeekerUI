import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from 'app/core/auth/auth.service';
import { AuthUtils } from 'app/core/auth/auth.utils';
import { EditCompanyDialogComponent } from 'app/modules/employer/companies/edit-company-dialog/edit-company-dialog.component';
import { Company } from './companies.types';
import { CreateCompanyDialogComponent } from './create-company-dialog/create-company-dialog.component';
import { EmployerCompaniesService } from './employer-companies.service';
@Component({
    selector: 'app-employer-companies-page',
    standalone: true,
    imports: [
        CommonModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule,
    ],
    templateUrl: './companies-page.component.html',
})
export class EmployerCompaniesPageComponent implements OnInit {
    userId: string | undefined;
    currentCompany: Company | null = null;
    loading = true;
    constructor(
        private _authService: AuthService,
        private _companiesService: EmployerCompaniesService,
        private _dialog: MatDialog
    ) {}
    ngOnInit(): void {
        let id = this._authService.user?.id;
        if (!id && this._authService.accessToken) {
            id =
                AuthUtils.getUserIdFromToken(this._authService.accessToken) ??
                undefined;
            if (id && this._authService.user) {
                this._authService.user = { ...this._authService.user, id };
            }
        }
        this.userId = id;
        if (this.userId) {
            this.loadCurrentCompany();
        } else {
            this.loading = false;
        }
    }
    loadCurrentCompany(): void {
        if (!this.userId) {
            return;
        }
        this.loading = true;
        this._companiesService.getCurrentCompany(this.userId).subscribe({
            next: (company) => {
                this.currentCompany = company ?? null;
                this.loading = false;
            },
            error: () => {
                this.loading = false;
            },
        });
    }
    openCreateCompany(): void {
        if (!this.userId) {
            return;
        }
        const ref = this._dialog.open(CreateCompanyDialogComponent, {
            data: { userId: this.userId },
            width: '440px',
        });
        ref.afterClosed().subscribe((result: Company | undefined) => {
            if (result) {
                this.currentCompany = result;
            }
        });
    }
    openEditCompany(): void {
        if (!this.userId || !this.currentCompany) {
            return;
        }
        const ref = this._dialog.open(EditCompanyDialogComponent, {
            data: { userId: this.userId, company: this.currentCompany },
            width: '440px',
        });
        ref.afterClosed().subscribe((updated: Partial<Company> | undefined) => {
            if (updated && this.currentCompany) {
                this.currentCompany = { ...this.currentCompany, ...updated };
            }
        });
    }
}
