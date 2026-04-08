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
import { CompaniesService } from './companies.service';
import { WorkExperienceRecord } from './companies.types';
export interface EditWorkExperienceDialogData {
    userId: string;
    record: WorkExperienceRecord;
}
@Component({
    selector: 'app-edit-work-experience-dialog',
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
    templateUrl: './edit-work-experience-dialog.component.html',
})
export class EditWorkExperienceDialogComponent implements OnInit {
    form: FormGroup;
    isLoading = false;
    serverError: string | null = null;
    constructor(
        private _fb: FormBuilder,
        private _service: CompaniesService,
        public dialogRef: MatDialogRef<EditWorkExperienceDialogComponent>,
        @Inject(MAT_DIALOG_DATA)
        public data: EditWorkExperienceDialogData
    ) {
        const r = data.record;
        this.form = this._fb.group({
            positionTitle: [
                r.positionTitle,
                [Validators.required, Validators.maxLength(200)],
            ],
            startDate: [r.startDate, [Validators.required]],
            endDate: [r.endDate ?? null],
            isCurrent: [r.isCurrent],
            description: [r.description ?? ''],
        });
    }
    ngOnInit(): void {
        this.form.get('isCurrent')?.valueChanges.subscribe((v: boolean) => {
            v
                ? this.form.get('endDate')?.disable()
                : this.form.get('endDate')?.enable();
        });
        if (this.data.record.isCurrent) this.form.get('endDate')?.disable();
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
        this._service
            .updateWorkExperience(this.data.userId, this.data.record.id, {
                positionTitle: v.positionTitle.trim(),
                startDate: v.startDate,
                endDate: v.isCurrent ? null : v.endDate || null,
                isCurrent: !!v.isCurrent,
                description: v.description?.trim() || null,
            })
            .subscribe({
                next: () => {
                    this.isLoading = false;
                    this.dialogRef.close({
                        positionTitle: v.positionTitle.trim(),
                        startDate: v.startDate,
                        endDate: v.isCurrent ? null : v.endDate || null,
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
                        'Failed.';
                },
            });
    }
    getError(field: string): string | null {
        const c = this.form.get(field);
        if (!c?.touched || !c.errors) return null;
        if (c.errors['required']) return 'This field is required.';
        if (c.errors['maxlength'])
            return `Max ${c.errors['maxlength'].requiredLength} characters.`;
        return null;
    }
}
