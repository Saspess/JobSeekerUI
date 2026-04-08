import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from 'app/core/auth/auth.service';
import { AuthUtils } from 'app/core/auth/auth.utils';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import {
    AddEducationRecordDialogComponent,
    AddEducationRecordDialogData,
} from './add-education-record-dialog.component';
import { CreateEducationDialogComponent } from './create-education-dialog.component';
import {
    EditEducationRecordDialogComponent,
    EditEducationRecordDialogData,
} from './edit-education-record-dialog.component';
import { EducationService } from './education.service';
import { EducationInstitution, EducationRecord } from './education.types';
@Component({
    selector: 'app-jobseeker-education-page',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatButtonModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        MatProgressSpinnerModule,
    ],
    templateUrl: './education-page.component.html',
})
export class EducationPageComponent implements OnInit {
    userId: string | undefined;
    myRecords: EducationRecord[] = [];
    institutions: EducationInstitution[] = [];
    searchQuery = '';
    loadingMy = true;
    loadingInstitutions = true;
    removingRecordId: number | null = null;
    addingEducationId: number | null = null;
    private searchSubject = new Subject<string>();
    constructor(
        private _authService: AuthService,
        private _educationService: EducationService,
        private _dialog: MatDialog
    ) {}
    ngOnInit(): void {
        let id = this._authService.user?.id;
        if (!id && this._authService.accessToken) {
            id =
                AuthUtils.getUserIdFromToken(this._authService.accessToken) ??
                undefined;
            if (id && this._authService.user) {
                this._authService.user = { ...this._authService.user, id };
            }
        }
        this.userId = id;
        if (this.userId) {
            this.loadMyRecords();
        } else {
            this.loadingMy = false;
        }
        this.loadInstitutions();
        this.searchSubject
            .pipe(debounceTime(300), distinctUntilChanged())
            .subscribe((search) => {
                this.loadInstitutions(search);
            });
    }
    onSearchInput(): void {
        this.searchSubject.next(this.searchQuery);
    }
    loadMyRecords(): void {
        if (!this.userId) {
            return;
        }
        this.loadingMy = true;
        this._educationService.getMyEducationRecords(this.userId).subscribe({
            next: (list) => {
                this.myRecords = list;
                this.loadingMy = false;
            },
            error: () => {
                this.loadingMy = false;
            },
        });
    }
    loadInstitutions(search?: string): void {
        this.loadingInstitutions = true;
        this._educationService.getInstitutions(search).subscribe({
            next: (list) => {
                this.institutions = list;
                this.loadingInstitutions = false;
            },
            error: () => {
                this.loadingInstitutions = false;
            },
        });
    }
    hasRecordForInstitution(educationId: number): boolean {
        return this.myRecords.some((r) => r.educationId === educationId);
    }
    openCreateInstitution(): void {
        const ref = this._dialog.open(CreateEducationDialogComponent, {
            width: '400px',
        });
        ref.afterClosed().subscribe(
            (created: EducationInstitution | undefined) => {
                if (created) {
                    this.loadInstitutions(this.searchQuery || undefined);
                }
            }
        );
    }
    openAddRecord(institution: EducationInstitution): void {
        if (!this.userId || this.addingEducationId != null) {
            return;
        }
        const data: AddEducationRecordDialogData = {
            userId: this.userId,
            institution,
        };
        const ref = this._dialog.open(AddEducationRecordDialogComponent, {
            data,
            width: '440px',
        });
        ref.afterClosed().subscribe((added: boolean | undefined) => {
            if (added && this.userId) {
                this.loadMyRecords();
            }
            this.addingEducationId = null;
        });
        this.addingEducationId = institution.id;
    }
    openEditRecord(record: EducationRecord): void {
        if (!this.userId) {
            return;
        }
        const data: EditEducationRecordDialogData = {
            userId: this.userId,
            record,
        };
        const ref = this._dialog.open(EditEducationRecordDialogComponent, {
            data,
            width: '440px',
        });
        ref.afterClosed().subscribe(
            (updated: Partial<EducationRecord> | undefined) => {
                if (updated) {
                    this.myRecords = this.myRecords.map((r) =>
                        r.id === record.id ? { ...r, ...updated } : r
                    );
                }
            }
        );
    }
    removeRecord(record: EducationRecord): void {
        if (!this.userId || this.removingRecordId != null) {
            return;
        }
        this.removingRecordId = record.id;
        this._educationService
            .removeEducationRecord(this.userId, record.id)
            .subscribe({
                next: () => {
                    this.myRecords = this.myRecords.filter(
                        (r) => r.id !== record.id
                    );
                    this.removingRecordId = null;
                },
                error: () => {
                    this.removingRecordId = null;
                },
            });
    }
    formatYears(record: EducationRecord): string {
        const to =
            record.yearTo != null
                ? String(record.yearTo)
                : record.isCurrent
                  ? 'present'
                  : '';
        return `${record.yearFrom}${to ? ' – ' + to : ''}`;
    }
}
