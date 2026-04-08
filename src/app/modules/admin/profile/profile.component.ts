import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from 'app/core/auth/auth.service';
import { AdminProfileService } from './admin-profile.service';
import { AdminProfile, UpdateUserGeneralInfo } from './admin-profile.types';
import {
    EditGeneralInfoDialogComponent,
    EditGeneralInfoDialogData,
} from './edit-general-info-dialog/edit-general-info-dialog.component';
@Component({
    selector: 'app-admin-profile',
    standalone: true,
    templateUrl: './profile.component.html',
    encapsulation: ViewEncapsulation.None,
    imports: [MatButtonModule, MatIconModule, MatProgressSpinnerModule],
})
export class ProfileComponent implements OnInit {
    profile: AdminProfile | null = null;
    loading = true;
    constructor(
        private _authService: AuthService,
        private _profileService: AdminProfileService,
        private _dialog: MatDialog
    ) {}
    ngOnInit(): void {
        this.loadProfile();
    }
    loadProfile(): void {
        const userId = this._authService.user?.id;
        if (!userId) {
            this.loading = false;
            return;
        }
        this._profileService.getProfile(userId).subscribe({
            next: (p) => {
                this.profile = p;
                this.loading = false;
            },
            error: () => {
                this.loading = false;
            },
        });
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
}
