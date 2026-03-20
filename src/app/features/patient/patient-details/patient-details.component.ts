import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FhirService } from '../../../core/services/fhir.service';
import { Patient, Observation, FhirBundle } from '../../../shared/models/fhir-resource.interface';

@Component({
  selector: 'app-patient-details',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './patient-details.component.html',
  styleUrl: './patient-details.component.css'
})
export class PatientDetailsComponent implements OnInit {
  private readonly fhirService = inject(FhirService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  patient: Patient | null = null;
  observations: Observation[] = [];
  loading = false;
  loadingObservations = false;
  error: string | null = null;
  patientId: string | null = null;

  ngOnInit(): void {
    this.patientId = this.route.snapshot.paramMap.get('id');
    if (this.patientId) {
      this.loadPatient();
      this.loadObservations();
    } else {
      this.error = 'Patient ID is required';
    }
  }

  loadPatient(): void {
    if (!this.patientId) return;

    this.loading = true;
    this.error = null;

    this.fhirService.getPatientById(this.patientId).subscribe({
      next: (patient: Patient) => {
        this.patient = patient;
        this.loading = false;
      },
      error: (err) => {
        this.error = err.userMessage || err.message || 'Failed to load patient';
        this.loading = false;
        console.error('Error loading patient:', err);
      }
    });
  }

  loadObservations(): void {
    if (!this.patientId) return;

    this.loadingObservations = true;

    this.fhirService.getPatientObservations(this.patientId).subscribe({
      next: (bundle: FhirBundle) => {
        this.observations = this.extractObservationsFromBundle(bundle);
        this.loadingObservations = false;
      },
      error: (err) => {
        console.error('Error loading observations:', err);
        this.loadingObservations = false;
        // Don't set error state for observations, just log it
      }
    });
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

  getAddress(address: any): string {
    if (!address) return 'N/A';
    const parts = [
      address.line?.join(', '),
      address.city,
      address.state,
      address.postalCode,
      address.country
    ].filter(part => part);
    return parts.length > 0 ? parts.join(', ') : 'N/A';
  }

  getTelecom(telecom: any[]): string {
    if (!telecom || telecom.length === 0) return 'N/A';
    return telecom.map(t => `${t.system}: ${t.value}`).join(', ');
  }

  getObservationValue(observation: Observation): string {
    if (observation.valueQuantity) {
      return `${observation.valueQuantity.value} ${observation.valueQuantity.unit || ''}`.trim();
    }
    if (observation.valueString) {
      return observation.valueString;
    }
    if (observation.valueCodeableConcept) {
      return observation.valueCodeableConcept.text || observation.valueCodeableConcept.coding?.[0]?.display || 'N/A';
    }
    if (observation.valueBoolean !== undefined) {
      return observation.valueBoolean.toString();
    }
    if (observation.valueInteger !== undefined) {
      return observation.valueInteger.toString();
    }
    return 'N/A';
  }

  getObservationCode(observation: Observation): string {
    return observation.code?.text || 
           observation.code?.coding?.[0]?.display || 
           observation.code?.coding?.[0]?.code || 
           'Unknown';
  }

  formatDate(dateString: string | undefined): string {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString();
    } catch {
      return dateString;
    }
  }

  onEdit(): void {
    if (this.patientId) {
      this.router.navigate(['/patients', this.patientId, 'edit']);
    }
  }

  onBack(): void {
    this.router.navigate(['/patients']);
  }

  private extractObservationsFromBundle(bundle: FhirBundle): Observation[] {
    if (!bundle.entry) {
      return [];
    }

    return bundle.entry
      .map(entry => entry.resource)
      .filter((resource): resource is Observation => 
        resource !== undefined && resource.resourceType === 'Observation'
      );
  }
}
