import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from 'app/core/auth/auth.service';
import { AuthUtils } from 'app/core/auth/auth.utils';
import {
    EditAboutDialogComponent,
    EditAboutDialogData,
} from './edit-about-dialog/edit-about-dialog.component';
import {
    EditGeneralInfoDialogComponent,
    EditGeneralInfoDialogData,
} from './edit-general-info-dialog/edit-general-info-dialog.component';
import { JobSeekerProfileService } from './jobseeker-profile.service';
import {
    JobSeekerProfile,
    UpdateUserGeneralInfo,
} from './jobseeker-profile.types';
@Component({
    selector: 'app-jobseeker-profile',
    standalone: true,
    templateUrl: './profile.component.html',
    encapsulation: ViewEncapsulation.None,
    imports: [MatButtonModule, MatIconModule, MatProgressSpinnerModule],
})
export class JobseekerProfileComponent implements OnInit {
    profile: JobSeekerProfile | null = null;
    loading = true;
    constructor(
        private _authService: AuthService,
        private _profileService: JobSeekerProfileService,
        private _dialog: MatDialog
    ) {}
    ngOnInit(): void {
        this.loadProfile();
    }
    openEditGeneralInfo(): void {
        const userId = this._authService.user?.id;
        if (!userId || !this.profile) {
            return;
        }
        const data: EditGeneralInfoDialogData = {
            userId,
            firstName: this.profile.firstName,
            lastName: this.profile.lastName,
            email: this.profile.email,
            phone: this.profile.phone ?? null,
        };
        const ref = this._dialog.open(EditGeneralInfoDialogComponent, {
            data,
            width: '400px',
        });
        ref.afterClosed().subscribe(
            (result: UpdateUserGeneralInfo | undefined) => {
                if (result && this.profile) {
                    this.profile = {
                        ...this.profile,
                        firstName: result.firstName,
                        lastName: result.lastName,
                        phone: result.phone ?? null,
                    };
                }
            }
        );
    }
    openEditAbout(): void {
        const userId = this._authService.user?.id;
        if (!userId || !this.profile) {
            return;
        }
        const data: EditAboutDialogData = {
            userId,
            about: this.profile.about ?? null,
        };
        const ref = this._dialog.open(EditAboutDialogComponent, {
            data,
            width: '500px',
        });
        ref.afterClosed().subscribe((result: string | null | undefined) => {
            if (result !== undefined && this.profile) {
                this.profile = { ...this.profile, about: result };
            }
        });
    }
    private loadProfile(): void {
        let userId = this._authService.user?.id;
        if (!userId && this._authService.accessToken) {
            userId =
                AuthUtils.getUserIdFromToken(this._authService.accessToken) ??
                undefined;
            if (userId && this._authService.user) {
                this._authService.user = {
                    ...this._authService.user,
                    id: userId,
                };
            }
        }
        if (!userId) {
            this.loading = false;
            return;
        }
        this.loading = true;
        this._profileService.getProfile(userId).subscribe({
            next: (data) => {
                this.profile = data;
                this.loading = false;
            },
            error: () => {
                this.loading = false;
            },
        });
    }
}
