import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Navigation } from 'app/core/navigation/navigation.types';
import { UserService } from 'app/core/user/user.service';
import { Observable, of, ReplaySubject, switchMap, take, tap } from 'rxjs';

const emptyNavigation: Navigation = {
    default: [],
    compact: [],
    futuristic: [],
    horizontal: [],
};

@Injectable({ providedIn: 'root' })
export class NavigationService {
    private _httpClient = inject(HttpClient);
    private _userService = inject(UserService);
    private _navigation = new ReplaySubject<Navigation>(1);

    get navigation$(): Observable<Navigation> {
        return this._navigation.asObservable();
    }

    get(): Observable<Navigation> {
        return this._userService.user$.pipe(
            take(1),
            switchMap((user) => {
                const role = user?.userRole ?? '';
                const url = this._getNavigationUrl(role);
                if (!url) {
                    this._navigation.next(emptyNavigation);
                    return of(emptyNavigation);
                }
                return this._httpClient.get<Navigation>(url).pipe(
                    tap((navigation) => {
                        this._navigation.next(navigation);
                    })
                );
            })
        );
    }

    private _getNavigationUrl(role: string): string | null {
        switch (role) {
            case 'Admin':
                return 'api/common/navigation/admin';
            case 'Employer':
                return 'api/common/navigation/employer';
            case 'JobSeeker':
                return 'api/common/navigation/jobseeker';
            default:
                return null;
        }
    }
}
