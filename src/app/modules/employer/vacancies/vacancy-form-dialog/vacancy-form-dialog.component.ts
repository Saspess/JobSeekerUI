import { CommonModule } from '@angular/common';
import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import {
    FormBuilder,
    FormGroup,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import {
    MAT_DIALOG_DATA,
    MatDialogModule,
    MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { EmployerVacanciesService } from '../employer-vacancies.service';
import {
    SaveVacancy,
    Skill,
    Vacancy,
    VacancyType,
} from '../employer-vacancies.types';
export interface VacancyFormDialogData {
    vacancyTypes: VacancyType[];
    vacancy?: Vacancy | null;
}
@Component({
    selector: 'app-vacancy-form-dialog',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatIconModule,
        MatButtonModule,
        MatProgressSpinnerModule,
        MatChipsModule,
    ],
    templateUrl: './vacancy-form-dialog.component.html',
})
export class VacancyFormDialogComponent implements OnInit, OnDestroy {
    form: FormGroup;
    isLoading = false;
    serverError: string | null = null;
    skillSearch = '';
    skillResults: Skill[] = [];
    selectedSkills: Skill[] = [];
    isLoadingSkills = false;
    isCreatingSkill = false;
    private _destroy$ = new Subject<void>();
    private _skillSearch$ = new Subject<string>();
    get isEditMode(): boolean {
        return !!this.data.vacancy;
    }
    constructor(
        private _fb: FormBuilder,
        private _vacanciesService: EmployerVacanciesService,
        public dialogRef: MatDialogRef<VacancyFormDialogComponent>,
        @Inject(MAT_DIALOG_DATA)
        public data: VacancyFormDialogData
    ) {
        this.form = this._fb.group({
            title: ['', [Validators.required, Validators.maxLength(200)]],
            description: ['', [Validators.required]],
            vacancyTypeId: [null, [Validators.required]],
        });
    }
    ngOnInit(): void {
        if (this.data.vacancy) {
            this.form.patchValue({
                title: this.data.vacancy.title,
                description: this.data.vacancy.description,
                vacancyTypeId: this.data.vacancy.vacancyTypeId,
            });
            this._vacanciesService
                .getVacancySkills(this.data.vacancy.id)
                .pipe(takeUntil(this._destroy$))
                .subscribe((skills) => {
                    this.selectedSkills = skills;
                });
        }
        this._skillSearch$
            .pipe(
                debounceTime(300),
                distinctUntilChanged(),
                takeUntil(this._destroy$)
            )
            .subscribe((query) => this._searchSkills(query));
    }
    ngOnDestroy(): void {
        this._destroy$.next();
        this._destroy$.complete();
    }
    onSkillSearchChange(value: string): void {
        this.skillSearch = value;
        this._skillSearch$.next(value.trim());
    }
    private _searchSkills(query: string): void {
        if (!query) {
            this.skillResults = [];
            return;
        }
        this.isLoadingSkills = true;
        this._vacanciesService
            .getSkills(query)
            .pipe(takeUntil(this._destroy$))
            .subscribe({
                next: (skills) => {
                    this.skillResults = skills.filter(
                        (s) =>
                            !this.selectedSkills.some((sel) => sel.id === s.id)
                    );
                    this.isLoadingSkills = false;
                },
                error: () => {
                    this.isLoadingSkills = false;
                },
            });
    }
    addSkill(skill: Skill): void {
        if (!this.selectedSkills.some((s) => s.id === skill.id)) {
            this.selectedSkills = [...this.selectedSkills, skill];
        }
        this.skillResults = this.skillResults.filter((s) => s.id !== skill.id);
        this.skillSearch = '';
        this._skillSearch$.next('');
    }
    removeSkill(skillId: number): void {
        this.selectedSkills = this.selectedSkills.filter(
            (s) => s.id !== skillId
        );
    }
    createAndAddSkill(): void {
        const name = this.skillSearch.trim();
        if (!name) return;
        this.isCreatingSkill = true;
        this._vacanciesService
            .createSkill(name)
            .pipe(takeUntil(this._destroy$))
            .subscribe({
                next: (skill) => {
                    this.isCreatingSkill = false;
                    this.addSkill(skill);
                },
                error: () => {
                    this.isCreatingSkill = false;
                },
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
        const model: SaveVacancy = {
            title: value.title?.trim() ?? '',
            description: value.description?.trim() ?? '',
            vacancyTypeId: value.vacancyTypeId,
            skillIds: this.selectedSkills.map((s) => s.id),
        };
        if (this.isEditMode && this.data.vacancy) {
            this._vacanciesService
                .updateVacancy(this.data.vacancy.id, model)
                .subscribe({
                    next: () => {
                        this.isLoading = false;
                        const updated: Vacancy = {
                            ...this.data.vacancy!,
                            title: model.title,
                            description: model.description,
                            vacancyTypeId: model.vacancyTypeId,
                            vacancyTypeName:
                                this.data.vacancyTypes.find(
                                    (t) => t.id === model.vacancyTypeId
                                )?.name ?? '',
                        };
                        this.dialogRef.close(updated);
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
        } else {
            this._vacanciesService.createVacancy(model).subscribe({
                next: (created) => {
                    this.isLoading = false;
                    this.dialogRef.close(created);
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
    }
    getError(field: string): string | null {
        const c = this.form.get(field);
        if (!c?.touched || !c.errors) return null;
        if (c.errors['required'])
            return `${field === 'title' ? 'Title' : field === 'description' ? 'Description' : 'Vacancy type'} is required.`;
        if (c.errors['maxlength'])
            return `Must not exceed ${c.errors['maxlength'].requiredLength} characters.`;
        return null;
    }
}
