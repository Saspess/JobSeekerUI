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
import { Company } from './companies.types';
export interface AddWorkExperienceDialogData {
    userId: string;
    company: Company;
}
@Component({
    selector: 'app-add-work-experience-dialog',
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
    templateUrl: './add-work-experience-dialog.component.html',
})
export class AddWorkExperienceDialogComponent implements OnInit {
    form: FormGroup;
    isLoading = false;
    serverError: string | null = null;
    constructor(
        private _fb: FormBuilder,
        private _service: CompaniesService,
        public dialogRef: MatDialogRef<AddWorkExperienceDialogComponent>,
        @Inject(MAT_DIALOG_DATA)
        public data: AddWorkExperienceDialogData
    ) {
        this.form = this._fb.group({
            positionTitle: [
                '',
                [Validators.required, Validators.maxLength(200)],
            ],
            startDate: ['', [Validators.required]],
            endDate: [null as string | null],
            isCurrent: [false],
            description: ['', [Validators.maxLength(5000)]],
        });
    }
    ngOnInit(): void {
        this.form.get('isCurrent')?.valueChanges.subscribe((v: boolean) => {
            v
                ? this.form.get('endDate')?.disable()
                : this.form.get('endDate')?.enable();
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
        const v = this.form.getRawValue();
        this._service
            .addWorkExperience(this.data.userId, {
                companyId: this.data.company.id,
                positionTitle: v.positionTitle.trim(),
                startDate: v.startDate,
                endDate: v.isCurrent ? null : v.endDate || null,
                isCurrent: !!v.isCurrent,
                description: v.description?.trim() || null,
            })
            .subscribe({
                next: () => {
                    this.isLoading = false;
                    this.dialogRef.close(true);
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
