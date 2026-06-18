import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
  ReactiveFormsModule,
} from '@angular/forms';
import { JobService } from '../../core/services/job.service';
import { Job, ApplicationStatus } from '../../core/models/job.model';
import { StatusColorPipe } from '../../shared/pipes/status-color-pipe';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDialogModule } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';

// Custom salary validator
function salaryValidator(control: AbstractControl): ValidationErrors | null {
  const val = control.value;
  if (val === null || val === '') return null;
  if (val < 100000) return { salaryTooLow: true };
  if (val > 10000000) return { salaryTooHigh: true };
  return null;
}

@Component({
  selector: 'app-job-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    StatusColorPipe,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDividerModule,
    MatChipsModule,
    MatProgressBarModule,
    MatDialogModule,
  ],
  templateUrl: './job-detail.html',
  styleUrl: './job-detail.scss',
})
export class JobDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private jobService = inject(JobService);
  private fb = inject(FormBuilder);
  private toastr = inject(ToastrService);
  private cdr = inject(ChangeDetectorRef);

  job: Job | null = null;
  loading = true;
  editMode = false;
  saving = false;
  notFound = false;

  statusOptions = Object.values(ApplicationStatus);

  editForm: FormGroup = this.fb.group({
    company: ['', [Validators.required, Validators.minLength(2)]],
    position: ['', [Validators.required, Validators.minLength(2)]],
    location: ['', Validators.required],
    salary: [null, [salaryValidator]],
    status: ['', Validators.required],
    appliedDate: ['', Validators.required],
    notes: [''],
    jobUrl: [''],
  });

  get company() {
    return this.editForm.get('company');
  }
  get position() {
    return this.editForm.get('position');
  }
  get location() {
    return this.editForm.get('location');
  }
  get salary() {
    return this.editForm.get('salary');
  }
  get status() {
    return this.editForm.get('status');
  }
  get appliedDate() {
    return this.editForm.get('appliedDate');
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id'); // string not Number()

    if (!id) {
      this.notFound = true;
      this.loading = false;
      this.cdr.detectChanges();
      return;
    }

    this.jobService.getJobById(id).subscribe({
      next: (job) => {
        this.job = job;
        this.loading = false;
        this.populateForm(job);
        this.cdr.detectChanges();
      },
      error: () => {
        this.notFound = true;
        this.loading = false;
        this.cdr.detectChanges();
        this.toastr.error('Job not found', 'Error');
      },
    });
  }

  populateForm(job: Job): void {
    this.editForm.patchValue({
      company: job.company,
      position: job.position,
      location: job.location,
      salary: job.salary,
      status: job.status,
      appliedDate: job.appliedDate,
      notes: job.notes || '',
      jobUrl: job.jobUrl || '',
    });
  }

  toggleEdit(): void {
    this.editMode = !this.editMode;
    if (!this.editMode && this.job) {
      this.populateForm(this.job);
    }
    this.cdr.detectChanges();
  }

  onSave(): void {
    if (this.editForm.invalid || !this.job?.id) {
      this.editForm.markAllAsTouched();
      return;
    }
    this.saving = true;

    const formVal = this.editForm.value;
    const updated = {
      ...formVal,
      salary: formVal.salary ? Number(formVal.salary) : null,
    };

    this.jobService.updateJob(this.job.id, updated).subscribe({
      // ← no Number()
      next: (job) => {
        this.job = job;
        this.saving = false;
        this.editMode = false;
        this.cdr.detectChanges();
        this.toastr.success('Job updated successfully!', 'Saved ✅');
      },
      error: () => {
        this.saving = false;
        this.cdr.detectChanges();
        this.toastr.error('Failed to update job', 'Error');
      },
    });
  }

  onDelete(): void {
    if (!this.job?.id) return;
    if (!confirm(`Delete ${this.job.company} - ${this.job.position}?\nThis cannot be undone.`))
      return;

    this.jobService.deleteJob(this.job.id).subscribe({
      // ← no Number()
      next: () => {
        this.toastr.success('Job deleted', 'Deleted');
        this.router.navigate(['/jobs']);
      },
      error: () => {
        this.toastr.error('Failed to delete job', 'Error');
      },
    });
  }

  formatSalary(salary: number | null): string {
    if (!salary) return 'Not specified';
    return '₹' + salary.toLocaleString('en-IN');
  }

  getStatusColor(status: string): string {
    const map: Record<string, string> = {
      Applied: '#1565C0',
      'Interview Scheduled': '#E65100',
      'Offer Received': '#2E7D32',
      Rejected: '#C62828',
      Withdrawn: '#6D4C41',
    };
    return map[status] || '#666';
  }
}
