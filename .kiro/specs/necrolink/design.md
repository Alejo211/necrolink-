# Design Document: Necrolink - Community Emergency Coordination Platform

## Overview

This document describes the technical architecture for Necrolink, a community emergency coordination platform with offline-first capabilities. The platform enables communities to register, consult, and coordinate incidents during emergencies with full functionality available without internet connectivity.

## Architecture

Note: A browser PWA cannot directly communicate with other devices without internet. Device-to-device communication requires a native companion app (Android/iOS) and is deferred to Phase 3 experimentation.

### System Architecture

```
+---------------------------------------------------------------------+
¦                         Frontend (React/PWA)                        ¦
¦  +--------------+  +--------------+  +--------------+               ¦
¦  ¦   Offline    ¦  ¦   Online     ¦  ¦    AI      ¦               ¦
¦  ¦   Component  ¦  ¦   Sync       ¦  ¦   Service  ¦               ¦
¦  ¦   Layer      ¦  ¦   Layer      ¦  ¦   Layer    ¦               ¦
¦  +--------------+  +--------------+  +--------------+               ¦
¦                            ¦                                          ¦
¦                    +-------?-------+                                 ¦
¦                    ¦  IndexedDB    ¦                                 ¦
¦                    ¦   (Local)     ¦                                 ¦
¦                    +---------------+                                 ¦
+---------------------------------------------------------------------+
                             ¦ HTTPS/WebSocket
                             ?
+---------------------------------------------------------------------+
¦                       Backend (FastAPI)                             ¦
¦  +--------------+  +--------------+  +--------------+               ¦
¦  ¦   REST API   ¦  ¦   Auth       ¦  ¦   Sync API   ¦               ¦
¦  ¦   Endpoints  ¦  ¦   Service    ¦  ¦   Service    ¦               ¦
¦  +--------------+  +--------------+  +--------------+               ¦
¦                            ¦                                          ¦
¦                    +-------?-------+                                 ¦
¦                    ¦ PostgreSQL   ¦                                 ¦
¦                    ¦   (Primary)  ¦                                 ¦
¦                    +---------------+                                 ¦
+---------------------------------------------------------------------+
                             ¦
                             ?
+---------------------------------------------------------------------+
¦                      Infrastructure                                  ¦
¦  +--------------+  +--------------+  +--------------+               ¦
¦  ¦   Docker     ¦  ¦   Reverse    ¦  ¦   Backup     ¦               ¦
¦  ¦   Compose    ¦  ¦   Proxy      ¦  ¦   Services   ¦               ¦
¦  +--------------+  +--------------+  +--------------+               ¦
+---------------------------------------------------------------------+
```

### Frontend Architecture

```
src/
+-- components/
¦   +-- ui/                    # Reusable UI components
¦   +-- layout/                # Layout components (Header, Footer, Sidebar)
¦   +-- map/                   # Map visualization components
¦   +-- sync/                  # Sync status and queue components
¦   +-- ai/                    # AI review interface components
+-- pages/
¦   +-- dashboard/             # Dashboard pages
¦   +-- incidents/             # Incident management
¦   +-- map/                   # Map view
¦   +-- reports/               # Report creation and viewing
¦   +-- shelters/              # Shelter management
¦   +-- ai/                    # AI review interface
¦   +-- settings/              # User and system settings
+-- features/
¦   +-- auth/                  # Authentication logic
¦   +-- sync/                  # Synchronization logic
¦   +-- offline/               # Offline-first logic
¦   +-- ai/                    # AI integration
+-- services/
¦   +-- api/                   # API clients
¦   +-- auth/                  # Authentication services
¦   +-- storage/               # IndexedDB wrappers
¦   +-- ai/                    # AI service wrappers
+-- hooks/
¦   +-- useAuth.ts             # Authentication state
¦   +-- useSync.ts             # Sync state management
¦   +-- useOffline.ts          # Offline detection
+-- offline/
¦   +-- syncQueue.ts           # Sync queue management
¦   +-- conflictResolver.ts    # Conflict resolution logic
¦   +-- db/                    # IndexedDB schema
+-- map/
¦   +-- layers/                # Map layer configurations
¦   +-- markers/               # Marker configuration
¦   +-- filters/               # Map filtering logic
+-- types/
¦   +-- index.ts               # TypeScript type definitions
¦   +-- api/                   # API-specific types
+-- main.tsx                   # Application entry point
```

