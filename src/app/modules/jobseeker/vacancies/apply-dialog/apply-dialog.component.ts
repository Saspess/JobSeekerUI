import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import {
    FormBuilder,
    FormGroup,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
    MAT_DIALOG_DATA,
    MatDialogModule,
    MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { JobSeekerVacanciesService } from '../jobseeker-vacancies.service';
import { PublicVacancy } from '../jobseeker-vacancies.types';
export interface ApplyDialogData {
    vacancy: PublicVacancy;
}
@Component({
    selector: 'app-apply-dialog',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatIconModule,
        MatButtonModule,
        MatProgressSpinnerModule,
    ],
    templateUrl: './apply-dialog.component.html',
})
export class ApplyDialogComponent {
    form: FormGroup;
    isLoading = false;
    serverError: string | null = null;
    constructor(
        private _fb: FormBuilder,
        private _service: JobSeekerVacanciesService,
        public dialogRef: MatDialogRef<ApplyDialogComponent>,
        @Inject(MAT_DIALOG_DATA)
        public data: ApplyDialogData
    ) {
        this.form = this._fb.group({
            coverLetter: ['', [Validators.required]],
        });
    }
    onClose(): void {
        this.dialogRef.close();
    }
    onSubmit(): void {
        this.serverError = null;
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }
        this.isLoading = true;
        this._service
            .apply({
                vacancyId: this.data.vacancy.id,
                coverLetter: this.form.value.coverLetter.trim(),
            })
            .subscribe({
                next: (app) => {
                    this.isLoading = false;
                    this.dialogRef.close(app);
                },
                error: (err) => {
                    this.isLoading = false;
                    this.serverError =
                        err.error?.detail ??
                        err.error?.message ??
                        err.error?.error ??
                        'Failed to submit application.';
                },
            });
    }
}
