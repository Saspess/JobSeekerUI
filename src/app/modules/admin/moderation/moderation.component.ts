import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { FuseConfirmationService } from '@fuse/services/confirmation';
import { AuthService } from 'app/core/auth/auth.service';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { AdminModerationService } from './admin-moderation.service';
import {
    AdminSkillListItem,
    AdminUserListItem,
    AdminVacancyListItem,
} from './admin-moderation.types';
@Component({
    selector: 'app-admin-moderation',
    standalone: true,
    encapsulation: ViewEncapsulation.None,
    imports: [
        CommonModule,
        FormsModule,
        MatButtonModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        MatProgressSpinnerModule,
        MatSnackBarModule,
        MatTabsModule,
    ],
    templateUrl: './moderation.component.html',
})
export class ModerationComponent implements OnInit, OnDestroy {
    users: AdminUserListItem[] = [];
    vacancies: AdminVacancyListItem[] = [];
    skills: AdminSkillListItem[] = [];
    userSearch = '';
    vacancySearch = '';
    skillSearch = '';
    loadingUsers = false;
    loadingVacancies = false;
    loadingSkills = false;
    deletingUserId: number | null = null;
    deletingVacancyId: number | null = null;
    deletingSkillId: number | null = null;
    currentUserId: number | null = null;
    private _userSearch$ = new Subject<string>();
    private _vacancySearch$ = new Subject<string>();
    private _skillSearch$ = new Subject<string>();
    private _destroy$ = new Subject<void>();
    constructor(
        private _moderation: AdminModerationService,
        private _confirmation: FuseConfirmationService,
        private _snackBar: MatSnackBar,
        private _auth: AuthService
    ) {}
    ngOnInit(): void {
        const id = this._auth.user?.id;
        this.currentUserId = id != null && id !== '' ? Number(id) : null;
        this._userSearch$
            .pipe(
                debounceTime(300),
                distinctUntilChanged(),
                takeUntil(this._destroy$)
            )
            .subscribe((q) => this.loadUsers(q));
        this._vacancySearch$
            .pipe(
                debounceTime(300),
                distinctUntilChanged(),
                takeUntil(this._destroy$)
            )
            .subscribe((q) => this.loadVacancies(q));
        this._skillSearch$
            .pipe(
                debounceTime(300),
                distinctUntilChanged(),
                takeUntil(this._destroy$)
            )
            .subscribe((q) => this.loadSkills(q));
        this.loadUsers('');
        this.loadVacancies('');
        this.loadSkills('');
    }
    ngOnDestroy(): void {
        this._destroy$.next();
        this._destroy$.complete();
    }
    onUserSearchInput(): void {
        this._userSearch$.next(this.userSearch);
    }
    onVacancySearchInput(): void {
        this._vacancySearch$.next(this.vacancySearch);
    }
    onSkillSearchInput(): void {
        this._skillSearch$.next(this.skillSearch);
    }
    canDeleteUser(user: AdminUserListItem): boolean {
        if (this.currentUserId != null && user.id === this.currentUserId) {
            return false;
        }
        return user.roleName !== 'Admin';
    }
    confirmDeleteUser(user: AdminUserListItem): void {
        if (!this.canDeleteUser(user)) {
            return;
        }
        const ref = this._confirmation.open({
            title: 'Delete user',
            message: `Remove <strong>${user.email}</strong>? This cannot be undone.`,
            icon: {
                show: true,
                name: 'heroicons_outline:exclamation-triangle',
                color: 'warn',
            },
            actions: {
                confirm: { show: true, label: 'Delete', color: 'warn' },
                cancel: { show: true, label: 'Cancel' },
            },
        });
        ref.afterClosed().subscribe((result) => {
            if (result !== 'confirmed') {
                return;
            }
            this.deletingUserId = user.id;
            this._moderation.deleteUser(user.id).subscribe({
                next: () => {
                    this.deletingUserId = null;
                    this.users = this.users.filter((u) => u.id !== user.id);
                    this._snackBar.open('User deleted', 'OK', {
                        duration: 3000,
                    });
                },
                error: (err) => {
                    this.deletingUserId = null;
                    const msg =
                        err?.status === 403
                            ? 'You cannot delete this user'
                            : err?.status === 404
                              ? 'User not found'
                              : 'Delete failed';
                    this._snackBar.open(msg, 'OK', { duration: 4000 });
                },
            });
        });
    }
    confirmDeleteVacancy(v: AdminVacancyListItem): void {
        const ref = this._confirmation.open({
            title: 'Delete vacancy',
            message: `Remove vacancy <strong>${v.title}</strong> and its applications?`,
            icon: {
                show: true,
                name: 'heroicons_outline:exclamation-triangle',
                color: 'warn',
            },
            actions: {
                confirm: { show: true, label: 'Delete', color: 'warn' },
                cancel: { show: true, label: 'Cancel' },
            },
        });
        ref.afterClosed().subscribe((result) => {
            if (result !== 'confirmed') {
                return;
            }
            this.deletingVacancyId = v.id;
            this._moderation.deleteVacancy(v.id).subscribe({
                next: () => {
                    this.deletingVacancyId = null;
                    this.vacancies = this.vacancies.filter(
                        (x) => x.id !== v.id
                    );
                    this._snackBar.open('Vacancy deleted', 'OK', {
                        duration: 3000,
                    });
                },
                error: () => {
                    this.deletingVacancyId = null;
                    this._snackBar.open('Delete failed', 'OK', {
                        duration: 4000,
                    });
                },
            });
        });
    }
    confirmDeleteSkill(s: AdminSkillListItem): void {
        const ref = this._confirmation.open({
            title: 'Delete skill',
            message: `Remove skill <strong>${s.name}</strong> from the directory and all profiles?`,
            icon: {
                show: true,
                name: 'heroicons_outline:exclamation-triangle',
                color: 'warn',
            },
            actions: {
                confirm: { show: true, label: 'Delete', color: 'warn' },
                cancel: { show: true, label: 'Cancel' },
            },
        });
        ref.afterClosed().subscribe((result) => {
            if (result !== 'confirmed') {
                return;
            }
            this.deletingSkillId = s.id;
            this._moderation.deleteSkill(s.id).subscribe({
                next: () => {
                    this.deletingSkillId = null;
                    this.skills = this.skills.filter((x) => x.id !== s.id);
                    this._snackBar.open('Skill deleted', 'OK', {
                        duration: 3000,
                    });
                },
                error: () => {
                    this.deletingSkillId = null;
                    this._snackBar.open('Delete failed', 'OK', {
                        duration: 4000,
                    });
                },
            });
        });
    }
    private loadUsers(search: string): void {
        this.loadingUsers = true;
        this._moderation.searchUsers(search || undefined).subscribe({
            next: (list) => {
                this.users = list;
                this.loadingUsers = false;
            },
            error: () => {
                this.loadingUsers = false;
                this._snackBar.open('Failed to load users', 'OK', {
                    duration: 4000,
                });
            },
        });
    }
    private loadVacancies(search: string): void {
        this.loadingVacancies = true;
        this._moderation.searchVacancies(search || undefined).subscribe({
            next: (list) => {
                this.vacancies = list;
                this.loadingVacancies = false;
            },
            error: () => {
                this.loadingVacancies = false;
                this._snackBar.open('Failed to load vacancies', 'OK', {
                    duration: 4000,
                });
            },
        });
    }
    private loadSkills(search: string): void {
        this.loadingSkills = true;
        this._moderation.searchSkills(search || undefined).subscribe({
            next: (list) => {
                this.skills = list;
                this.loadingSkills = false;
            },
            error: () => {
                this.loadingSkills = false;
                this._snackBar.open('Failed to load skills', 'OK', {
                    duration: 4000,
                });
            },
        });
    }
}
