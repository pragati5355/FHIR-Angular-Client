# Quick Start Guide

## Installation Steps

1. **Install Dependencies**
   ```bash
   cd fhir-angular-client
   npm install
   ```

2. **Configure API Endpoint**
   
   Edit `src/environments/environment.ts` and update the `apiBaseUrl` to match your backend:
   ```typescript
   export const environment = {
     production: false,
     apiBaseUrl: 'http://localhost:8080/v1/ehr/fhir'
   };
   ```

3. **Start Development Server**
   ```bash
   npm start
   ```

4. **Access the Application**
   
   Open your browser and navigate to: `http://localhost:4200`

## Available Routes

- `/patients` - Patient list page
- `/patients/new` - Create new patient
- `/patients/:id` - Patient details page
- `/patients/:id/edit` - Edit patient

## Backend Requirements

Ensure your Spring Boot backend is running and accessible at the configured API endpoint. The backend should support:

- GET `/v1/ehr/fhir?providerType=CERNER&resourceType=Patient` - List patients
- GET `/v1/ehr/fhir?providerType=CERNER&resourceType=Patient&id={id}` - Get patient by ID
- GET `/v1/ehr/fhir?providerType=CERNER&resourceType=Observation&patient={id}` - Get patient observations

## Troubleshooting

### CORS Issues
If you encounter CORS errors, ensure your backend has CORS configured to allow requests from `http://localhost:4200`.

### API Connection Errors
- Verify the backend is running
- Check the API base URL in `environment.ts`
- Verify the backend endpoint matches the expected format

### Build Errors
- Ensure Node.js version is 18 or higher
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
