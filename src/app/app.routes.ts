import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./auth/login/login').then(m => m.Login)
  },
  {
    path: 'signup',
    loadComponent: () =>
      import('./auth/signup/signup').then(m => m.Signup)
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./dashboard/dashboard').then(m => m.Dashboard)
  },
  {
    path: 'jobs',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./jobs/job-list/job-list').then(m => m.JobList)
  },
  {
    path: 'jobs/add',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./jobs/add-job/add-job').then(m => m.AddJob)
  },
  {
    path: 'jobs/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./jobs/job-detail/job-detail').then(m => m.JobDetail)
  },
  { path: '**', redirectTo: 'login' }
];