### Backend Architecture

```
backend/
+-- app/
¦   +-- api/
¦   ¦   +-- v1/                # API version 1
¦   ¦   ¦   +-- endpoints/     # Endpoint implementations
¦   ¦   ¦   ¦   +-- incidents.py
¦   ¦   ¦   ¦   +-- reports.py
¦   ¦   ¦   ¦   +-- users.py
¦   ¦   ¦   ¦   +-- shelters.py
¦   ¦   ¦   ¦   +-- sync.py
¦   ¦   ¦   ¦   +-- ai.py
¦   ¦   ¦   +-- __init__.py
¦   ¦   +-- __init__.py
¦   +-- core/
¦   ¦   +-- config.py          # Configuration management
¦   ¦   +-- security.py        # Security utilities
¦   ¦   +-- exceptions.py      # Custom exceptions
¦   +-- models/
¦   ¦   +-- base.py            # Base models
¦   ¦   +-- incident.py
¦   ¦   +-- report.py
¦   ¦   +-- user.py
¦   ¦   +-- shelter.py
¦   ¦   +-- sync.py
¦   ¦   +-- audit.py
¦   +-- schemas/
¦   ¦   +-- incident.py
¦   ¦   +-- report.py
¦   ¦   +-- user.py
¦   ¦   +-- shelter.py
¦   +-- services/
¦   ¦   +-- auth.py
¦   ¦   +-- sync.py
¦   ¦   +-- notifications.py
¦   +-- ai/
¦   ¦   +-- provider.py        # AI provider interface
¦   ¦   +-- classification.py
¦   ¦   +-- deduplication.py
¦   ¦   +-- summarization.py
¦   +-- tests/
¦       +-- test_api.py
¦       +-- test_sync.py
¦       +-- test_ai.py
+-- alembic/
¦   +-- versions/
¦   +-- env.py
+-- requirements.txt
+-- main.py
```

## Components and Interfaces

### Frontend Components

#### Core Layout Components

```
App (main entry)
+-- Layout
¦   +-- Header
¦   ¦   +-- Logo
¦   ¦   +-- UserMenu
¦   ¦   +-- OfflineIndicator
¦   +-- Sidebar
¦   ¦   +-- NavItem (Dashboard, Map, Reports, etc.)
¦   ¦   +-- Role-specific navigation
¦   +-- MainContent
¦   ¦   +-- Route views
¦   +-- Footer
¦       +-- SyncStatus
+-- Dashboard
+-- MapView
+-- ReportForm
+-- IncidentList
+-- ShelterManagement
+-- AIReviewPanel
+-- Settings
```

#### UI Component Library

```
components/ui/
+-- Button
+-- Card
+-- Input
+-- Select
+-- Checkbox
+-- Radio
+-- Switch
+-- Badge
+-- Tag
+-- Modal
+-- Dialog
+-- Alert
+-- Toast
+-- Table
+-- Tabs
+-- Accordion
+-- Avatar
+-- Icons
+-- ThemeToggle
```

#### Map Components

```
components/map/
+-- MapContainer
¦   +-- MapControls
¦   +-- LayerManager
¦   ¦   +-- IncidentLayer
¦   ¦   +-- ShelterLayer
¦   ¦   +-- WaterPointLayer
¦   ¦   +-- HelpPointLayer
¦   +-- MarkerCluster
¦   +-- InfoPanel
+-- FilterPanel
```

#### Sync Components

```
components/sync/
+-- SyncIndicator
+-- SyncStatusBadge
+-- PendingItemsCounter
+-- SyncQueueViewer
+-- ConflictResolver
```

#### AI Components

```
components/ai/
+-- ClassificationSuggestion
+-- DuplicateDetector
+-- SummaryGenerator
+-- PriorityEstimator
+-- NeedExtractor
```

### Backend API Interfaces

#### REST API Endpoints

