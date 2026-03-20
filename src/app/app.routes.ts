import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/patients',
    pathMatch: 'full'
  },
  {
    path: 'patients',
    loadComponent: () => import('./features/patient/patient-list/patient-list.component').then(m => m.PatientListComponent)
  },
  {
    path: 'patients/new',
    loadComponent: () => import('./features/patient/patient-form/patient-form.component').then(m => m.PatientFormComponent)
  },
  {
    path: 'patients/:id',
    loadComponent: () => import('./features/patient/patient-details/patient-details.component').then(m => m.PatientDetailsComponent)
  },
  {
    path: 'patients/:id/edit',
    loadComponent: () => import('./features/patient/patient-form/patient-form.component').then(m => m.PatientFormComponent)
  },
  {
    path: '**',
    redirectTo: '/patients'
  }
];
