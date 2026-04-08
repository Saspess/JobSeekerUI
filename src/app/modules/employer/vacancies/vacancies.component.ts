import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from 'app/core/auth/auth.service';
import { EmployerVacanciesService } from './employer-vacancies.service';
import { Vacancy, VacancyType } from './employer-vacancies.types';
import {
    VacancyFormDialogComponent,
    VacancyFormDialogData,
} from './vacancy-form-dialog/vacancy-form-dialog.component';
@Component({
    selector: 'app-employer-vacancies',
    standalone: true,
    templateUrl: './vacancies.component.html',
    encapsulation: ViewEncapsulation.None,
    imports: [
        CommonModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule,
    ],
})
export class VacanciesComponent implements OnInit {
    vacancies: Vacancy[] = [];
    vacancyTypes: VacancyType[] = [];
    loading = true;
    constructor(
        private _authService: AuthService,
        private _vacanciesService: EmployerVacanciesService,
        private _dialog: MatDialog
    ) {}
    ngOnInit(): void {
        this.loadVacancyTypes();
        this.loadVacancies();
    }
    loadVacancyTypes(): void {
        this._vacanciesService.getVacancyTypes().subscribe({
            next: (types) => {
                this.vacancyTypes = types;
            },
        });
    }
    loadVacancies(): void {
        const userId = this._authService.user?.id;
        if (!userId) {
            this.loading = false;
            return;
        }
        this._vacanciesService.getVacancies(userId).subscribe({
            next: (vacancies) => {
                this.vacancies = vacancies;
                this.loading = false;
            },
            error: () => {
                this.loading = false;
            },
        });
    }
    openCreateDialog(): void {
        const data: VacancyFormDialogData = { vacancyTypes: this.vacancyTypes };
        const ref = this._dialog.open(VacancyFormDialogComponent, {
            data,
            width: '500px',
        });
        ref.afterClosed().subscribe((result: Vacancy | undefined) => {
            if (result) {
                this.vacancies = [result, ...this.vacancies];
            }
        });
    }
    openEditDialog(vacancy: Vacancy): void {
        const data: VacancyFormDialogData = {
            vacancyTypes: this.vacancyTypes,
            vacancy,
        };
        const ref = this._dialog.open(VacancyFormDialogComponent, {
            data,
            width: '500px',
        });
        ref.afterClosed().subscribe((result: Vacancy | undefined) => {
            if (result) {
                this.vacancies = this.vacancies.map((v) =>
                    v.id === result.id ? result : v
                );
            }
        });
    }
}
