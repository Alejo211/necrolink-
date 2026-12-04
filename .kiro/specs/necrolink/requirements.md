# Requirements Document

## Introduction

Necrolink is a community emergency coordination platform that enables communities to register, consult, and coordinate incidents during disasters or critical situations. Its distinguishing feature is the "ghost mode": it works completely without internet connection, using an offline-first architecture with automatic synchronization when connectivity is restored.

The system is designed to be used by citizens, volunteers, coordinators, and administrators during emergencies where telecommunications infrastructure has been compromised.

## Glossary

- **Necrolink**: Main community emergency coordination system
- **Citizen**: User who reports incidents and consults information
- **Volunteer**: User who provides help, registers actions, and reports obstacles
- **Coordinator**: User who manages reports, shelters, and statistics
- **Administrator**: User who manages users, configurations, and audit
- **Incident**: Event requiring attention during an emergency
- **Report**: Request for help or information submitted by a citizen
- **Action**: Record of an action taken by a volunteer
- **Synchronization**: Process of transferring data between local device and central server
- **Ghost mode**: State where the system operates exclusively with local data
- **Sync queue**: Persistent queue storing pending synchronization operations
- **Data conflicts**: Situations where the same entity has multiple versions
- **AI Agent**: Artificial intelligence system that assists in report classification and summarization
- **Community Survival Map**: Geographic visualization of incidents, shelters, and help points

## Requirements

### Functional Requirements

#### Requirement 1: Citizen Incident Reporting

**User Story:** As a citizen, I want to create incident reports, consult existing incident information, and attach photos, so the community has up-to-date information about emergency situations.

##### Acceptance Criteria

1. WHEN a citizen logs into the system, THE Necrolink SHALL allow creating a new incident report with geographic coordinates, description, and incident type
2. WHEN a citizen selects an existing incident, THE Necrolink SHALL display all details including additional reports and actions taken
3. WHEN a citizen creates a report, THE Necrolink SHALL allow attaching up to 5 photos of the incident
4. WHERE the system detects no internet connection, THE Necrolink SHALL save the report locally and mark it as pending synchronization
5. WHEN a local report is created offline, THE Necrolink SHALL generate a unique local identifier to prevent duplicates during synchronization
6. WHILE the system operates offline, THE Necrolink SHALL allow querying all local and synchronized incidents
7. IF a photo exceeds the maximum allowed size, THEN THE Necrolink SHALL display a clear error message and not process the image
8. WHEN the system recovers internet connection, THE Necrolink SHALL automatically start synchronizing pending reports

#### Requirement 2: Volunteer Action Registration

**User Story:** As a volunteer, I want to consult incidents, register help actions, and report obstacles, to contribute effectively to the community response.

##### Acceptance Criteria

1. WHEN a volunteer accesses the system, THE Necrolink SHALL display a filterable list of relevant incidents for their area
2. WHEN a volunteer selects an incident, THE Necrolink SHALL allow registering a help action with date, time, action type, and observations
3. WHEN a volunteer registers an action, THE Necrolink SHALL update the incident status based on the action type
4. WHERE a critical situation is detected, THE Necrolink SHALL allow the volunteer to report an obstacle preventing timely response
5. WHILE a volunteer works on an incident, THE Necrolink SHALL display the complete history of actions taken by all volunteers
6. WHEN a volunteer attempts to register an action offline, THE Necrolink SHALL save the action locally and synchronize when connection is restored
7. IF the volunteer lacks permission to modify an incident, THEN THE Necrolink SHALL show an error message and maintain current state

#### Requirement 3: Coordinator Report Management

**User Story:** As a coordinator, I want to review reports, confirm or reject reports, manage shelters, and generate statistics, to make informed decisions during emergencies.

##### Acceptance Criteria

1. WHEN a coordinator accesses the system, THE Necrolink SHALL display a dashboard with global statistics and pending alerts
2. WHEN a coordinator reviews an unconfirmed report, THE Necrolink SHALL provide options to confirm or reject with justification
3. WHEN a report is confirmed, THE Necrolink SHALL update its status and make it visible to authorized users
4. WHERE emergency management is active, THE Necrolink SHALL allow the coordinator to create, edit, and manage temporary shelters
5. WHEN a shelter is created or modified, THE Necrolink SHALL save its location, capacity, current state, and available resources
6. WHILE managing an active emergency, THE Necrolink SHALL calculate and display real-time statistics on reports, actions, and shelters
7. WHEN a coordinator requests statistics for a period, THE Necrolink SHALL generate a summary with activity metrics and detected needs
8. IF a confirmed report receives multiple contradictory reports, THEN THE Necrolink SHALL mark it as pending review

