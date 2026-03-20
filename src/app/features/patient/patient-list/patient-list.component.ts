import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { FhirService } from '../../../core/services/fhir.service';
import { Patient, FhirBundle } from '../../../shared/models/fhir-resource.interface';

@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './patient-list.component.html',
  styleUrl: './patient-list.component.css'
})
export class PatientListComponent implements OnInit {
  private readonly fhirService = inject(FhirService);

  patients: Patient[] = [];
  loading = false;
  error: string | null = null;
  searchTerm = '';
  totalCount = 0;

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(): void {
    this.loading = true;
    this.error = null;

    const params: any = {};
    if (this.searchTerm.trim()) {
      params.name = this.searchTerm.trim();
    }

    this.fhirService.getPatients(params).subscribe({
      next: (bundle: FhirBundle) => {
        this.patients = this.extractPatientsFromBundle(bundle);
        this.totalCount = bundle.total || this.patients.length;
        this.loading = false;
      },
      error: (err) => {
        this.error = err.userMessage || err.message || 'Failed to load patients';
        this.loading = false;
        console.error('Error loading patients:', err);
      }
    });
  }

  onSearch(): void {
    this.loadPatients();
  }

  onClearSearch(): void {
    this.searchTerm = '';
    this.loadPatients();
  }

  getPatientName(patient: Patient): string {
    if (patient.name && patient.name.length > 0) {
      const name = patient.name[0];
      const given = name.given?.join(' ') || '';
      const family = name.family || '';
      return `${given} ${family}`.trim() || name.text || 'Unknown';
    }
    return 'Unknown';
  }

  getPatientId(patient: Patient): string {
    return patient.id || 'N/A';
  }

  getPatientGender(patient: Patient): string {
    return patient.gender ? patient.gender.charAt(0).toUpperCase() + patient.gender.slice(1) : 'Unknown';
  }

  getPatientBirthDate(patient: Patient): string {
    return patient.birthDate || 'N/A';
  }

  private extractPatientsFromBundle(bundle: FhirBundle): Patient[] {
    if (!bundle.entry) {
      return [];
    }

    return bundle.entry
      .map(entry => entry.resource)
      .filter((resource): resource is Patient => 
        resource !== undefined && resource.resourceType === 'Patient'
      );
  }
}
