import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { JobSeekerProfileService } from '../jobseeker-profile.service';
import { Skill } from '../jobseeker-profile.types';
import { CreateSkillDialogComponent } from './create-skill-dialog.component';
@Component({
    selector: 'app-jobseeker-skills',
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
    templateUrl: './skills.component.html',
})
export class SkillsComponent implements OnInit {
    @Input()
    userId!: string;
    mySkills: Skill[] = [];
    allSkills: Skill[] = [];
    searchQuery = '';
    loadingMy = true;
    loadingAll = true;
    addingSkillId: number | null = null;
    removingSkillId: number | null = null;
    private searchSubject = new Subject<string>();
    constructor(
        private _profileService: JobSeekerProfileService,
        private _dialog: MatDialog
    ) {}
    ngOnInit(): void {
        this.loadMySkills();
        this.loadAllSkills();
        this.searchSubject
            .pipe(debounceTime(300), distinctUntilChanged())
            .subscribe((search) => {
                this.loadAllSkills(search);
            });
    }
    onSearchInput(): void {
        this.searchSubject.next(this.searchQuery);
    }
    loadMySkills(): void {
        if (!this.userId) {
            return;
        }
        this.loadingMy = true;
        this._profileService.getMySkills(this.userId).subscribe({
            next: (list) => {
                this.mySkills = list;
                this.loadingMy = false;
            },
            error: () => {
                this.loadingMy = false;
            },
        });
    }
    loadAllSkills(search?: string): void {
        this.loadingAll = true;
        this._profileService.getAllSkills(search).subscribe({
            next: (list) => {
                this.allSkills = list;
                this.loadingAll = false;
            },
            error: () => {
                this.loadingAll = false;
            },
        });
    }
    hasSkill(skillId: number): boolean {
        return this.mySkills.some((s) => s.id === skillId);
    }
    addSkill(skill: Skill): void {
        if (!this.userId || this.addingSkillId != null) {
            return;
        }
        this.addingSkillId = skill.id;
        this._profileService
            .addSkill(this.userId, { skillId: skill.id })
            .subscribe({
                next: () => {
                    this.mySkills = [...this.mySkills, skill].sort((a, b) =>
                        a.name.localeCompare(b.name)
                    );
                    this.addingSkillId = null;
                },
                error: () => {
                    this.addingSkillId = null;
                },
            });
    }
    removeSkill(skill: Skill): void {
        if (!this.userId || this.removingSkillId != null) {
            return;
        }
        this.removingSkillId = skill.id;
        this._profileService.removeSkill(this.userId, skill.id).subscribe({
            next: () => {
                this.mySkills = this.mySkills.filter((s) => s.id !== skill.id);
                this.removingSkillId = null;
            },
            error: () => {
                this.removingSkillId = null;
            },
        });
    }
    removeFromMySkills(skill: Skill): void {
        this.removeSkill(skill);
    }
    openCreateSkill(): void {
        const ref = this._dialog.open(CreateSkillDialogComponent, {
            width: '400px',
        });
        ref.afterClosed().subscribe((created: Skill | undefined) => {
            if (created) {
                this.loadAllSkills(this.searchQuery || undefined);
            }
        });
    }
}