```
/api/v1/
+-- auth/
¦   +-- POST   /register
¦   +-- POST   /login
¦   +-- POST   /logout
¦   +-- POST   /refresh
+-- incidents/
¦   +-- GET    /
¦   +-- GET    /{id}
¦   +-- POST   /
¦   +-- PUT    /{id}
¦   +-- DELETE /{id}
+-- reports/
¦   +-- GET    /
¦   +-- GET    /{id}
¦   +-- POST   /
¦   +-- PUT    /{id}
+-- actions/
¦   +-- GET    /
¦   +-- GET    /{id}
¦   +-- POST   /
+-- shelters/
¦   +-- GET    /
¦   +-- GET    /{id}
¦   +-- POST   /
¦   +-- PUT    /{id}
¦   +-- DELETE /{id}
+-- sync/
¦   +-- GET    /status
¦   +-- POST   /push
¦   +-- GET    /pull
¦   +-- GET    /diffs
+-- ai/
¦   +-- POST   /classify
¦   +-- POST   /detect-duplicates
¦   +-- POST   /summarize
+-- users/
    +-- GET    /{id}
    +-- PUT    /{id}
    +-- GET    /{id}/activity
```

#### Websocket Events

```
Events:
+-- connected
+-- disconnected
+-- incident:created
+-- incident:updated
+-- incident:deleted
+-- report:created
+-- report:updated
+-- shelter:updated
+-- sync:status
```

## Data Models

### User Model

```typescript
interface User {
  id: string;              // UUID
  email: string;           // Unique
  role: Role;
  is_active: boolean;
  created_at: string;      // ISO 8601
  updated_at: string;
  last_login: string;
  profile: UserProfile;
}

enum Role {
  CITIZEN = 'citizen',
  VOLUNTEER = 'volunteer',
  COORDINATOR = 'coordinator',
  ADMINISTRATOR = 'administrator'
}

interface UserProfile {
  full_name: string;
  phone?: string;
  address?: string;
  avatar_url?: string;
}
```

### Incident Model

```typescript
interface Incident {
  id: string;              // UUID
  title: string;
  description: string;
  incident_type: string;
  priority: Priority;
  status: IncidentStatus;
  location?: {
    type: 'Point';
    coordinates: [number, number]; // [lon, lat]
  };
  coordinates?: Coordinates;
  address?: string;
  confirmed_by?: string;
  confirmed_at?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  ai_priority?: number;
  ai_category?: string;
  tags: string[];
  attachments: Attachment[];
  reports: ReportSummary[];
}

type Priority = 'low' | 'medium' | 'high' | 'critical';
type IncidentStatus = 'pending' | 'confirmed' | 'rejected' | 'resolved';
```

### Report Model

```typescript
interface Report {
  id: string;              // UUID
  incident_id: string;
  user_id: string;
  description: string;
  photos: Photo[];
  location?: Coordinates;
  address?: string;
  status: ReportStatus;
  created_at: string;
  ai_category?: string;
  ai_priority?: number;
  is_duplicate: boolean;
  original_report_id?: string;
}

interface Photo {
  id: string;
  url: string;
  thumbnail_url: string;
  upload_status: 'pending' | 'syncing' | 'synced' | 'failed';
  upload_error?: string;
}

type ReportStatus = 'pending' | 'confirmed' | 'rejected';
```

### Action Model

```typescript
interface Action {
  id: string;
  report_id: string;
  user_id: string;
  action_type: string;
  description: string;
  location?: Coordinates;
  address?: string;
  created_at: string;
  status: ActionStatus;
}

type ActionStatus = 'pending' | 'completed' | 'cancelled';
```

### Shelter Model

```typescript
interface Shelter {
  id: string;
  name: string;
  description: string;
  capacity: number;
  current_occupancy: number;
  location: Coordinates;
  address: string;
  resources: ResourceItem[];
  status: ShelterStatus;
  created_by: string;
  created_at: string;
  updated_at: string;
}

interface ResourceItem {
  name: string;
  quantity: number;
  unit: string;
  status: 'available' | 'limited' | 'depleted';
}

type ShelterStatus = 'active' | 'full' | 'closed';
```