#### Requirement 4: Automatic AI Classification

**User Story:** As a coordinator, I want the AI to automatically classify reports by category and priority, to prioritize attention to the most urgent needs.

##### Acceptance Criteria

1. WHEN a new report is synchronized or created, THE Necrolink SHALL send it to the AI agent for automatic classification
2. WHEN the AI agent processes a report, THE Necrolink SHALL return suggested categories, calculated priority, and extracted entities (needs, locations, affected people)
3. WHERE a report receives multiple classifications, THE Necrolink SHALL display all suggestions with confidence scores
4. WHEN a coordinator accepts a suggested classification, THE Necrolink SHALL update the report and log the change
5. WHERE a classified report receives new updates, THE Necrolink SHALL reprocess it and present new suggestions if circumstances change
6. IF the AI agent cannot classify a report with sufficient confidence, THEN THE Necrolink SHALL show the report unclassified and notify the system administrator
7. WHEN a report is classified, THE Necrolink SHALL clearly distinguish between reported information, confirmed information, and AI predictions
8. WHERE patterns are detected in multiple reports, THE Necrolink SHALL group them and propose a consolidated summary

#### Requirement 5: Incident Relationship Detection and Grouping

**User Story:** As a coordinator, I want the AI to detect and group related reports that might refer to the same incident, to avoid duplication and get a consolidated view of the situation.

##### Acceptance Criteria

1. WHEN new reports are added to the system, THE Necrolink SHALL compare them with existing reports to detect possible duplicates
2. WHERE two reports have nearby locations, similar descriptions, and?? dates, THE Necrolink SHALL propose them as candidates for grouping
3. WHEN a coordinator accepts grouping reports, THE Necrolink SHALL create a main incident and link secondary reports as contributions
4. WHERE a report has been classified as a duplicate, THE Necrolink SHALL show its relationship with the original report and allow unification
5. WHEN grouped reports receive independent updates, THE Necrolink SHALL maintain history of each sub-report but display consolidated information
6. IF a report that was grouped is considered independent, THEN THE Necrolink SHALL allow separating it and creating a new incident
7. WHERE a pattern of multiple similar incidents in an area is detected, THE Necrolink SHALL group them into a major event with its own identity

#### Requirement 6: Community Survival Map

**User Story:** As a user, I want to visualize an interactive map with incidents, shelters, water points, and help points, to understand the geographic situation of the emergency.

##### Acceptance Criteria

1. WHEN a user accesses the map view, THE Necrolink SHALL display a visualization based on OpenStreetMap with all geolocalized entities
2. WHERE a user selects a filter, THE Necrolink SHALL show only entities matching the selected filter
3. WHEN an incident is selected on the map, THE Necrolink SHALL display a panel with all details including reports and actions
4. WHILE a user explores the map offline, THE Necrolink SHALL load geospatial data stored locally in IndexedDB
5. WHERE the user is outside coverage area, THE Necrolink SHALL clearly indicate data may be outdated
6. WHEN a new entity with coordinates is added, THE Necrolink SHALL add it to the map immediately and synchronize with server
7. IF the map cannot load due to error, THEN THE Necrolink SHALL show an alternative list view with the same information

#### Requirement 7: Coordination Dashboard

**User Story:** As a coordinator, I want a control panel with real-time statistics, recent activity, and summaries generated by AI, to make informed decisions during emergencies.

##### Acceptance Criteria

1. WHEN a coordinator accesses the coordination dashboard, THE Necrolink SHALL display global statistics: total reports, registered actions, active shelters, and most frequent needs
2. WHILE a coordinator waits for a summary, THE Necrolink SHALL show a loading indicator while the AI agent generates the summary
3. WHEN a summary is generated by the AI, THE Necrolink SHALL show the information sources used and distinguish between reported facts and inferred conclusions
4. WHERE a coordinator selects a specific period, THE Necrolink SHALL update statistics and summary for that period
5. WHEN recent activity updates, THE Necrolink SHALL show the latest actions, reports, and confirmations with timestamps and responsible users
6. WHEN a coordinator selects a metric, THE Necrolink SHALL display detailed visualization with historical trends
7. IF the system cannot generate a summary due to insufficient data, THEN THE Necrolink SHALL show a clear message indicating missing information

