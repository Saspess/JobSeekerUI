import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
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
import { Company, CreateCompanyRequest } from '../companies.types';
import { EmployerCompaniesService } from '../employer-companies.service';
export interface EditCompanyDialogData {
    userId: string;
    company: Company;
}
@Component({
    selector: 'app-employer-edit-company-dialog',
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
    templateUrl: './edit-company-dialog.component.html',
})
export class EditCompanyDialogComponent implements OnInit {
    form: FormGroup;
    isLoading = false;
    serverError: string | null = null;
    constructor(
        private _fb: FormBuilder,
        private _companiesService: EmployerCompaniesService,
        public dialogRef: MatDialogRef<EditCompanyDialogComponent>,
        @Inject(MAT_DIALOG_DATA)
        public data: EditCompanyDialogData
    ) {
        this.form = this._fb.group({
            name: ['', [Validators.required, Validators.maxLength(200)]],
            description: ['', [Validators.maxLength(5000)]],
            website: ['', [Validators.maxLength(500)]],
        });
    }
    ngOnInit(): void {
        this.form.patchValue({
            name: this.data.company.name ?? '',
            description: this.data.company.description ?? '',
            website: this.data.company.website ?? '',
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
        const value = this.form.getRawValue();
        const model: CreateCompanyRequest = {
            name: value.name?.trim() ?? '',
            description: value.description?.trim() || null,
            website: value.website?.trim() || null,
        };
        this._companiesService
            .updateCompany(this.data.userId, model)
            .subscribe({
                next: () => {
                    this.isLoading = false;
                    this.dialogRef.close(model);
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
            return 'Name is required.';
        }
        if (c.errors['maxlength']) {
            return `Must not exceed ${c.errors['maxlength'].requiredLength} characters.`;
        }
        return null;
    }
}