### Sync Queue Model

```typescript
interface SyncEntry {
  id: string;              // Local UUID
  entity_type: EntityType;
  entity_id: string;
  operation: SyncOperation;
  payload: Record<string, any>;
  status: SyncStatus;
  local_timestamp: string;
  retry_count: number;
  last_sync_attempt?: string;
  synced_at?: string;
  server_id?: string;
}

type EntityType = 
  | 'incident'
  | 'report'
  | 'action'
  | 'shelter'
  | 'user'
  | 'audit';

type SyncOperation = 'create' | 'update' | 'delete';
type SyncStatus = 'pending' | 'syncing' | 'synced' | 'failed';
```

### AI Processing Model

```typescript
interface AIProcessingJob {
  id: string;
  entity_type: EntityType;
  entity_id: string;
  task_type: AITaskType;
  status: JobStatus;
  result?: AIResult;
  error?: string;
  created_at: string;
  completed_at?: string;
  provider: string;
}

type AITaskType = 
  | 'classification'
  | 'deduplication'
  | 'summarization';

type JobStatus = 'pending' | 'processing' | 'completed' | 'failed';

interface AIResult {
  category?: string;
  priority?: number;
  confidence?: number;
  entities?: AIEntity[];
  summary?: string;
  suggestions?: AISuggestion[];
}

interface AIEntity {
  type: 'location' | 'person' | 'organization' | 'need' | 'resource';
  value: string;
  confidence: number;
}

interface AISuggestion {
  type: 'merge' | 'duplicate' | 'priority_change';
  details: Record<string, any>;
}
```

## Correctness Properties

### Property 1: Unique Local Identifiers

**Validates:** Requirements 1, 9

**Description:** Every entity created while offline must have a unique local identifier that does not conflict with other entities.

**Formal Statement:** For all entities E1 and E2 created with local IDs ID1 and ID2 in offline mode, E1.id ? E2.id.

**Test Strategy:** Generate 10,000 local IDs and verify all are unique using UUIDv4.

### Property 2: Sync Queue Persistence

**Validates:** Requirements 8, 9

**Description:** The sync queue must persist across app restarts and not lose any entries.

**Formal Statement:** For any sync queue Q that contains N entries before an app restart, after restart Q contains exactly N entries with identical data.

**Test Strategy:** Add entries to queue, restart app, verify all entries remain.

### Property 3: Idempotent Sync Operations

**Validates:** Requirements 8

**Description:** Replaying the same sync operation multiple times must have the same effect as executing it once.

**Formal Statement:** For any sync entry S with operation Op and payload P, applying Op(P) once produces the same state as applying Op(P) N times for any N > 1.

**Test Strategy:** Sync an entry, repeat sync multiple times, verify only one record exists.

### Property 4: Timestamp-Based Conflict Resolution

**Validates:** Requirements 8

**Description:** When conflicts occur, the entry with the later timestamp must win.

**Formal Statement:** For two conflicting entries E_local and E_server with timestamps T_local and T_server, if T_local > T_server then E_local wins, otherwise E_server wins.

**Test Strategy:** Create conflicting updates with known timestamps, sync, verify winner matches timestamp.

### Property 5: Offline Functionality

**Validates:** Requirements 8

**Description:** All essential operations must work without internet connection.

**Formal Statement:** For all users U and all operations O in {create incident, read incidents, update own data}, O succeeds without network connectivity.

**Test Strategy:** Simulate offline mode, verify all operations complete successfully.

### Property 6: UI Sync Status Indication

**Validates:** Requirements 8, 15

**Description:** The UI must clearly indicate current sync status.

**Formal Statement:** For all states S in {online, offline, syncing, pending}, the UI displays a status indicator corresponding to S.

**Test Strategy:** Change network state, verify status indicator matches.

### Property 7: AI Confidence Accuracy

**Validates:** Requirements 4, 14

**Description:** AI confidence scores must accurately reflect classification certainty.

**Formal Statement:** For any classification with confidence score C, the fraction of correct classifications among all classifications with confidence C should be approximately C.

**Test Strategy:** Collect sample classifications, verify confidence calibration.

