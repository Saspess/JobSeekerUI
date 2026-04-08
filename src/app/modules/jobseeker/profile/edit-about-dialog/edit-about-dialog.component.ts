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
import { ValidationHelper } from 'app/core/helpers/validation.helper';
import { JobSeekerProfileService } from '../jobseeker-profile.service';
import { UpdateAbout } from '../jobseeker-profile.types';
export interface EditAboutDialogData {
    userId: string;
    about: string | null;
}
@Component({
    selector: 'app-edit-about-dialog',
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
    templateUrl: './edit-about-dialog.component.html',
})
export class EditAboutDialogComponent implements OnInit {
    form: FormGroup;
    isLoading = false;
    serverError: string | null = null;
    constructor(
        private _fb: FormBuilder,
        private _profileService: JobSeekerProfileService,
        public dialogRef: MatDialogRef<EditAboutDialogComponent>,
        @Inject(MAT_DIALOG_DATA)
        public data: EditAboutDialogData
    ) {
        this.form = this._fb.group({
            about: [
                '',
                [
                    ValidationHelper.whitespaceValidator,
                    Validators.maxLength(5000),
                ],
            ],
        });
    }
    ngOnInit(): void {
        this.form.patchValue({
            about: this.data.about ?? '',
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
        const trimmed = value.about?.trim();
        const model: UpdateAbout = {
            about: trimmed === '' ? null : trimmed,
        };
        this._profileService.updateAbout(this.data.userId, model).subscribe({
            next: () => {
                this.isLoading = false;
                this.dialogRef.close(model.about ?? null);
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
        if (c.errors['whitespace']) {
            return 'About cannot be only whitespace.';
        }
        if (c.errors['maxlength']) {
            return `Must not exceed ${c.errors['maxlength'].requiredLength} characters.`;
        }
        return null;
    }
}
