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
import { EmployerProfileService } from '../employer-profile.service';
import { UpdateUserGeneralInfo } from '../employer-profile.types';
export interface EditGeneralInfoDialogData {
    userId: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string | null;
}
@Component({
    selector: 'app-employer-edit-general-info-dialog',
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
    templateUrl: './edit-general-info-dialog.component.html',
})
export class EditGeneralInfoDialogComponent implements OnInit {
    form: FormGroup;
    isLoading = false;
    serverError: string | null = null;
    constructor(
        private _fb: FormBuilder,
        private _profileService: EmployerProfileService,
        public dialogRef: MatDialogRef<EditGeneralInfoDialogComponent>,
        @Inject(MAT_DIALOG_DATA)
        public data: EditGeneralInfoDialogData
    ) {
        this.form = this._fb.group({
            firstName: ['', [Validators.required, Validators.maxLength(200)]],
            lastName: ['', [Validators.required, Validators.maxLength(200)]],
            phone: ['', [Validators.maxLength(50)]],
        });
    }
    ngOnInit(): void {
        this.form.patchValue({
            firstName: this.data.firstName ?? '',
            lastName: this.data.lastName ?? '',
            phone: this.data.phone ?? '',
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
        const model: UpdateUserGeneralInfo = {
            firstName: value.firstName?.trim() ?? '',
            lastName: value.lastName?.trim() ?? '',
            phone: value.phone?.trim() || null,
        };
        this._profileService
            .updateGeneralInfo(this.data.userId, model)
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
            return `${field === 'firstName' ? 'First name' : field === 'lastName' ? 'Last name' : field} is required.`;
        }
        if (c.errors['maxlength']) {
            return `Must not exceed ${c.errors['maxlength'].requiredLength} characters.`;
        }
        return null;
    }
}
