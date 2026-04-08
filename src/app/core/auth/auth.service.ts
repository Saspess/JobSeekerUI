import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthUtils } from 'app/core/auth/auth.utils';
import { UserService } from 'app/core/user/user.service';
import {
    LoginRequestModel,
    LoginResponseModel,
    RegisterRequestModel,
    User,
} from 'app/core/user/user.types';
import { environment } from 'environments/environment';
import { Observable, of, switchMap, throwError } from 'rxjs';
@Injectable({ providedIn: 'root' })
export class AuthService {
    private _authenticated: boolean = false;
    private _httpClient = inject(HttpClient);
    private _userService = inject(UserService);
    set accessToken(token: string) {
        localStorage.setItem('accessToken', token);
    }
    get accessToken(): string {
        return localStorage.getItem('accessToken') ?? '';
    }
    private _user: User | null = null;
    set user(value: User | null) {
        this._user = value;
        if (value) {
            localStorage.setItem('currentUser', JSON.stringify(value));
        } else {
            localStorage.removeItem('currentUser');
        }
    }
    get user(): User | null {
        if (this._user) {
            return this._user;
        }
        const stored = localStorage.getItem('currentUser');
        if (stored) {
            this._user = JSON.parse(stored) as User;
            return this._user;
        }
        return null;
    }
    forgotPassword(email: string): Observable<any> {
        return this._httpClient.post('api/auth/forgot-password', email);
    }
    resetPassword(password: string): Observable<any> {
        return this._httpClient.post('api/auth/reset-password', password);
    }
    signIn(credentials: LoginRequestModel): Observable<any> {
        if (this._authenticated) {
            return throwError(() => 'User is already logged in.');
        }
        const body = {
            email: credentials.email,
            password: credentials.password,
        };
        return this._httpClient
            .post<LoginResponseModel>(
                `${environment.apiEndpoint}/Accounts/token`,
                body
            )
            .pipe(
                switchMap((response: LoginResponseModel) => {
                    this.accessToken = response.accessToken;
                    this._authenticated = true;
                    const name =
                        [response.firstName, response.lastName]
                            .filter(Boolean)
                            .join(' ') || response.email;
                    const user: User = {
                        id: String(response.userId),
                        name,
                        email: response.email,
                        avatar: 'images/avatars/favicon.png',
                        status: 'online',
                        userRole: response.userRole,
                        firstName: response.firstName ?? undefined,
                        lastName: response.lastName ?? undefined,
                        phone: response.phone ?? undefined,
                    };
                    this._userService.user = user;
                    this.user = user;
                    return of(response);
                })
            );
    }
    signInUsingToken(): Observable<boolean> {
        const currentUser = this.user;
        if (currentUser) {
            this._authenticated = true;
            this._userService.user = currentUser;
            return of(true);
        }
        return of(false);
    }
    signOut(): Observable<any> {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('currentUser');
        this._authenticated = false;
        this._user = null;
        return of(true);
    }
    signUp(model: RegisterRequestModel): Observable<any> {
        const body = {
            email: model.email,
            password: model.password,
            confirmPassword: model.confirmPassword,
            role: model.role,
            firstName: model.firstName,
            lastName: model.lastName,
            phone: model.phone ?? null,
        };
        return this._httpClient.post(
            `${environment.apiEndpoint}/Accounts/register`,
            body
        );
    }
    unlockSession(credentials: {
        email: string;
        password: string;
    }): Observable<any> {
        return this._httpClient.post('api/auth/unlock-session', credentials);
    }
    check(): Observable<boolean> {
        if (this._authenticated) {
            return of(true);
        }
        if (!this.accessToken) {
            this._clearStorage();
            return of(false);
        }
        try {
            if (AuthUtils.isTokenExpired(this.accessToken)) {
                this._clearStorage();
                return of(false);
            }
        } catch {
            this._clearStorage();
            return of(false);
        }
        return this.signInUsingToken();
    }
    private _clearStorage(): void {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('currentUser');
        this._authenticated = false;
        this._user = null;
    }
}
