import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from 'app/core/auth/auth.service';
import {
    ApplicantProfileDialogComponent,
    ApplicantProfileDialogData,
} from './applicant-profile-dialog/applicant-profile-dialog.component';
import { EmployerApplicationsService } from './employer-applications.service';
import { EmployerApplication } from './employer-applications.types';
@Component({
    selector: 'app-employer-applications',
    standalone: true,
    templateUrl: './applications.component.html',
    encapsulation: ViewEncapsulation.None,
    imports: [
        CommonModule,
        MatButtonModule,
        MatIconModule,
        MatMenuModule,
        MatProgressSpinnerModule,
    ],
})
export class ApplicationsComponent implements OnInit {
    applications: EmployerApplication[] = [];
    loading = true;
    updatingIds = new Set<number>();
    constructor(
        private _authService: AuthService,
        private _applicationsService: EmployerApplicationsService,
        private _dialog: MatDialog
    ) {}
    ngOnInit(): void {
        const userId = this._authService.user?.id;
        if (!userId) {
            this.loading = false;
            return;
        }
        this._applicationsService.getApplications(userId).subscribe({
            next: (apps) => {
                this.applications = apps;
                this.loading = false;
            },
            error: () => {
                this.loading = false;
            },
        });
    }
    openApplicantProfile(application: EmployerApplication): void {
        const data: ApplicantProfileDialogData = {
            jobSeekerId: application.jobSeekerId,
            applicantFirstName: application.applicantFirstName,
            applicantLastName: application.applicantLastName,
            coverLetter: application.coverLetter,
            vacancyTitle: application.vacancyTitle,
        };
        this._dialog.open(ApplicantProfileDialogComponent, {
            data,
            width: '600px',
        });
    }
    invite(application: EmployerApplication): void {
        this._updateStatus(application, 'Invited');
    }
    reject(application: EmployerApplication): void {
        this._updateStatus(application, 'Rejected');
    }
    isPending(application: EmployerApplication): boolean {
        return application.status === 'Active';
    }
    statusLabel(status: string): string {
        return (
            { Active: 'Pending', Invited: 'Invited', Rejected: 'Rejected' }[
                status
            ] ?? status
        );
    }
    statusClass(status: string): string {
        return (
            {
                Active: 'bg-amber-100 text-amber-700',
                Invited: 'bg-green-100 text-green-700',
                Rejected: 'bg-red-100 text-red-700',
            }[status] ?? 'bg-gray-100 text-gray-700'
        );
    }
    private _updateStatus(
        application: EmployerApplication,
        status: 'Invited' | 'Rejected'
    ): void {
        if (this.updatingIds.has(application.id)) return;
        this.updatingIds.add(application.id);
        this._applicationsService
            .updateStatus(application.id, { status })
            .subscribe({
                next: () => {
                    this.updatingIds.delete(application.id);
                    this.applications = this.applications.map((a) =>
                        a.id === application.id ? { ...a, status } : a
                    );
                },
                error: () => {
                    this.updatingIds.delete(application.id);
                },
            });
    }
}
