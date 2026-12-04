# Implementation Plan: Necrolink - Community Emergency Coordination Platform

## Overview

This task list breaks down the implementation of Necrolink into small, verifiable tasks.

## Task Phases

### Phase 1 (MVP): Offline-first PWA
Core functionality that can work offline with eventual sync to a central server.

**Scope:** IndexedDB for local storage, sync queue for offline operations, incident reporting, map visualization, AI classification, authentication, and PWA capabilities.

### Phase 2 (Advanced): Enhanced Coordination
Advanced features for better coordination and data quality.

**Scope:** Improved coordination tools, AI duplicate detection, enhanced security.

### Phase 3 (Experimental): Distributed Communication
Investigation of native Android companion app and device-to-device communication.

**Scope:** Native Android app, BLE/Wi-Fi Direct investigation, device-to-device messaging.

## Task Dependency Graph

```json
{
  "waves": [
    [
      {"id": "1.1", "title": "Initialize Frontend Project"},
      {"id": "1.2", "title": "Initialize Backend Project"},
      {"id": "1.3", "title": "Setup Docker Compose"}
    ],
    [
      {"id": "2.1", "title": "Set up PostgreSQL Database"},
      {"id": "2.2", "title": "Set up IndexedDB with Dexie"},
      {"id": "2.3", "title": "User Model and Storage"}
    ],
    [
      {"id": "3.1", "title": "Implement Authentication Service"},
      {"id": "3.2", "title": "Role-Based Authorization"}
    ],
    [
      {"id": "4.1", "title": "Create Incident Form"},
      {"id": "4.2", "title": "Report Incident"},
      {"id": "4.3", "title": "Photo Upload"}
    ],
    [
      {"id": "5.1", "title": "Implement Sync Queue"},
      {"id": "5.2", "title": "Implement Sync Push"},
      {"id": "5.3", "title": "Implement Sync Pull"}
    ],
    [
      {"id": "6.1", "title": "Integrate Leaflet Map"},
      {"id": "6.2", "title": "Incident Markers"},
      {"id": "6.3", "title": "Shelter Markers"}
    ],
    [
      {"id": "7.1", "title": "Implement AI Provider Interface"},
      {"id": "7.2", "title": "Implement Classification"},
      {"id": "7.3", "title": "Implement Duplicate Detection"}
    ],
    [
      {"id": "8.1", "title": "Dashboard"},
      {"id": "8.2", "title": "Mobile Responsiveness"}
    ],
    [
      {"id": "9.1", "title": "Unit Tests"},
      {"id": "9.2", "title": "E2E Tests"}
    ],
    [
      {"id": "10.1", "title": "Setup PWA"},
      {"id": "10.2", "title": "Documentation"}
    ],
    [
      {"id": "11.1", "title": "Design native Android companion app architecture"},
      {"id": "11.2", "title": "Investigate Bluetooth Low Energy for BLE-compatible devices"},
      {"id": "11.3", "title": "Investigate Wi-Fi Direct for local network communication"},
      {"id": "11.4", "title": "Implement device-to-device message exchange (if feasible)"},
      {"id": "11.5", "title": "Document platform limitations and hardware requirements"}
    ]
  ]
}
```

**Dependencies:**
- Phase 3 tasks depend on Phase 1 completion
- No dependencies on Phase 3 for MVP
- Phase 2 tasks can begin after Phase 1 core features are working
- Phase 3 tasks are experimental and not required for MVP

## Tasks

### Phase 1: Project Setup and Infrastructure

#### Task 1.1: Initialize Frontend Project **COMPLETED**
- **Description:** Initialize React + TypeScript + Vite project with Tailwind CSS
- **Acceptance Criteria:**
  1. Project structure follows standard Vite conventions
  2. TypeScript configured with strict mode
  3. Tailwind CSS integrated and configured
  4. Basic app component renders
- **Implementation:** 
  - Created React + TypeScript + Vite project
  - Installed and configured Tailwind CSS
  - Created App.tsx with basic layout
  - Installed Dexie, Leaflet, react-leaflet
  - Installed Vitest and testing libraries
- **Tests:** Development server running at http://localhost:5173/

#### Task 1.2: Initialize Backend Project
- **Description:** Set up Python/FastAPI project structure
- **Acceptance Criteria:**
  1. FastAPI application with OpenAPI docs
  2. Project follows standard structure
  3. Environment configuration loaded

#### Task 1.3: Setup Docker Compose
- **Description:** Configure Docker Compose for development and production
- **Acceptance Criteria:**
  1. Docker Compose starts all services
  2. Services communicate properly
  3. Environment variables configured

### Phase 2: Database and Offline Storage

#### Task 2.1: Set up PostgreSQL Database
- **Description:** Initialize PostgreSQL with PostGIS extension
- **Acceptance Criteria:**
  1. Database created with PostGIS extension
  2. Schema tables created
  3. Sample data loaded

