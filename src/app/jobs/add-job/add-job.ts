import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
  ReactiveFormsModule,
} from '@angular/forms';
import { JobService } from '../../core/services/job.service';
import { ApplicationStatus } from '../../core/models/job.model';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { ToastrService } from 'ngx-toastr';

// ── Custom Validator: salary must be between 100000 and 10000000 ──
function salaryValidator(control: AbstractControl): ValidationErrors | null {
  const val = control.value;
  if (val === null || val === '') return null;
  if (val < 100000) return { salaryTooLow: true };
  if (val > 10000000) return { salaryTooHigh: true };
  return null;
}

@Component({
  selector: 'app-add-job',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
  ],
  templateUrl: './add-job.html',
  styleUrl: './add-job.scss',
})
export class AddJob {
  private fb = inject(FormBuilder);
  private jobService = inject(JobService);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  loading = false;
  submitted = false;

  // All status options from enum
  statusOptions = Object.values(ApplicationStatus);

  form: FormGroup = this.fb.group({
    company: ['', [Validators.required, Validators.minLength(2)]],
    position: ['', [Validators.required, Validators.minLength(2)]],
    location: ['', Validators.required],
    salary: [null, [salaryValidator]],
    status: [ApplicationStatus.Applied, Validators.required],
    appliedDate: [new Date().toISOString().split('T')[0], Validators.required],
    notes: [''],
    jobUrl: [''],
  });

  // Getters for easy template access
  get company() {
    return this.form.get('company');
  }
  get position() {
    return this.form.get('position');
  }
  get location() {
    return this.form.get('location');
  }
  get salary() {
    return this.form.get('salary');
  }
  get status() {
    return this.form.get('status');
  }
  get appliedDate() {
    return this.form.get('appliedDate');
  }

  onSubmit(): void {
    if (this.form.invalid || this.submitted) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.submitted = true;

    const formVal = this.form.value;
    const jobData = {
      ...formVal,
      appliedDate:
        formVal.appliedDate instanceof Date
          ? formVal.appliedDate.toISOString().split('T')[0]
          : formVal.appliedDate,
      salary: formVal.salary ? Number(formVal.salary) : null,
      id: Date.now(), // ← force numeric ID
    };

    this.jobService.addJob(jobData).subscribe({
      next: () => {
        this.loading = false;
        this.toastr.success(`${jobData.company} added!`, 'Job Added ✅');
        this.router.navigate(['/jobs']);
      },
      error: () => {
        this.loading = false;
        this.submitted = false;
        this.toastr.error('Failed to add job', 'Error');
      },
    });
  }

  onReset(): void {
    this.form.reset({
      status: ApplicationStatus.Applied,
      appliedDate: new Date().toISOString().split('T')[0],
    });
  }
}
