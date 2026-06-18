import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Subject, combineLatest } from 'rxjs';
import { debounceTime, distinctUntilChanged, startWith } from 'rxjs/operators';
import { JobService } from '../../core/services/job.service';
import { Job, ApplicationStatus } from '../../core/models/job.model';
import { StatusColorPipe } from '../../shared/pipes/status-color-pipe';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ToastrService } from 'ngx-toastr';

type SortField = 'company' | 'appliedDate' | 'salary';
type SortDir = 'asc' | 'desc';

@Component({
  selector: 'app-job-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    StatusColorPipe,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatMenuModule,
    MatDividerModule,
    MatProgressBarModule,
  ],
  templateUrl: './job-list.html',
  styleUrl: './job-list.scss',
})
export class JobList implements OnInit, OnDestroy {
  private jobService = inject(JobService);
  private toastr = inject(ToastrService);
  private cdr = inject(ChangeDetectorRef);
  private destroy$ = new Subject<void>();

  searchControl = new FormControl('');
  filterControl = new FormControl('all');

  allJobs: Job[] = [];
  filteredJobs: Job[] = [];
  loading = true;
  error = false;

  sortField: SortField = 'appliedDate';
  sortDir: SortDir = 'desc';

  statusOptions = ['all', ...Object.values(ApplicationStatus)];

  ngOnInit(): void {
    this.jobService.loadJobs().subscribe({
      next: (jobs) => {
        this.allJobs = jobs;
        this.filteredJobs = this.sortJobs([...jobs]);
        this.loading = false;
        this.cdr.detectChanges();

        // Set up reactive search/filter after data loads
        combineLatest([
          this.searchControl.valueChanges.pipe(
            startWith(''),
            debounceTime(300),
            distinctUntilChanged(),
          ),
          this.filterControl.valueChanges.pipe(startWith('all')),
        ])
          .pipe()
          .subscribe(([search, filter]) => {
            this.applyFilters(this.allJobs, search || '', filter || 'all');
            this.cdr.detectChanges();
          });
      },
      error: (err) => {
        console.error('Failed to load jobs:', err);
        this.loading = false;
        this.error = true;
        this.cdr.detectChanges();
        this.toastr.error('Could not connect to API. Is json-server running?', 'Error');
      },
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  applyFilters(jobs: Job[], search: string, filter: string): void {
    let result = [...jobs];

    if (filter !== 'all') {
      result = result.filter((j) => j.status === filter);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (j) =>
          j.company.toLowerCase().includes(q) ||
          j.position.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q),
      );
    }

    this.filteredJobs = this.sortJobs(result);
  }

  sortJobs(jobs: Job[]): Job[] {
    return [...jobs].sort((a, b) => {
      let valA: any;
      let valB: any;

      if (this.sortField === 'appliedDate') {
        valA = new Date(a.appliedDate).getTime();
        valB = new Date(b.appliedDate).getTime();
      } else if (this.sortField === 'salary') {
        valA = a.salary ?? 0;
        valB = b.salary ?? 0;
      } else {
        valA = a.company.toLowerCase();
        valB = b.company.toLowerCase();
      }

      if (valA < valB) return this.sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return this.sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }

  setSort(field: SortField): void {
    if (this.sortField === field) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDir = 'asc';
    }
    this.applyFilters(
      this.allJobs,
      this.searchControl.value || '',
      this.filterControl.value || 'all',
    );
  }

  deleteJob(job: Job, event: Event): void {
    event.stopPropagation();
    if (!confirm(`Delete ${job.company} - ${job.position}?`)) return;

    this.jobService.deleteJob(job.id!).subscribe({
      // ← no Number()
      next: () => {
        this.allJobs = this.allJobs.filter((j) => j.id !== job.id);
        this.filteredJobs = this.filteredJobs.filter((j) => j.id !== job.id);
        this.cdr.detectChanges();
        this.toastr.success('Job deleted', 'Deleted');
      },
      error: () => this.toastr.error('Failed to delete', 'Error'),
    });
  }

  getSortIcon(field: SortField): string {
    if (this.sortField !== field) return 'unfold_more';
    return this.sortDir === 'asc' ? 'arrow_upward' : 'arrow_downward';
  }

  formatSalary(salary: number | null): string {
    if (!salary) return 'Not specified';
    return '₹' + salary.toLocaleString('en-IN');
  }
}
