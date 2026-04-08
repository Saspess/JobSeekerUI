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
import { JobSeekerProfileService } from '../jobseeker-profile.service';
import { Skill } from '../jobseeker-profile.types';
@Component({
    selector: 'app-create-skill-dialog',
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
    template: `
        <h2
            mat-dialog-title
            class="relative flex items-center justify-center p-4"
        >
            Create Skill
            <button
                mat-icon-button
                class="absolute right-2 top-2"
                (click)="isLoading ? $event.stopPropagation() : onClose()"
                aria-label="Close dialog"
                [disabled]="isLoading"
            >
                <mat-icon>close</mat-icon>
            </button>
        </h2>
        <mat-dialog-content class="mat-typography">
            <form
                [formGroup]="form"
                [class.pointer-events-none]="isLoading"
                [class.opacity-50]="isLoading"
            >
                <mat-form-field class="w-full">
                    <mat-label>Name</mat-label>
                    <input
                        matInput
                        formControlName="name"
                        placeholder="Skill name"
                    />
                    <mat-error *ngIf="getError('name')">{{
                        getError('name')
                    }}</mat-error>
                </mat-form-field>
                @if (serverError) {
                    <div class="mb-2 text-sm text-warn">{{ serverError }}</div>
                }
            </form>
        </mat-dialog-content>
        <mat-dialog-actions align="end">
            <button mat-button mat-dialog-close [disabled]="isLoading">
                <mat-icon>cancel</mat-icon> Cancel
            </button>
            <button
                mat-raised-button
                color="primary"
                (click)="onSubmit()"
                [disabled]="isLoading || !form.valid"
            >
                <span *ngIf="!isLoading">Create</span>
                <mat-spinner *ngIf="isLoading" diameter="24"></mat-spinner>
            </button>
        </mat-dialog-actions>
    `,
})
export class CreateSkillDialogComponent {
    form: FormGroup;
    isLoading = false;
    serverError: string | null = null;
    constructor(
        private _fb: FormBuilder,
        private _profileService: JobSeekerProfileService,
        public dialogRef: MatDialogRef<CreateSkillDialogComponent>,
        @Inject(MAT_DIALOG_DATA)
        public data: object
    ) {
        this.form = this._fb.group({
            name: ['', [Validators.required, Validators.maxLength(100)]],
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
        this._profileService.createSkill({ name }).subscribe({
            next: (skill: Skill) => {
                this.isLoading = false;
                this.dialogRef.close(skill);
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
