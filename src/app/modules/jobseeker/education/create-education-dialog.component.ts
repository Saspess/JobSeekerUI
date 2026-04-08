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
import { EducationService } from './education.service';
import { EducationInstitution } from './education.types';
@Component({
    selector: 'app-create-education-dialog',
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
    templateUrl: './create-education-dialog.component.html',
})
export class CreateEducationDialogComponent {
    form: FormGroup;
    isLoading = false;
    serverError: string | null = null;
    constructor(
        private _fb: FormBuilder,
        private _educationService: EducationService,
        public dialogRef: MatDialogRef<CreateEducationDialogComponent>,
        @Inject(MAT_DIALOG_DATA)
        public data: object
    ) {
        this.form = this._fb.group({
            name: ['', [Validators.required, Validators.maxLength(300)]],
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
        const name = this.form.get('name')?.value?.trim() ?? '';
        this._educationService.createInstitution({ name }).subscribe({
            next: (institution: EducationInstitution) => {
                this.isLoading = false;
                this.dialogRef.close(institution);
            },
            error: (err) => {
                this.isLoading = false;
                this.serverError =
                    err.error?.detail ??
                    err.error?.message ??
                    err.message ??
                    'Create failed.';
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
