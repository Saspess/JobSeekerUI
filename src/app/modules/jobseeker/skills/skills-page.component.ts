import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { AuthService } from 'app/core/auth/auth.service';
import { AuthUtils } from 'app/core/auth/auth.utils';
import { SkillsComponent } from '../profile/skills/skills.component';
@Component({
    selector: 'app-jobseeker-skills-page',
    standalone: true,
    encapsulation: ViewEncapsulation.None,
    imports: [SkillsComponent],
    template: `
        <div
            class="mx-auto w-full min-w-0 max-w-6xl px-6 py-8 sm:px-8 md:px-10 lg:px-12"
        >
            <div class="flex flex-col gap-6">
                <div class="text-3xl font-semibold">Skills</div>
                @if (userId) {
                    <app-jobseeker-skills
                        [userId]="userId"
                    ></app-jobseeker-skills>
                }
            </div>
        </div>
    `,
})
export class JobseekerSkillsPageComponent implements OnInit {
    userId: string | undefined;
    constructor(private _authService: AuthService) {}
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
    }
}