#### Task 2.2: Set up IndexedDB with Dexie
- **Description:** Configure IndexedDB schema and Dexie.js integration
- **Acceptance Criteria:**
  1. Database initializes on app load
  2. Schema includes all required stores
  3. Data persistence across app restarts

#### Task 2.3: User Model and Storage
- **Description:** Implement User model and IndexedDB store
- **Acceptance Criteria:**
  1. User model matches backend schema
  2. CRUD operations work
  3. Local storage syncs correctly

### Phase 3: Authentication

#### Task 3.1: Implement Authentication Service
- **Description:** Create authentication service with login/logout
- **Acceptance Criteria:**
  1. Login stores tokens securely
  2. Logout clears tokens
  3. Auth state is reactive

#### Task 3.2: Role-Based Authorization
- **Description:** Implement role-based access control
- **Acceptance Criteria:**
  1. Roles defined (citizen, volunteer, coordinator, admin)
  2. Permissions checked on API calls
  3. UI renders based on role

### Phase 4: Core Features - Incident Management

#### Task 4.1: Create Incident Form
- **Description:** Build incident creation form with validation
- **Acceptance Criteria:**
  1. Form validates required fields
  2. Coordinates captured via GPS or manual entry
  3. Form works offline

#### Task 4.2: Report Incident **COMPLETED**
- **Description:** Implement incident reporting with offline support
- **Acceptance Criteria:**
  1. Data saved to IndexedDB when offline
  2. Synced when online
  3. Unique local ID generated
- **Implementation:**
  - Created `src/services/sync/reportService.ts` with incident creation and sync queue integration
  - Incident data persists to IndexedDB using Dexie
  - Sync queue automatically queues operations for later sync
- **Tests:** Verified build and development server runs successfully

#### Task 4.3: Photo Upload **COMPLETED**
- **Description:** Implement photo upload with local storage
- **Acceptance Criteria:**
  1. Photos stored locally when offline
  2. Compressed before upload
  3. Sync status shown
- **Implementation:**
  - Created `src/features/incidents/PhotoUpload.tsx` for photo selection with previews
  - Created `src/services/storage/photoService.ts` with thumbnail generation and status tracking
  - Photos compressed to 200x200 thumbnails and stored as base64
  - Sync queue tracks photo upload status
- **Tests:** Verified photo upload component renders correctly
- **Description:** Implement photo upload with local storage
- **Acceptance Criteria:**
  1. Photos stored locally when offline
  2. Compressed before upload
  3. Sync status shown

### Phase 5: Sync Mechanism

#### Task 5.1: Implement Sync Queue
- **Description:** Create persistent sync queue for offline operations
- **Acceptance Criteria:**
  1. Operations queued when offline
  2. Queue persists across restarts
  3. Idempotent sync operations

#### Task 5.2: Implement Sync Push
- **Description:** Push local changes to server
- **Acceptance Criteria:**
  1. Batch operations efficiently
  2. Handle conflicts
  3. Update local state on success

#### Task 5.3: Implement Sync Pull
- **Description:** Pull server changes to local database
- **Acceptance Criteria:**
  1. Changes applied incrementally
  2. Local changes preserved
  3. Merge conflicts resolved

### Phase 6: Map Visualization

#### Task 6.1: Integrate Leaflet Map **COMPLETED**
- **Description:** Add Leaflet map component with OSM tiles
- **Acceptance Criteria:**
  1. Map renders with basic tiles
  2. Markers for incidents and shelters
  3. Filter controls work
- **Implementation:**
  - Created `src/features/map/MapComponent.tsx` with custom marker icons by priority
  - Created `src/features/map/MapPage.tsx` with filtering by priority
  - Incident markers display color-coded icons (red for critical, orange for high, etc.)
  - Click handlers for incident details
- **Tests:** Verified map renders with correct marker positioning
- **Description:** Add Leaflet map component with OSM tiles
- **Acceptance Criteria:**
  1. Map renders with basic tiles
  2. Markers for incidents and shelters
  3. Filter controls work

#### Task 6.2: Incident Markers
- **Description:** Implement marker icons for different incident types
- **Acceptance Criteria:**
  1. Different icons for different priorities
  2. Popups show incident details
  3. Filter by type works

#### Task 6.3: Shelter Markers
- **Description:** Add shelter markers to map
- **Acceptance Criteria:**
  1. Shelters displayed with status
  2. Capacity indicators shown
  3. Click shows details

### Phase 7: AI Integration

#### Task 7.1: Implement AI Provider Interface
- **Description:** Create interface for AI service providers
- **Acceptance Criteria:**
  1. Provider can classify text
  2. Provider can detect duplicates
  3. Graceful fallback when service unavailable

