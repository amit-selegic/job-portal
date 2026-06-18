import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Job } from '../models/job.model';

@Injectable({ providedIn: 'root' })
export class JobService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/jobs';

  private jobsSubject = new BehaviorSubject<Job[]>([]);

  jobs$ = this.jobsSubject.asObservable();

  get currentJobs(): Job[] {
    return this.jobsSubject.value;
  }

  // ── READ ─────────────────────────────────────────────
  loadJobs(): Observable<Job[]> {
    return this.http.get<Job[]>(this.apiUrl).pipe(tap((jobs) => this.jobsSubject.next(jobs)));
  }

  getJobById(id: number | string): Observable<Job> {
    return this.http.get<Job>(`${this.apiUrl}/${id}`);
  }

  // ── CREATE ────────────────────────────────────────────
  addJob(job: Omit<Job, 'id'>): Observable<Job> {
    return this.http.post<Job>(this.apiUrl, job).pipe(
      tap((newJob) => {
        const updated = [...this.jobsSubject.value, newJob];
        this.jobsSubject.next(updated);
      }),
    );
  }

  // ── UPDATE ────────────────────────────────────────────
  updateJob(id: number | string, job: Partial<Job>): Observable<Job> {
    return this.http.patch<Job>(`${this.apiUrl}/${id}`, job).pipe(
      tap((updatedJob) => {
        const updated = this.jobsSubject.value.map((j) => (j.id === id ? updatedJob : j));
        this.jobsSubject.next(updated);
      }),
    );
  }

  // ── DELETE ────────────────────────────────────────────
  deleteJob(id: number | string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        const updated = this.jobsSubject.value.filter((j) => j.id !== id);
        this.jobsSubject.next(updated);
      }),
    );
  }

  // ── STATS ─────────────────────────────────────────────
  getStats() {
    const jobs = this.jobsSubject.value;
    return {
      total: jobs.length,
      applied: jobs.filter((j) => j.status === 'Applied').length,
      interview: jobs.filter((j) => j.status === 'Interview Scheduled').length,
      offer: jobs.filter((j) => j.status === 'Offer Received').length,
      rejected: jobs.filter((j) => j.status === 'Rejected').length,
      withdrawn: jobs.filter((j) => j.status === 'Withdrawn').length,
    };
  }
}
