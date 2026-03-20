import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FhirService } from '../../../core/services/fhir.service';
import { Patient } from '../../../shared/models/fhir-resource.interface';

@Component({
  selector: 'app-patient-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './patient-form.component.html',
  styleUrl: './patient-form.component.css'
})
export class PatientFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly fhirService = inject(FhirService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  patientForm!: FormGroup;
  isEditMode = false;
  patientId: string | null = null;
  loading = false;
  saving = false;
  error: string | null = null;

  ngOnInit(): void {
    this.patientId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.patientId;

    this.initForm();

    if (this.isEditMode && this.patientId) {
      this.loadPatient();
    }
  }

  initForm(): void {
    this.patientForm = this.fb.group({
      active: [true],
      familyName: ['', Validators.required],
      givenNames: ['', Validators.required],
      gender: ['', Validators.required],
      birthDate: ['', Validators.required],
      identifierSystem: [''],
      identifierValue: [''],
      phone: [''],
      email: [''],
      addressLine: [''],
      city: [''],
      state: [''],
      postalCode: [''],
      country: ['']
    });
  }

  loadPatient(): void {
    if (!this.patientId) return;

    this.loading = true;
    this.error = null;

    this.fhirService.getPatientById(this.patientId).subscribe({
      next: (patient: Patient) => {
        this.populateForm(patient);
        this.loading = false;
      },
      error: (err) => {
        this.error = err.userMessage || err.message || 'Failed to load patient';
        this.loading = false;
        console.error('Error loading patient:', err);
      }
    });
  }

  populateForm(patient: Patient): void {
    const name = patient.name && patient.name.length > 0 ? patient.name[0] : null;
    const identifier = patient.identifier && patient.identifier.length > 0 ? patient.identifier[0] : null;
    const address = patient.address && patient.address.length > 0 ? patient.address[0] : null;
    const phone = patient.telecom?.find(t => t.system === 'phone');
    const email = patient.telecom?.find(t => t.system === 'email');

    this.patientForm.patchValue({
      active: patient.active ?? true,
      familyName: name?.family || '',
      givenNames: name?.given?.join(' ') || '',
      gender: patient.gender || '',
      birthDate: patient.birthDate || '',
      identifierSystem: identifier?.system || '',
      identifierValue: identifier?.value || '',
      phone: phone?.value || '',
      email: email?.value || '',
      addressLine: address?.line?.join(', ') || '',
      city: address?.city || '',
      state: address?.state || '',
      postalCode: address?.postalCode || '',
      country: address?.country || ''
    });
  }

  onSubmit(): void {
    if (this.patientForm.invalid) {
      this.markFormGroupTouched(this.patientForm);
      return;
    }

    this.saving = true;
    this.error = null;

    const patient = this.buildPatientFromForm();

    const operation = this.isEditMode && this.patientId
      ? this.fhirService.updatePatient(this.patientId, patient)
      : this.fhirService.createPatient(patient);

    operation.subscribe({
      next: (savedPatient: Patient) => {
        this.saving = false;
        this.router.navigate(['/patients', savedPatient.id]);
      },
      error: (err) => {
        this.error = err.userMessage || err.message || 'Failed to save patient';
        this.saving = false;
        console.error('Error saving patient:', err);
      }
    });
  }

  buildPatientFromForm(): Patient {
    const formValue = this.patientForm.value;
    const givenNames = formValue.givenNames.split(' ').filter((name: string) => name.trim());

    const patient: Patient = {
      resourceType: 'Patient',
      active: formValue.active,
      name: [{
        family: formValue.familyName,
        given: givenNames
      }],
      gender: formValue.gender,
      birthDate: formValue.birthDate
    };

    // Add identifier if provided
    if (formValue.identifierSystem || formValue.identifierValue) {
      patient.identifier = [{
        system: formValue.identifierSystem || undefined,
        value: formValue.identifierValue || undefined
      }];
    }

    // Add telecom (phone and email)
    const telecom: any[] = [];
    if (formValue.phone) {
      telecom.push({
        system: 'phone',
        value: formValue.phone,
        use: 'home'
      });
    }
    if (formValue.email) {
      telecom.push({
        system: 'email',
        value: formValue.email,
        use: 'home'
      });
    }
    if (telecom.length > 0) {
      patient.telecom = telecom;
    }

    // Add address if provided
    if (formValue.addressLine || formValue.city || formValue.state || formValue.postalCode || formValue.country) {
      patient.address = [{
        line: formValue.addressLine ? formValue.addressLine.split(',').map((line: string) => line.trim()) : undefined,
        city: formValue.city || undefined,
        state: formValue.state || undefined,
        postalCode: formValue.postalCode || undefined,
        country: formValue.country || undefined
      }];
    }

    // Preserve ID if editing
    if (this.isEditMode && this.patientId) {
      patient.id = this.patientId;
    }

    return patient;
  }

  markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.patientForm.get(fieldName);
    if (field && field.invalid && field.touched) {
      if (field.errors?.['required']) {
        return `${this.getFieldLabel(fieldName)} is required`;
      }
    }
    return '';
  }

  getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      familyName: 'Family Name',
      givenNames: 'Given Names',
      gender: 'Gender',
      birthDate: 'Birth Date'
    };
    return labels[fieldName] || fieldName;
  }

  onCancel(): void {
    if (this.isEditMode && this.patientId) {
      this.router.navigate(['/patients', this.patientId]);
    } else {
      this.router.navigate(['/patients']);
    }
  }
}