#### Requirement 8: Offline-First Architecture

**User Story:** As a developer, I want the entire application to function completely without internet, so the platform is useful even when telecommunications infrastructure fails.

##### Acceptance Criteria

1. WHEN the application starts, THE Necrolink SHALL verify connectivity and display a clear status indicator (online/offline/pending)
2. WHERE the system operates without connection, THE Necrolink SHALL allow all users to create, consult, and modify data locally
3. WHEN a user creates, modifies, or deletes data without connection, THE Necrolink SHALL store these operations in a persistent queue for later synchronization
4. WHILE a user works offline, THE Necrolink SHALL update the interface in real-time to reflect local changes
5. WHERE a data conflict is detected during synchronization, THE Necrolink SHALL apply defined rules to resolve the conflict or notify the user
6. IF the user attempts an operation requiring authentication without connection, THEN THE Necrolink SHALL show an error message and maintain current state
7. WHEN connection is restored, THE Necrolink SHALL automatically start synchronizing all pending operations
8. WHERE multiple devices have modified the same data, THE Necrolink SHALL apply conflict resolution based on timestamp and system state

#### Requirement 9: Local Data Management with IndexedDB

**User Story:** As a developer, I want to use IndexedDB to store all data locally, to guarantee persistence and performance in modern browsers.

##### Acceptance Criteria

1. WHEN the application is installed, THE Necrolink SHALL create an IndexedDB database with the necessary schemas for all data models
2. WHEN data is synchronized from the server, THE Necrolink SHALL update the local database maintaining referential integrity
3. WHEN a user creates or modifies data locally, THE Necrolink SHALL write immediately to IndexedDB and mark the record for synchronization
4. WHILE the system operates without connection, THE Necrolink SHALL read all data from IndexedDB without network calls
5. WHERE a read/write error is detected in IndexedDB, THE Necrolink SHALL log the error and notify the user with clear instructions
6. IF the local database becomes corrupted, THEN THE Necrolink SHALL attempt recovery from backup or inform the user
7. WHEN the application is deleted, THE Necrolink SHALL completely erase the IndexedDB database and stored data

#### Requirement 10: Distributed Communication (Experimental, Phase 3)

**User Story:** As a developer, I want to evaluate and implement an architecture for local device-to-device communication, to extend functionality beyond what's possible without central infrastructure.

##### Acceptance Criteria

1. **[Phase 3 - Experimental]** WHERE native companion app support is available, THE Necrolink SHALL initiate discovery of nearby devices using BLE or Wi-Fi Direct in exploration mode
2. **[Phase 3 - Experimental]** WHEN nearby devices are detected, THE Necrolink SHALL create a temporary local network for data exchange via the companion app
3. **[Phase 3 - Experimental]** WHILE connected to a local network, THE Necrolink SHALL synchronize data directly with nearby devices without going through the central server
4. **[Phase 3 - Experimental]** WHERE a contradiction is detected between local data and local network data, THE Necrolink SHALL apply trust rules to resolve the difference
5. **[Phase 3 - Experimental]** IF a distributed communication technology is unavailable or fails, THEN THE Necrolink SHALL continue operating with existing mechanisms
6. **[Phase 3 - Experimental]** WHEN data is sent through the local network, THE Necrolink SHALL encrypt communication using locally derived keys
7. **[Phase 3 - Experimental]** WHERE a new device joins the local network, THE Necrolink SHALL verify its identity before allowing data exchange
8. **[Phase 3 - Experimental]** WHEN the device loses local network connection, THE Necrolink SHALL continue operating in standalone mode or connect to the central server

**Note:** This requirement requires native companion app support (separate mobile application) and is explicitly excluded from MVP (Phase 1).

#### Requirement 11: User and Role Management

**User Story:** As an administrator, I want to manage users and roles, to control system access and permissions.

##### Acceptance Criteria

