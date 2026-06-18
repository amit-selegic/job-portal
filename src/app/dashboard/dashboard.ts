import { Component, inject, OnInit, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { JobService } from '../core/services/job.service';
import { ThemeService } from '../core/services/theme.service';
import { Job } from '../core/models/job.model';
import { StatusColorPipe } from '../shared/pipes/status-color-pipe';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    DatePipe,
    StatusColorPipe,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatProgressBarModule,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit, AfterViewInit {
  private jobService = inject(JobService);
  private themeService = inject(ThemeService);

  // Chart canvas reference
  @ViewChild('statusChart') chartRef!: ElementRef<HTMLCanvasElement>;

  jobs: Job[] = [];
  loading = true;
  chart: Chart | null = null;

  // Stats object
  stats = {
    total: 0,
    applied: 0,
    interview: 0,
    offer: 0,
    rejected: 0,
    withdrawn: 0,
  };

  // Recent 5 jobs sorted by date
  recentJobs: Job[] = [];

  ngOnInit(): void {
    // Subscribe to jobs$ BehaviorSubject directly
    this.jobService.jobs$.subscribe((jobs) => {
      this.jobs = jobs;
      this.stats = this.jobService.getStats();
      this.recentJobs = [...jobs]
        .sort((a, b) => new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime())
        .slice(0, 5);

      if (jobs.length >= 0) {
        this.loading = false;
        setTimeout(() => this.buildChart(), 100);
      }
    });

    // Trigger the HTTP call
    this.jobService.loadJobs().subscribe({
      error: (err) => {
        console.error('API Error:', err);
        this.loading = false;
      },
    });
  }

  ngAfterViewInit(): void {}

  buildChart(): void {
    if (!this.chartRef?.nativeElement) return;

    // Destroy old chart before redrawing
    if (this.chart) this.chart.destroy();

    const isDark = this.themeService.isDark;
    const textColor = isDark ? '#e0e0e0' : '#212121';

    this.chart = new Chart(this.chartRef.nativeElement, {
      type: 'doughnut',
      data: {
        labels: ['Applied', 'Interview', 'Offer', 'Rejected', 'Withdrawn'],
        datasets: [
          {
            data: [
              this.stats.applied,
              this.stats.interview,
              this.stats.offer,
              this.stats.rejected,
              this.stats.withdrawn,
            ],
            backgroundColor: ['#1565C0', '#E65100', '#2E7D32', '#C62828', '#6D4C41'],
            borderWidth: 2,
            borderColor: isDark ? '#1e1e1e' : '#ffffff',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: textColor,
              padding: 16,
              font: { size: 13 },
            },
          },
        },
        cutout: '65%',
      },
    });
  }

  // Progress bar value (percentage of total)
  getPercent(value: number): number {
    if (this.stats.total === 0) return 0;
    return Math.round((value / this.stats.total) * 100);
  }
}
