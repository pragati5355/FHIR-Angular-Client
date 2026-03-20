# FHIR Angular Client

A modern Angular application for interacting with FHIR (Fast Healthcare Interoperability Resources) APIs. This application provides a user-friendly interface for managing Patient resources and viewing Observations.

## Features

- **Patient Management**
  - List all patients with search functionality
  - View patient details
  - Create new patients
  - Update existing patients
  - View patient observations

- **FHIR Integration**
  - Full TypeScript interfaces for FHIR resources
  - Type-safe API service layer
  - Error handling and interceptors
  - Configurable API endpoints

- **Modern Angular Architecture**
  - Standalone components
  - Reactive forms
  - RxJS operators for data handling
  - Clean modular structure (core, shared, features)

## Project Structure

```
fhir-angular-client/
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── interceptors/     # HTTP interceptors (error handling)
│   │   │   └── services/         # Core services (FHIR service)
│   │   ├── shared/
│   │   │   ├── components/       # Reusable components
│   │   │   ├── models/           # TypeScript interfaces/models
│   │   │   └── pipes/            # Custom pipes
│   │   ├── features/
│   │   │   ├── patient/          # Patient feature module
│   │   │   │   ├── patient-list/
│   │   │   │   ├── patient-details/
│   │   │   │   └── patient-form/
│   │   │   └── observation/      # Observation feature module
│   │   ├── app.component.ts      # Root component
│   │   ├── app.routes.ts         # Routing configuration
│   │   └── app.config.ts         # Application configuration
│   ├── environments/             # Environment configurations
│   └── styles.css                # Global styles
├── angular.json
├── package.json
└── tsconfig.json
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm (v9 or higher)
- Angular CLI (v18 or higher)

### Installation

1. Navigate to the project directory:
```bash
cd fhir-angular-client
```

2. Install dependencies:
```bash
npm install
```

3. Configure the API endpoint in `src/environments/environment.ts`:
```typescript
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:8080/v1/ehr/fhir'
};
```

### Development Server

Run the development server:
```bash
npm start
```

Navigate to `http://localhost:4200/`. The app will automatically reload if you change any of the source files.

### Build

Build the project for production:
```bash
npm run build
```

The build artifacts will be stored in the `dist/` directory.

## API Integration

### Backend Endpoint

The application integrates with the Spring Boot FHIR backend API:

**Base Endpoint:** `/v1/ehr/fhir`

**Query Parameters:**
- `providerType`: Provider type (e.g., "CERNER")
- `resourceType`: FHIR resource type (e.g., "Patient", "Observation")
- `id`: Resource ID (for fetching specific resources)
- `patient`: Patient ID (for fetching patient-related resources)
- `count`: Number of records per page
- `pageUrl`: Pagination URL
- Additional FHIR search parameters

### Example API Calls

**Get all patients:**
```
GET /v1/ehr/fhir?providerType=CERNER&resourceType=Patient
```

**Get patient by ID:**
```
GET /v1/ehr/fhir?providerType=CERNER&resourceType=Patient&id=12345
```

**Get patient observations:**
```
GET /v1/ehr/fhir?providerType=CERNER&resourceType=Observation&patient=12345
```

**Search patients by name:**
```
GET /v1/ehr/fhir?providerType=CERNER&resourceType=Patient&name=John
```

## Features Implementation

### Patient List
- Displays all patients in a table view
- Search functionality by patient name
- Loading, error, and empty states
- Navigation to patient details

### Patient Details
- Complete patient information display
- Patient observations list
- Edit and navigation options

### Patient Form
- Create new patients
- Edit existing patients
- Reactive forms with validation
- Support for all FHIR Patient resource fields

## Code Quality

- **TypeScript**: Strict mode enabled
- **Type Safety**: Strong typing throughout, no `any` types
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **RxJS**: Proper use of operators (map, catchError, switchMap)
- **Best Practices**: Clean architecture, separation of concerns

## Future Enhancements

- Pagination support
- Advanced filtering and search
- Observation management (create/edit)
- Encounter resource support
- Authentication and authorization
- Real-time updates
- Export functionality
- Advanced error notifications

## Notes

- The backend currently supports GET operations only. Create and Update operations are prepared in the service layer but will require backend implementation.
- The application uses standalone components (Angular 18+ feature).
- All FHIR resource models follow the official FHIR R4 specification.

## License

This project is part of the Spring FHIR Boilerplate Development suite.
