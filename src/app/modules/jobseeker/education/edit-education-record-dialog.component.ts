import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import {
    FormBuilder,
    FormGroup,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import {
    MAT_DIALOG_DATA,
    MatDialogModule,
    MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { EducationService } from './education.service';
import { EducationRecord } from './education.types';
export interface EditEducationRecordDialogData {
    userId: string;
    record: EducationRecord;
}
@Component({
    selector: 'app-edit-education-record-dialog',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatCheckboxModule,
        MatIconModule,
        MatButtonModule,
        MatProgressSpinnerModule,
    ],
    templateUrl: './edit-education-record-dialog.component.html',
})
export class EditEducationRecordDialogComponent implements OnInit {
    form: FormGroup;
    isLoading = false;
    serverError: string | null = null;
    constructor(
        private _fb: FormBuilder,
        private _educationService: EducationService,
        public dialogRef: MatDialogRef<EditEducationRecordDialogComponent>,
        @Inject(MAT_DIALOG_DATA)
        public data: EditEducationRecordDialogData
    ) {
        this.form = this._fb.group({
            fieldOfStudy: ['', [Validators.maxLength(200)]],
            yearFrom: [
                new Date().getFullYear(),
                [
                    Validators.required,
                    Validators.min(1900),
                    Validators.max(2100),
                ],
            ],
            yearTo: [
                null as number | null,
                [Validators.min(1900), Validators.max(2100)],
            ],
            isCurrent: [false],
            description: ['', [Validators.maxLength(5000)]],
        });
    }
    ngOnInit(): void {
        const r = this.data.record;
        this.form.patchValue({
            fieldOfStudy: r.fieldOfStudy ?? '',
            yearFrom: r.yearFrom,
            yearTo: r.yearTo ?? null,
            isCurrent: r.isCurrent,
            description: r.description ?? '',
        });
        this.form
            .get('isCurrent')
            ?.valueChanges.subscribe((isCurrent: boolean) => {
                const yearTo = this.form.get('yearTo');
                if (isCurrent) {
                    yearTo?.setValue(null);
                    yearTo?.disable();
                } else {
                    yearTo?.enable();
                }
            });
        if (r.isCurrent) {
            this.form.get('yearTo')?.disable();
        }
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
        const v = this.form.getRawValue();
        const yearTo = v.isCurrent
            ? null
            : v.yearTo != null && v.yearTo !== ''
              ? Number(v.yearTo)
              : null;
        this._educationService
            .updateEducationRecord(this.data.userId, this.data.record.id, {
                fieldOfStudy: v.fieldOfStudy?.trim() || null,
                yearFrom: Number(v.yearFrom),
                yearTo,
                isCurrent: !!v.isCurrent,
                description: v.description?.trim() || null,
            })
            .subscribe({
                next: () => {
                    this.isLoading = false;
                    this.dialogRef.close({
                        fieldOfStudy: v.fieldOfStudy?.trim() || null,
                        yearFrom: Number(v.yearFrom),
                        yearTo,
                        isCurrent: !!v.isCurrent,
                        description: v.description?.trim() || null,
                    });
                },
                error: (err) => {
                    this.isLoading = false;
                    this.serverError =
                        err.error?.detail ??
                        err.error?.message ??
                        err.message ??
                        'Update failed.';
                },
            });
    }
    getError(field: string): string | null {
        const c = this.form.get(field);
        if (!c?.touched || !c.errors) {
            return null;
        }
        if (c.errors['required']) {
            return 'This field is required.';
        }
        if (c.errors['min'] || c.errors['max']) {
            return 'Year must be between 1900 and 2100.';
        }
        if (c.errors['maxlength']) {
            return `Must not exceed ${c.errors['maxlength'].requiredLength} characters.`;
        }
        return null;
    }
}
