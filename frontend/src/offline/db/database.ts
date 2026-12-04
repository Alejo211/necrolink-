import Dexie, { type Table } from "dexie"

export interface User {
  id: string
  email: string
  role: "citizen" | "volunteer" | "coordinator" | "administrator"
  is_active: boolean
  created_at: string
  updated_at: string
  profile?: UserProfile
}

export interface UserProfile {
  full_name: string
  phone?: string
  address?: string
  avatar_url?: string
}

export interface Incident {
  id: string
  title: string
  description: string
  incident_type: string
  priority: "low" | "medium" | "high" | "critical"
  status: "pending" | "confirmed" | "rejected" | "resolved"
  location?: Coordinates
  address?: string
  confirmed_by?: string
  confirmed_at?: string
  created_by: string
  created_at: string
  updated_at: string
  ai_priority?: number
  ai_category?: string
  tags: string[]
}

export interface Report {
  id: string
  incident_id: string
  user_id: string
  description: string
  photos: Photo[]
  location?: Coordinates
  address?: string
  status: "pending" | "confirmed" | "rejected"
  created_at: string
  updated_at?: string
  ai_category?: string
  ai_priority?: number
  is_duplicate: boolean
  original_report_id?: string
}

export interface Photo {
  id: string
  url: string
  thumbnail_url: string
  upload_status: "pending" | "syncing" | "synced" | "failed"
  upload_error?: string
}

export interface Action {
  id: string
  report_id: string
  user_id: string
  action_type: string
  description: string
  location?: Coordinates
  address?: string
  created_at: string
  status: "pending" | "completed" | "cancelled"
}

export interface Shelter {
  id: string
  name: string
  description: string
  capacity: number
  current_occupancy: number
  location: Coordinates
  address: string
  resources: ResourceItem[]
  status: "active" | "full" | "closed"
  created_by: string
  created_at: string
  updated_at: string
}

export interface ResourceItem {
  name: string
  quantity: number
  unit: string
  status: "available" | "limited" | "depleted"
}

export interface Coordinates {
  type: "Point"
  coordinates: [number, number]
}

export interface SyncEntry {
  id: string
  entity_type: "incident" | "report" | "action" | "shelter" | "user" | "audit"
  entity_id: string
  operation: "create" | "update" | "delete"
  payload: Record<string, any>
  status: "pending" | "syncing" | "synced" | "failed"
  local_timestamp: string
  retry_count: number
  last_sync_attempt?: string
  synced_at?: string
  server_id?: string
}

export interface AIProcessingJob {
  id: string
  entity_type: string
  entity_id: string
  task_type: "classification" | "deduplication" | "summarization"
  status: "pending" | "processing" | "completed" | "failed"
  result?: AIResult
  error?: string
  created_at: string
  completed_at?: string
  provider: string
}

export interface AIResult {
  category?: string
  priority?: number
  confidence?: number
  entities?: AIEntity[]
  summary?: string
  suggestions?: AISuggestion[]
}

export interface AIEntity {
  type: "location" | "person" | "organization" | "need" | "resource"
  value: string
  confidence: number
}

export interface AISuggestion {
  type: "merge" | "duplicate" | "priority_change"
  details: Record<string, any>
}

export class NecrolinkDatabase extends Dexie {
  users!: Table<User, string>
  incidents!: Table<Incident, string>
  reports!: Table<Report, string>
  actions!: Table<Action, string>
  shelters!: Table<Shelter, string>
  syncQueue!: Table<SyncEntry, string>
  aiQueue!: Table<AIProcessingJob, string>
  auditLog!: Table<AuditEntry, string>

  constructor() {
    super("necrolink-db")
    this.version(1).stores({
      users: "id, email, role, is_active, created_at, updated_at",
      incidents: "id, title, incident_type, priority, status, created_by, created_at, updated_at",
      reports: "id, incident_id, user_id, description, status, created_at",
      actions: "id, report_id, user_id, action_type, status, created_at",
      shelters: "id, name, capacity, status, created_at, updated_at",
      syncQueue: "id, entity_type, entity_id, operation, status, local_timestamp",
      aiQueue: "id, entity_type, entity_id, task_type, status, created_at",
      auditLog: "id, user_id, action, entity_type, entity_id, timestamp",
    })
  }
}

export interface AuditEntry {
  id: string
  user_id?: string
  action: string
  entity_type: string
  entity_id?: string
  old_state?: Record<string, any>
  new_state?: Record<string, any>
  timestamp: string
  is_offline?: boolean
}

export const db = new NecrolinkDatabase()

// Ensure database is open
export async function openDatabase(): Promise<void> {
  try {
    await db.open()
  } catch (error) {
    console.error("Failed to open database:", error)
    throw error
  }
}

// Generate a unique local ID for entities created offline
export function generateLocalId(): string {
  return `local_${crypto.randomUUID()}`
}