1. WHEN an administrator accesses the user management system, THE Necrolink SHALL display a filterable list of all users with their current role
2. WHERE an administrator selects a user, THE Necrolink SHALL allow changing the role, enabling/disabling the account, and viewing activity history
3. WHEN a user's role changes, THE Necrolink SHALL immediately update their permissions and notify the affected user
4. WHERE a user attempts an action outside their permissions, THEN THE Necrolink SHALL block the action and register an audit event
5. WHEN a user registers for the first time, THE Necrolink SHALL assign them the default citizen role
6. IF an administrator attempts to change their own role to a lower level, THEN THE Necrolink SHALL block the operation to maintain system integrity
7. WHERE a user has been inactive for more than 90 days, THEN THE Necrolink SHALL mark them as inactive but not delete them

#### Requirement 12: System Configuration

**User Story:** As an administrator, I want to configure incident categories, action types, and other settings, to adapt the system to the community's specific needs.

##### Acceptance Criteria

1. WHEN an administrator accesses configuration, THE Necrolink SHALL allow managing incident categories with name, description, color, and default priority
2. WHERE a new category is added, THE Necrolink SHALL allow defining automatic classification rules by keywords
3. WHEN a category is modified, THE Necrolink SHALL apply changes to all existing incidents using that category
4. WHERE an administrator manages action types, THE Necrolink SHALL allow defining name, description, resulting status, and associated category
5. WHEN global parameters are configured, THE Necrolink SHALL store them in a persistent configuration table
6. IF a critical parameter is changed, THEN THE Necrolink SHALL require explicit administrator confirmation
7. WHERE multiple administrators attempt to change the same configuration simultaneously, THEN THE Necrolink SHALL apply timestamp-based conflict resolution

#### Requirement 13: Audit Trail and Change Tracking

**User Story:** As an administrator, I want to maintain a complete record of all system actions and changes, to audit the system and recover data if needed.

##### Acceptance Criteria

1. WHEN any system entity is created, modified, or deleted, THE Necrolink SHALL record an audit event with timestamp, user, action, and old/new state
2. WHERE an audit event is recorded without connection, THE Necrolink SHALL store it locally and synchronize when connectivity is restored
3. WHEN an administrator requests a record's history, THE Necrolink SHALL display all changes with timestamps and responsible users
4. WHERE unauthorized modification is detected, THEN THE Necrolink SHALL block the action and notify the security administrator
5. WHEN an audit report is exported, THE Necrolink SHALL include all entries with complete metadata
6. IF the local audit log is corrupted, THEN THE Necrolink SHALL attempt recovery from the central server
7. WHERE legal compliance is required, THE Necrolink SHALL maintain the audit log forever and not allow deletion

#### Requirement 14: Accessible User Interface

**User Story:** As a user with disability, I want an accessible interface with light/dark themes and screen reader compatibility, to use the platform without barriers.

##### Acceptance Criteria

1. WHEN a user activates a screen reader, THE Necrolink SHALL provide alternative descriptions of all interactive elements
2. WHERE a user navigates by keyboard, THE Necrolink SHALL allow access to all interactive elements without mouse
3. WHEN a user changes the visual theme, THE Necrolink SHALL apply the theme (light or dark) across the entire interface
4. WHILE using dark theme, THE Necrolink SHALL ensure adequate contrast for all text and elements
5. IF a visual element cannot load, THEN THE Necrolink SHALL display descriptive substitute text
6. WHERE a user needs to zoom content, THE Necrolink SHALL allow 200% zoom without losing functionality
7. WHEN new elements are added dynamically, THE Necrolink SHALL notify the screen reader to focus on the new content

#### Requirement 15: Notifications and Alerts

**User Story:** As a user, I want to receive notifications about important updates, to stay informed without constantly checking the application.

##### Acceptance Criteria

1. WHEN an incident related to an area of interest is updated, THE Necrolink SHALL notify the user if notifications are enabled
2. WHERE a coordinator assigns an action to a volunteer, THE Necrolink SHALL send a direct notification to the volunteer
3. WHEN a high-level emergency is activated, THE Necrolink SHALL send a critical alert to all registered users in the affected area
4. WHILE an alert is active, THE Necrolink SHALL maintain a visual indicator on the main interface
5. WHERE the user has enabled push notifications, THE Necrolink SHALL send notifications through the service worker
6. IF a user has not permitted notifications, THEN THE Necrolink SHALL show a banner in the interface with important information
7. WHEN a user marks a notification as read, THE Necrolink SHALL update its local state and synchronize when possible

### Non-Functional Requirements

#### Requirement 16: Performance