### Property 8: No AI Fact Invention

**Validates:** Requirements 4, 14

**Description:** The AI must not invent or fabricate information.

**Formal Statement:** For any AI output O, every fact in O must be present in the input data or be clearly labeled as inferred/predicted.

**Test Strategy:** Provide input data with known facts, verify output doesn't add unverified information.

## Error Handling

### Network Error Categories

```typescript
interface NetworkError {
  type: 
    | 'timeout'           // Request took too long
    | 'unreachable'       // Server not reachable
    | 'forbidden'         // 403 Forbidden
    | 'not_found'         // 404 Not Found
    | 'server_error'      // 5xx errors
    | 'network_offline';  // No network connection
  
  message: string;
  retryable: boolean;
  statusCode?: number;
}
```

### Error Recovery Strategies

| Error Type | Retry Attempts | Backoff | Action |
|------------|---------------|---------|--------|
| timeout | 3 | 1s, 2s, 4s | Queue for later sync |
| unreachable | 5 | 5s, 10s, 20s, 40s, 80s | Queue for later sync |
| forbidden | 0 | - | Notify user |
| not_found | 0 | - | Remove from queue |
| server_error | 3 | 1s, 3s, 9s | Queue for later sync |
| network_offline | - | - | Queue for later sync |

### Local Storage Error Handling

```typescript
interface StorageError {
  type: 
    | 'quota_exceeded'    // IndexedDB quota exceeded
    | 'corruption'        // Database corruption detected
    | 'encryption'        // Encryption failure
    | 'permission'        // Permission denied
    | 'unsupported';      // Feature not supported

  action: 'read' | 'write' | 'delete';
  recovery_steps: string[];
}
```

### AI Service Error Handling

```typescript
interface AIError {
  type: 
    | 'unavailable'       // Service not available
    | 'timeout'           // Request timeout
    | 'invalid_response'  // Malformed response
    | 'quota_exceeded';   // API quota exceeded

  fallback: 
    | 'local_only'        // Use local fallback
    | 'skip'              // Skip processing
    | 'manual_review';    // Flag for manual review

  message: string;
}
```

## Testing Strategy

### Frontend Testing

#### Unit Tests (Vitest)
```
tests/unit/
+-- components/            # Component rendering tests
¦   +-- Button.test.tsx
¦   +-- Card.test.tsx
¦   +-- MapContainer.test.tsx
+-- features/              # Feature logic tests
¦   +-- sync.test.ts
¦   +-- auth.test.ts
¦   +-- offline.test.ts
+-- services/              # Service function tests
    +-- api.test.ts
    +-- storage.test.ts
```

#### Integration Tests
```
tests/integration/
+-- pages/                 # Page-level workflows
¦   +-- report-flow.test.ts
¦   +-- sync-flow.test.ts
+-- components/            # Component interactions
    +-- map-layer.test.tsx
```

#### E2E Tests (Playwright)
```
tests/e2e/
+-- smoke.spec.ts          # Basic functionality smoke test
+-- sync.spec.ts           # Sync functionality test
+-- offline.spec.ts        # Offline functionality test
+-- ai.spec.ts             # AI classification test
```

### Backend Testing

#### Unit Tests (pytest)
```
tests/unit/
+-- api/                   # API endpoint tests
¦   +-- test_incidents.py
¦   +-- test_reports.py
¦   +-- test_auth.py
+-- services/              # Service logic tests
¦   +-- test_sync.py
¦   +-- test_ai.py
+-- models/                # Model validation tests
    +-- test_schemas.py
```

#### Integration Tests
```
tests/integration/
+-- test_api.py            # Full API integration
+-- test_sync.py           # Sync integration
```

#### Fixtures
```
tests/fixtures/
+-- users.json
+-- incidents.json
+-- reports.json
+-- shelters.json
```

## Architecture Decision Log

### Decisions Made

1. **IndexedDB over LocalStorage**
   - **Decision:** Use IndexedDB for local storage
   - **Reason:** Better performance for large datasets, async API, supports complex queries
   - **Impact:** Requires Dexie.js library, slightly more complex setup

