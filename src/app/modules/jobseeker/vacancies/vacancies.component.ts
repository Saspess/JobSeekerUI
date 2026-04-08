import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { AuthService } from 'app/core/auth/auth.service';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import {
    ApplyDialogComponent,
    ApplyDialogData,
} from './apply-dialog/apply-dialog.component';
import { JobSeekerVacanciesService } from './jobseeker-vacancies.service';
import {
    JobSeekerApplication,
    PublicVacancy,
} from './jobseeker-vacancies.types';
@Component({
    selector: 'app-jobseeker-vacancies',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatTabsModule,
        MatButtonModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule,
        MatChipsModule,
        MatProgressSpinnerModule,
    ],
    templateUrl: './vacancies.component.html',
})
export class JobseekerVacanciesComponent implements OnInit, OnDestroy {
    allVacancies: PublicVacancy[] = [];
    myApplications: JobSeekerApplication[] = [];
    loadingAll = true;
    loadingMy = true;
    searchQuery = '';
    appliedVacancyIds = new Set<number>();
    private _search$ = new Subject<string>();
    private _destroy$ = new Subject<void>();
    get invited(): JobSeekerApplication[] {
        return this.myApplications.filter((a) => a.status === 'Invited');
    }
    get pending(): JobSeekerApplication[] {
        return this.myApplications.filter((a) => a.status === 'Active');
    }
    get rejected(): JobSeekerApplication[] {
        return this.myApplications.filter((a) => a.status === 'Rejected');
    }
    constructor(
        private _service: JobSeekerVacanciesService,
        private _auth: AuthService,
        private _dialog: MatDialog
    ) {}
    ngOnInit(): void {
        this._loadVacancies();
        this._loadMyApplications();
        this._search$
            .pipe(
                debounceTime(400),
                distinctUntilChanged(),
                takeUntil(this._destroy$)
            )
            .subscribe((q) => this._loadVacancies(q));
    }
    ngOnDestroy(): void {
        this._destroy$.next();
        this._destroy$.complete();
    }
    onSearchChange(value: string): void {
        this.searchQuery = value;
        this._search$.next(value.trim());
    }
    private _loadVacancies(search?: string): void {
        this.loadingAll = true;
        this._service
            .getVacancies(search || undefined)
            .pipe(takeUntil(this._destroy$))
            .subscribe({
                next: (v) => {
                    this.allVacancies = v;
                    this.loadingAll = false;
                },
                error: () => {
                    this.loadingAll = false;
                },
            });
    }
    private _loadMyApplications(): void {
        const userId = this._auth.user?.id;
        if (!userId) return;
        this.loadingMy = true;
        this._service
            .getMyApplications(userId)
            .pipe(takeUntil(this._destroy$))
            .subscribe({
                next: (apps) => {
                    this.myApplications = apps;
                    this.appliedVacancyIds = new Set(
                        apps.map((a) => a.vacancyId)
                    );
                    this.loadingMy = false;
                },
                error: () => {
                    this.loadingMy = false;
                },
            });
    }
    openApplyDialog(vacancy: PublicVacancy): void {
        const ref = this._dialog.open(ApplyDialogComponent, {
            width: '540px',
            data: { vacancy } satisfies ApplyDialogData,
        });
        ref.afterClosed().subscribe((app: JobSeekerApplication | undefined) => {
            if (app) {
                const enriched: JobSeekerApplication = {
                    ...app,
                    vacancyTitle: vacancy.title,
                    companyName: vacancy.companyName,
                    vacancyTypeName: vacancy.vacancyTypeName,
                };
                this.myApplications = [enriched, ...this.myApplications];
                this.appliedVacancyIds.add(app.vacancyId);
            }
        });
    }
    statusBadgeClass(status: string): string {
        return (
            {
                Active: 'bg-amber-100 text-amber-800',
                Invited: 'bg-green-100 text-green-800',
                Rejected: 'bg-red-100 text-red-800',
            }[status] ?? 'bg-gray-100 text-gray-700'
        );
    }
    statusLabel(status: string): string {
        return (
            { Active: 'Pending', Invited: 'Invited', Rejected: 'Rejected' }[
                status
            ] ?? status
        );
    }
}
