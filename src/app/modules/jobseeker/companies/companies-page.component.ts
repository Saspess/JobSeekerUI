import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from 'app/core/auth/auth.service';
import { AuthUtils } from 'app/core/auth/auth.utils';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import {
    AddWorkExperienceDialogComponent,
    AddWorkExperienceDialogData,
} from './add-work-experience-dialog.component';
import { CompaniesService } from './companies.service';
import { Company, WorkExperienceRecord } from './companies.types';
import { CreateCompanyDialogComponent } from './create-company-dialog.component';
import {
    EditWorkExperienceDialogComponent,
    EditWorkExperienceDialogData,
} from './edit-work-experience-dialog.component';
@Component({
    selector: 'app-jobseeker-companies-page',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatButtonModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        MatProgressSpinnerModule,
    ],
    templateUrl: './companies-page.component.html',
})
export class CompaniesPageComponent implements OnInit {
    userId: string | undefined;
    myRecords: WorkExperienceRecord[] = [];
    loadingMy = true;
    removingRecordId: number | null = null;
    addingCompanyId: number | null = null;
    companies: Company[] = [];
    searchQuery = '';
    loadingCompanies = true;
    private _search$ = new Subject<string>();
    constructor(
        private _auth: AuthService,
        private _service: CompaniesService,
        private _dialog: MatDialog
    ) {}
    ngOnInit(): void {
        let id = this._auth.user?.id;
        if (!id && this._auth.accessToken) {
            id =
                AuthUtils.getUserIdFromToken(this._auth.accessToken) ??
                undefined;
            if (id && this._auth.user)
                this._auth.user = { ...this._auth.user, id };
        }
        this.userId = id;
        if (this.userId) this._loadMyRecords();
        else this.loadingMy = false;
        this._loadCompanies();
        this._search$
            .pipe(debounceTime(300), distinctUntilChanged())
            .subscribe((q) => this._loadCompanies(q));
    }
    onSearchInput(): void {
        this._search$.next(this.searchQuery);
    }
    private _loadMyRecords(): void {
        if (!this.userId) return;
        this.loadingMy = true;
        this._service.getWorkExperiences(this.userId).subscribe({
            next: (list) => {
                this.myRecords = list;
                this.loadingMy = false;
            },
            error: () => {
                this.loadingMy = false;
            },
        });
    }
    private _loadCompanies(search?: string): void {
        this.loadingCompanies = true;
        this._service.getCompanies(search).subscribe({
            next: (list) => {
                this.companies = list;
                this.loadingCompanies = false;
            },
            error: () => {
                this.loadingCompanies = false;
            },
        });
    }
    openCreateCompany(): void {
        const ref = this._dialog.open(CreateCompanyDialogComponent, {
            width: '480px',
        });
        ref.afterClosed().subscribe((created: Company | undefined) => {
            if (created) this._loadCompanies(this.searchQuery || undefined);
        });
    }
    openAddRecord(company: Company): void {
        if (!this.userId || this.addingCompanyId != null) return;
        this.addingCompanyId = company.id;
        const data: AddWorkExperienceDialogData = {
            userId: this.userId,
            company,
        };
        const ref = this._dialog.open(AddWorkExperienceDialogComponent, {
            data,
            width: '480px',
        });
        ref.afterClosed().subscribe((added: boolean | undefined) => {
            this.addingCompanyId = null;
            if (added) this._loadMyRecords();
        });
    }
    openEditRecord(record: WorkExperienceRecord): void {
        if (!this.userId) return;
        const data: EditWorkExperienceDialogData = {
            userId: this.userId,
            record,
        };
        const ref = this._dialog.open(EditWorkExperienceDialogComponent, {
            data,
            width: '480px',
        });
        ref.afterClosed().subscribe(
            (updated: Partial<WorkExperienceRecord> | undefined) => {
                if (updated) {
                    this.myRecords = this.myRecords.map((r) =>
                        r.id === record.id ? { ...r, ...updated } : r
                    );
                }
            }
        );
    }
    removeRecord(record: WorkExperienceRecord): void {
        if (!this.userId || this.removingRecordId != null) return;
        this.removingRecordId = record.id;
        this._service.removeWorkExperience(this.userId, record.id).subscribe({
            next: () => {
                this.myRecords = this.myRecords.filter(
                    (r) => r.id !== record.id
                );
                this.removingRecordId = null;
            },
            error: () => {
                this.removingRecordId = null;
            },
        });
    }
    formatDates(record: WorkExperienceRecord): string {
        const start = record.startDate
            ? new Date(record.startDate).toLocaleDateString('en-US', {
                  month: 'short',
                  year: 'numeric',
              })
            : '';
        const end = record.isCurrent
            ? 'Present'
            : record.endDate
              ? new Date(record.endDate).toLocaleDateString('en-US', {
                    month: 'short',
                    year: 'numeric',
                })
              : '';
        return end ? `${start} – ${end}` : start;
    }
}
