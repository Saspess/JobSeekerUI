import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Company } from './companies.types';
import { CompaniesService } from './companies.service';
import { CreateCompanyDialogComponent } from './create-company-dialog.component';

@Component({
    selector: 'app-jobseeker-companies-page',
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
    templateUrl: './companies-page.component.html',
})
export class CompaniesPageComponent implements OnInit {
    companies: Company[] = [];
    searchQuery = '';
    loading = true;
    private searchSubject = new Subject<string>();

    constructor(
        private _companiesService: CompaniesService,
        private _dialog: MatDialog
    ) {}

    ngOnInit(): void {
        this.loadCompanies();
        this.searchSubject.pipe(
            debounceTime(300),
            distinctUntilChanged()
        ).subscribe((search) => {
            this.loadCompanies(search);
        });
    }

    onSearchInput(): void {
        this.searchSubject.next(this.searchQuery);
    }

    loadCompanies(search?: string): void {
        this.loading = true;
        this._companiesService.getCompanies(search).subscribe({
            next: (list) => {
                this.companies = list;
                this.loading = false;
            },
            error: () => {
                this.loading = false;
            },
        });
    }

    openCreateCompany(): void {
        const ref = this._dialog.open(CreateCompanyDialogComponent, {
            width: '480px',
        });
        ref.afterClosed().subscribe((created: Company | undefined) => {
            if (created) {
                this.loadCompanies(this.searchQuery || undefined);
            }
        });
    }
}
