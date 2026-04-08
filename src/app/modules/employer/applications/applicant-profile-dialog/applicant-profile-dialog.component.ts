import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, Inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
    MAT_DIALOG_DATA,
    MatDialogModule,
    MatDialogRef,
} from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { environment } from 'environments/environment';
import { forkJoin } from 'rxjs';
export interface ApplicantProfileDialogData {
    jobSeekerId: number;
    applicantFirstName: string;
    applicantLastName: string;
    coverLetter: string;
    vacancyTitle: string;
}
interface WorkExperience {
    companyName: string;
    positionTitle: string;
    startDate: string;
    endDate?: string | null;
    isCurrent: boolean;
    description?: string | null;
}
interface Education {
    educationName: string;
    fieldOfStudy?: string | null;
    yearFrom: number;
    yearTo?: number | null;
    isCurrent: boolean;
    description?: string | null;
}
interface ApplicantProfile {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string | null;
    about?: string | null;
    workExperiences: WorkExperience[];
    educations: Education[];
}
interface Skill {
    id: number;
    name: string;
}
@Component({
    selector: 'app-applicant-profile-dialog',
    standalone: true,
    imports: [
        CommonModule,
        MatDialogModule,
        MatButtonModule,
        MatIconModule,
        MatDividerModule,
        MatProgressSpinnerModule,
    ],
    templateUrl: './applicant-profile-dialog.component.html',
})
export class ApplicantProfileDialogComponent implements OnInit {
    loading = true;
    profile: ApplicantProfile | null = null;
    skills: Skill[] = [];
    constructor(
        private _http: HttpClient,
        public dialogRef: MatDialogRef<ApplicantProfileDialogComponent>,
        @Inject(MAT_DIALOG_DATA)
        public data: ApplicantProfileDialogData
    ) {}
    ngOnInit(): void {
        setTimeout(() => {
            const id = this.data.jobSeekerId;
            forkJoin({
                profile: this._http.get<ApplicantProfile>(
                    `${environment.apiEndpoint}/JobSeekers/${id}`
                ),
                skills: this._http.get<Skill[]>(
                    `${environment.apiEndpoint}/JobSeekers/${id}/skills`
                ),
            }).subscribe({
                next: ({ profile, skills }) => {
                    this.profile = profile;
                    this.skills = skills ?? [];
                    this.loading = false;
                },
                error: () => {
                    this.loading = false;
                },
            });
        });
    }
    onClose(): void {
        this.dialogRef.close();
    }
}
