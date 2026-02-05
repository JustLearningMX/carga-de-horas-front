import { Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';
import { EmployeeLayout } from './layout/employee-layout';

export const EMPLOYEE_ROUTES: Routes = [
  {
    path: '',
    component: EmployeeLayout,
    canActivate: [authGuard],
    children: [
      {
        path: 'my-data',
        loadComponent: () =>
          import('./pages/my-data/my-data.page').then((m) => m.MyDataPage),
      },
      {
        path: 'create-report',
        loadComponent: () =>
          import('./pages/create-report/create-report.page').then((m) => m.CreateReportPage),
      },
      {
        path: 'my-reports',
        loadComponent: () =>
          import('./pages/my-reports/my-reports.page').then((m) => m.MyReportsPage),
      },
      {
        path: '',
        redirectTo: 'my-data',
        pathMatch: 'full',
      },
    ],
  },
];