1. WHEN a user accesses the main page, THE Necrolink SHALL load the interface in less than 2 seconds on 3G connections
2. WHILE the system operates without connection, THE Necrolink SHALL load incident lists in less than 500ms for datasets up to 1000 records
3. WHEN a user filters results, THE Necrolink SHALL update the view in less than 200ms
4. WHEN data is synchronized, THE Necrolink SHALL process up to 100 records per second without blocking the interface
5. IF degraded performance is detected, THEN THE Necrolink SHALL notify the user with improvement instructions

#### Requirement 17: Reliability

1. WHEN the system encounters a critical error, THE Necrolink SHALL save the current state and allow recovery on restart
2. WHILE data is synchronized, THE Necrolink SHALL guarantee no data is lost even if an error occurs
3. IF a service worker fails to install, THEN THE Necrolink SHALL continue operating in normal web mode
4. WHEN data corruption is detected, THE Necrolink SHALL attempt recovery from backup and notify the user
5. WHERE user confirmation is required, THE Necrolink SHALL maintain state until the user responds

#### Requirement 18: Security

1. WHEN a user logs in, THE Necrolink SHALL authenticate credentials using HTTPS and never transmit passwords in plain text
2. WHERE authentication tokens are stored, THE Necrolink SHALL use secure, http-only cookies or encrypted localStorage
3. WHEN sensitive data is synchronized, THE Necrolink SHALL encrypt communication using TLS 1.3 or higher
4. IF unauthorized access is detected, THEN THE Necrolink SHALL block the request and log the event
5. WHERE critical operations require confirmation, THE Necrolink SHALL require re-authentication
6. WHEN data is exported, THE Necrolink SHALL apply role-based access controls
7. IF a security vulnerability is detected, THEN THE Necrolink SHALL prioritize its correction above any other task

#### Requirement 19: Maintainability

1. WHERE a new feature is added, THE Necrolink SHALL allow implementation without modifying critical existing code
2. WHEN a bug is detected, THE Necrolink SHALL allow localization and correction in less than 4 hours of effort
3. WHERE a dependency needs changing, THE Necrolink SHALL allow updates without modifying business logic
4. IF a new API version is introduced, THEN THE Necrolink SHALL maintain backward compatibility
5. WHERE documentation is required, THE Necrolink SHALL maintain it automatically from code

#### Requirement 20: Scalability

1. WHEN 1000 concurrent users access the system, THE Necrolink SHALL maintain acceptable response times
2. WHERE data volume exceeds 100,000 records, THE Necrolink SHALL maintain performance through pagination and lazy loading
3. IF a new application server is added, THE Necrolink SHALL support load balancing without manual configuration
4. WHEN horizontal scaling occurs, THE Necrolink SHALL maintain data consistency through robust synchronization mechanisms
5. WHERE old data needs archiving, THE Necrolink SHALL allow moving it to low-cost storage without losing accessibility

#### Requirement 21: Usability

1. WHEN a novice user accesses for the first time, THE Necrolink SHALL show an interactive tutorial of less than 3 minutes
2. WHERE a user needs help, THE Necrolink SHALL provide accessible context help from any screen
3. WHEN results are presented, THE Necrolink SHALL organize information hierarchically with most important first
4. IF a user makes an error, THEN THE Necrolink SHALL show a clear message and suggest correction
5. WHERE multiple users work simultaneously on the same incident, THE Necrolink SHALL clearly indicate operation order

#### Requirement 22: Compatibility

1. WHERE a user accesses with Chrome, Firefox, Safari, or Edge, THE Necrolink SHALL function with the same main features
2. WHEN a user accesses with Android 10+ or iOS 14+, THE Necrolink SHALL function as an installable PWA
3. IF a browser doesn't support a critical feature, THEN THE Necrolink SHALL show a clear message suggesting upgrade
4. WHERE an old IndexedDB version is used, THE Necrolink SHALL provide a migration mechanism
5. WHEN the application updates, THE Necrolink SHALL handle the update without data loss

#### Requirement 23: Availability

1. WHEN the central server is operational, THE Necrolink SHALL be available 99.5% of the time
2. WHILE the central server is down, THE Necrolink SHALL continue operating with all local features
3. IF a service worker fails, THEN THE Necrolink SHALL continue functioning without cache
4. WHERE scheduled maintenance is required, THE Necrolink SHALL notify users in advance
5. WHEN a critical interruption is detected, THEN THE Necrolink SHALL activate recovery plan