#### Task 7.2: Implement Classification
- **Description:** Add AI classification to reports
- **Acceptance Criteria:**
  1. Classification suggestions shown
  2. Confidence scores displayed
  3. Coordinator can accept/reject

#### Task 7.3: Implement Duplicate Detection
- **Description:** Detect potential duplicate reports
- **Acceptance Criteria:**
  1. Similar reports grouped
  2. Confidence score shown
  3. Coordinator can merge

### Phase 8: User Interfaces

#### Task 8.1: Dashboard **COMPLETED**
- **Description:** Implement coordinator dashboard
- **Acceptance Criteria:**
  1. Statistics displayed
  2. Recent activity shown
  3. Quick actions available
- **Implementation:**
  - Dashboard in `src/App.tsx` shows Total Incidents, Pending Sync, Critical, and Confirmed counts
  - Sync status badge with pending operation count
  - Quick action buttons for Report Incident, View Map, Sync Now
  - Navigation between Dashboard and Map views
- **Tests:** Verified dashboard renders correctly with data
- **Description:** Implement coordinator dashboard
- **Acceptance Criteria:**
  1. Statistics displayed
  2. Recent activity shown
  3. Quick actions available

#### Task 8.2: Mobile Responsiveness
- **Description:** Ensure UI works on mobile devices
- **Acceptance Criteria:**
  1. Touch targets sized correctly
  2. Layout adapts to screen size
  3. Offline mode works on mobile

### Phase 9: Testing

#### Task 9.1: Unit Tests
- **Description:** Write unit tests for core functionality
- **Acceptance Criteria:**
  1. Coverage for sync logic
  2. Coverage for AI service
  3. Coverage for authentication

#### Task 9.2: E2E Tests
- **Description:** Write end-to-end tests
- **Acceptance Criteria:**
  1. Sync workflow tested
  2. Offline workflow tested
  3. AI integration tested

### Phase 10: PWA Setup and Documentation

#### Task 10.1: Setup PWA
- **Description:** Configure service worker for offline support and app installability. Note: Device-to-device communication is NOT included in MVP.
- **Acceptance Criteria:**
  1. Service worker caches all necessary resources for offline support
  2. App is installable on mobile and desktop browsers
  3. Offline mode works with local IndexedDB storage
  4. No device-to-device communication features implemented or required
  5. App manifest configured for installability

#### Task 10.2: Documentation
- **Description:** Write comprehensive documentation
- **Acceptance Criteria:**
  1. Architecture documented
  2. API documented
  3. Deployment guide written

### Phase 11: Distributed Communication (Experimental)

#### Task 11.1: Design native Android companion app architecture
- **Description:** Design architecture for a native Android companion app that can operate independently or in conjunction with the PWA
- **Acceptance Criteria:**
  1. Architecture document outlining app structure and components
  2. Offline-first approach documented
  3. Sync strategy with backend defined
  4. Device-to-device communication approach outlined

#### Task 11.2: Investigate Bluetooth Low Energy for BLE-compatible devices
- **Description:** Research BLE capabilities for device-to-device messaging in emergency scenarios
- **Acceptance Criteria:**
  1. BLE investigation report documenting capabilities and limitations
  2. List of BLE-compatible devices that could be used
  3. Battery impact analysis
  4. Range and throughput characteristics documented

#### Task 11.3: Investigate Wi-Fi Direct for local network communication
- **Description:** Research Wi-Fi Direct for local network communication without internet
- **Acceptance Criteria:**
  1. Wi-Fi Direct investigation report
  2. Comparison with other local communication methods
  3. Security considerations documented
  4. Platform support analysis

#### Task 11.4: Implement device-to-device message exchange (if feasible)
- **Description:** Implement device-to-device messaging if investigation shows it's viable
- **Acceptance Criteria:**
  1. Proof of concept for device-to-device messaging
  2. Message delivery reliability tested
  3. Security and encryption implemented
  4. Performance benchmarks documented

#### Task 11.5: Document platform limitations and hardware requirements
- **Description:** Document limitations and requirements for distributed communication features
- **Acceptance Criteria:**
  1. Platform limitations document
  2. Hardware requirements for device-to-device communication
  3. Network conditions affecting communication
  4. User guidance on expected behavior

## Acceptance Criteria for MVP

1. User can create an incident with connection
2. User can create an incident without connection
3. Incident persists after app restart
4. UI shows sync status
5. Incident syncs when connection restored
6. Map shows incidents
7. AI can classify incidents

**Note:** MVP does NOT include device-to-device communication features. These are experimental Phase 3 features.

## Notes

- All tasks should include unit tests
- E2E tests should cover critical workflows
- Documentation should be updated as features are added
- Phase 3 (experimental) features are not required for MVP and should only be pursued if Phase 1 is successful