2. **UUID v4 for Local IDs**
   - **Decision:** Use UUID v4 for local identifiers
   - **Reason:** Works offline without coordination, globally unique
   - **Impact:** Slightly larger storage footprint (36 chars vs shorter numeric IDs)

3. **Timestamp-Based Conflict Resolution**
   - **Decision:** Use last-write-wins based on timestamp
   - **Reason:** Simple and deterministic, works for MVP
   - **Impact:** May overwrite concurrent changes (acceptable for MVP, can improve later)

4. **Server as Source of Truth**
   - **Decision:** Server assigns final entity IDs
   - **Reason:** Consistent state management, prevents ID conflicts
   - **Impact:** Clients must accept server assignments after sync

5. **Service Worker for Offline Support**
   - **Decision:** Implement PWA with service worker
   - **Reason:** Standard approach, enables installability, good browser support
   - **Impact:** Requires HTTPS for production, caching strategy needs tuning

6. **PostGIS for Geospatial Queries**
   - **Decision:** Use PostGIS extension for PostgreSQL
   - **Reason:** Rich geospatial functions, PostgreSQL ecosystem integration
   - **Impact:** Requires PostGIS extension, more powerful than simple coordinate storage

7. **Async AI Processing**
   - **Decision:** Queue AI processing and return results later
   - **Reason:** Avoid blocking UI operations, handles AI unavailability
   - **Impact:** Results may be delayed, needs queue management UI

### Future Improvements

1. **Conflict Resolution:** Implement operational transform or CRDTs for better conflict resolution
2. **Encryption:** Add end-to-end encryption for sensitive data
3. **Patching:** Implement diff-based sync to reduce bandwidth usage
4. **Caching:** Add Redis caching layer for frequently accessed data
5. **Monitoring:** Add application monitoring and alerting


### Distributed Communication Strategy

The platform follows a phased approach to distributed communication capabilities:

**Phase 1: Core MVP - Offline-First PWA**
- Standalone Progressive Web App (PWA) with IndexedDB for local storage
- No device-to-device communication
- All data synchronized through HTTPS/WebSocket connections to backend server
- Full offline functionality with local-only operations

**Phase 2: Advanced Features**
- Improved synchronization reliability and performance
- Enhanced security for sync operations
- Background sync optimizations
- Better offline conflict resolution

**Phase 3: Experimental Distributed Communication**
- Requires native Android/iOS companion app (not browser-based)
- Investigate BLE (Bluetooth Low Energy) for local device discovery
- Investigate Wi-Fi Direct for peer-to-peer data transfer
- Platform limitations must be clearly documented:
  - iOS has severe restrictions on BLE background usage
  - Wi-Fi Direct requires explicit user permission on most platforms
  - Browser PWA cannot access these APIs natively
  - Native app installation required for device-to-device features

Note: Device-to-device communication features are experimental and subject to platform capabilities and permission requirements.



## API Specification (OpenAPI)

```yaml
# POST /api/v1/auth/register
requestBody:
  content:
    application/json:
      schema:
        type: object
        required: [email, password, full_name]
        properties:
          email: { type: string, format: email }
          password: { type: string, minLength: 8 }
          full_name: { type: string }

# POST /api/v1/auth/login
requestBody:
  content:
    application/json:
      schema:
        type: object
        required: [email, password]
        properties:
          email: { type: string, format: email }
          password: { type: string }
```

### Incident Endpoints

```yaml
# GET /api/v1/incidents
responses:
  200:
    content:
      application/json:
        schema:
          type: object
          properties:
            data:
              type: array
              items: { $ref: '#/components/schemas/Incident' }
            pagination:
              $ref: '#/components/schemas/Pagination'

# POST /api/v1/incidents
requestBody:
  content:
    application/json:
      schema:
        type: object
        required: [title, description, incident_type]
        properties:
          title: { type: string }
          description: { type: string }
          incident_type: { type: string }
          priority: { type: string, enum: [low, medium, high, critical] }
          location:
            type: object
            properties:
              type: { type: string, const: Point }
              coordinates: { type: array, items: { type: number }, minItems: 2, maxItems: 2 }
```