#### Requirement 24: Privacy

1. WHEN a user registers, THE Necrolink SHALL request explicit consent for data processing
2. WHERE personal data is collected, THE Necrolink SHALL limit to strictly necessary data and not share with third parties
3. WHEN a user requests account deletion, THE Necrolink SHALL delete all personal data within 30 days
4. IF data sharing with third parties is required, THEN THE Necrolink SHALL require explicit consent for each sharing
5. WHERE sensitive data is stored, THE Necrolink SHALL apply end-to-end encryption

#### Requirement 25: Legal Compliance

1. WHERE operating in specific jurisdictions, THE Necrolink SHALL comply with local data protection laws
2. WHEN data is collected during emergencies, THE Necrolink SHALL respect user rights even in critical situations
3. IF data retention by law is required, THEN THE Necrolink SHALL maintain secure, accessible records for audit
4. WHERE minor data is handled, THE Necrolink SHALL apply additional privacy restrictions
5. WHEN a data breach is detected, THEN THE Necrolink SHALL notify competent authorities within 72 hours

## Technical Constraints

1. The frontend application MUST use React, TypeScript, Vite, and Tailwind CSS
2. The local database MUST use IndexedDB through the Dexie.js library
3. The backend MUST use Python, FastAPI, PostgreSQL with PostGIS
4. The infrastructure MUST use Docker Compose for orchestration
5. Tests MUST use Vitest for frontend and pytest for backend
6. All code MUST be accessible following WCAG 2.1 AA
7. API secrets MUST never be exposed in the frontend
8. All functionality MUST be automatically documented from code

## Priority Ranking

### Phase 1 (MVP): Offline-first, Local Data, Core Functionality
1. Offline-first architecture (Requirement 8)
2. Local data management with IndexedDB (Requirement 9)
3. Citizen incident reporting (Requirement 1)
4. User and role management (Requirement 11)
5. Accessible user interface (Requirement 14)

### Phase 2: Advanced Coordination, Sync, Security
1. Volunteer action registration (Requirement 2)
2. Coordinator report management (Requirement 3)
3. Automatic AI classification (Requirement 4)
4. Community survival map (Requirement 6)
5. Coordination dashboard (Requirement 7)
6. Incident relationship detection and grouping (Requirement 5)
7. System configuration (Requirement 12)
8. Audit trail and change tracking (Requirement 13)
9. Notifications and alerts (Requirement 15)

### Phase 3 (Experimental): Distributed Communication
1. Distributed communication (Requirement 10)

**Note:** Phase 1 MVP features are designed to work completely offline without requiring any device-to-device communication. Phase 3 experimental features require native companion app support.

## Acceptance Criteria

### MVP (Phase 1) Acceptance Criteria

1. All Phase 1 functional requirements must be implemented
2. All Phase 1 non-functional requirements must be met
3. The application must be installable as a PWA on both mobile operating systems
4. The application must function completely without internet connectivity
5. Synchronization must be transparent to the user
6. AI must not replace human decision-making and must clearly distinguish facts from predictions
7. The entire interface must be accessible and comply with WCAG 2.1 AA
8. Security must be prioritized over any functionality

### Phase 2 Acceptance Criteria

1. All Phase 2 functional requirements must be implemented
2. All Phase 2 non-functional requirements must be met
3. Advanced coordination features must work as expected
4. Improved synchronization must handle complex conflict scenarios
5. Security enhancements must be in place

### Phase 3 (Experimental) Acceptance Criteria

1. Distributed communication features must be implemented only where native companion app support is available
2. Device-to-device communication must be explicitly marked as experimental
3. The system must gracefully fall back to server synchronization when device-to-device communication is unavailable
4. Trust and identity verification must be robust before allowing data exchange

### General Acceptance Criteria

1. All functional requirements must be implemented before version 1.0
2. All non-functional requirements must be met for version 1.0
3. Device-to-device communication (Requirement 10) is explicitly excluded from MVP and only considered for Phase 3 experimental implementation
4. The application must function completely without internet connectivity for Phase 1 and 2
5. AI must not replace human decision-making and must clearly distinguish facts from predictions
6. The entire interface must be accessible and comply with WCAG 2.1 AA
7. Security must be prioritized over any functionality
