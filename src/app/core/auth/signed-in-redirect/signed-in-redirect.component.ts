import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from 'app/core/user/user.service';
import { take } from 'rxjs';
@Component({
    selector: 'app-signed-in-redirect',
    standalone: true,
    template: '',
})
export class SignedInRedirectComponent implements OnInit {
    constructor(
        private _userService: UserService,
        private _router: Router
    ) {}
    ngOnInit(): void {
        this._userService.user$.pipe(take(1)).subscribe((user) => {
            const role = user?.userRole ?? '';
            const path =
                role === 'Admin'
                    ? 'admin/profile'
                    : role === 'Employer'
                      ? 'employer/profile'
                      : 'jobseeker/profile';
            this._router.navigateByUrl(path);
        });
    }
}
