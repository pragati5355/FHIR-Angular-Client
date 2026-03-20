import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { 
  FhirBundle, 
  Patient, 
  Observation, 
  FhirSearchParams,
  ApiResponse 
} from '../../shared/models/fhir-resource.interface';

@Injectable({
  providedIn: 'root'
})
export class FhirService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiBaseUrl;

  /**
   * Get list of patients
   */
  getPatients(params?: Partial<FhirSearchParams>): Observable<FhirBundle> {
    const searchParams = this.buildSearchParams({
      providerType: 'CERNER',
      resourceType: 'Patient',
      ...params
    });
    
    return this.http.get<ApiResponse<FhirBundle>>(this.apiUrl, { params: searchParams })
      .pipe(
        map(response => response.data || { resourceType: 'Bundle', type: 'searchset', entry: [] } as FhirBundle),
        catchError(this.handleError)
      );
  }

  /**
   * Get patient by ID
   */
  getPatientById(id: string, providerType: string = 'CERNER'): Observable<Patient> {
    const searchParams = this.buildSearchParams({
      providerType,
      resourceType: 'Patient',
      id
    });

    return this.http.get<ApiResponse<Patient>>(this.apiUrl, { params: searchParams })
      .pipe(
        map(response => {
          if (!response.data) {
            throw new Error('Patient not found');
          }
          return response.data as Patient;
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Create a new patient
   */
  createPatient(patient: Patient, providerType: string = 'CERNER'): Observable<Patient> {
    const searchParams = this.buildSearchParams({
      providerType,
      resourceType: 'Patient'
    });

    // Note: Backend currently only supports GET, but this is prepared for future POST support
    // For now, this would need to be implemented on the backend
    return this.http.post<ApiResponse<Patient>>(this.apiUrl, patient, { params: searchParams })
      .pipe(
        map(response => {
          if (!response.data) {
            throw new Error('Failed to create patient');
          }
          return response.data as Patient;
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Update an existing patient
   */
  updatePatient(id: string, patient: Patient, providerType: string = 'CERNER'): Observable<Patient> {
    const searchParams = this.buildSearchParams({
      providerType,
      resourceType: 'Patient',
      id
    });

    // Note: Backend currently only supports GET, but this is prepared for future PUT support
    return this.http.put<ApiResponse<Patient>>(`${this.apiUrl}/${id}`, patient, { params: searchParams })
      .pipe(
        map(response => {
          if (!response.data) {
            throw new Error('Failed to update patient');
          }
          return response.data as Patient;
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Get observations for a patient
   */
  getPatientObservations(patientId: string, params?: Partial<FhirSearchParams>): Observable<FhirBundle> {
    const searchParams = this.buildSearchParams({
      providerType: 'CERNER',
      resourceType: 'Observation',
      patient: patientId,
      ...params
    });

    return this.http.get<ApiResponse<FhirBundle>>(this.apiUrl, { params: searchParams })
      .pipe(
        map(response => response.data || { resourceType: 'Bundle', type: 'searchset', entry: [] } as FhirBundle),
        catchError(this.handleError)
      );
  }

  /**
   * Generic method to fetch any FHIR resource
   */
  fetchResource<T extends { resourceType: string }>(
    resourceType: string,
    params?: Partial<FhirSearchParams>
  ): Observable<FhirBundle | T> {
    const searchParams = this.buildSearchParams({
      providerType: 'CERNER',
      resourceType,
      ...params
    });

    return this.http.get<ApiResponse<FhirBundle | T>>(this.apiUrl, { params: searchParams })
      .pipe(
        map(response => {
          if (!response.data) {
            throw new Error(`Failed to fetch ${resourceType}`);
          }
          return response.data as FhirBundle | T;
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Build HTTP params from search parameters
   */
  private buildSearchParams(params: Partial<FhirSearchParams>): HttpParams {
    let httpParams = new HttpParams();

    Object.keys(params).forEach(key => {
      const value = params[key as keyof FhirSearchParams];
      if (value !== undefined && value !== null && value !== '') {
        httpParams = httpParams.set(key, value.toString());
      }
    });

    return httpParams;
  }

  /**
   * Handle HTTP errors
   */
  private handleError = (error: any): Observable<never> => {
    let errorMessage = 'An unknown error occurred';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message || error.error?.message || errorMessage}`;
    }
    
    console.error('FHIR Service Error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  };
}
