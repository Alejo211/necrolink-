import { db, generateLocalId } from "@/offline/db/database"
import type { Incident, Coordinates, Report, Photo } from "@/offline/db/database"
import { SyncQueue } from "@/offline/syncQueue"

// Sync result type
export interface SyncResult {
  success: number
  failed: number
}

export interface IncidentFormData {
  title: string
  description: string
  incident_type: string
  priority: "low" | "medium" | "high" | "critical"
  location?: Coordinates
  address?: string
  tags?: string[]
  photos?: Photo[]
}

export class ReportService {
  private db: typeof db
  private syncQueue: SyncQueue

  constructor(database: typeof db) {
    this.db = database
    this.syncQueue = new SyncQueue(database)
  }

  /**
   * Create a new incident report with offline support
   */
  async createIncident(
    userId: string,
    data: IncidentFormData
  ): Promise<{ incidentId: string; reportId: string }> {
    const now = new Date().toISOString()

    // Generate local IDs
    const incidentId = generateLocalId()
    const reportId = generateLocalId()

    // Create incident record
    const incident: Incident = {
      id: incidentId,
      title: data.title,
      description: data.description,
      incident_type: data.incident_type,
      priority: data.priority,
      status: "pending",
      location: data.location,
      address: data.address,
      confirmed_by: undefined,
      confirmed_at: undefined,
      created_by: userId,
      created_at: now,
      updated_at: now,
      ai_priority: undefined,
      ai_category: undefined,
      tags: data.tags || [],
    }

    // Create report record
    const report: Report = {
      id: reportId,
      incident_id: incidentId,
      user_id: userId,
      description: data.description,
      photos: data.photos || [],
      location: data.location,
      address: data.address,
      status: "pending",
      created_at: now,
      ai_category: undefined,
      ai_priority: undefined,
      is_duplicate: false,
    }

    // Save to IndexedDB
    await this.db.incidents.add(incident)
    await this.db.reports.add(report)

    // Queue sync operations
    await this.syncQueue.queueOperation(
      "incident",
      incidentId,
      "create",
      incident
    )

    await this.syncQueue.queueOperation(
      "report",
      reportId,
      "create",
      report
    )

    return { incidentId, reportId }
  }

  /**
   * Create a report for an existing incident
   */
  async createReport(
    userId: string,
    incidentId: string,
    data: Partial<Report>
  ): Promise<string> {
    const reportId = generateLocalId()
    const now = new Date().toISOString()

    const report: Report = {
      id: reportId,
      incident_id: incidentId,
      user_id: userId,
      description: data.description || "",
      photos: data.photos || [],
      location: data.location,
      address: data.address,
      status: "pending",
      created_at: now,
      ai_category: undefined,
      ai_priority: undefined,
      is_duplicate: false,
      original_report_id: data.original_report_id,
    }

    await this.db.reports.add(report)

    // Queue sync operation
    await this.syncQueue.queueOperation(
      "report",
      reportId,
      "create",
      report
    )

    return reportId
  }

  /**
   * Get all incidents
   */
  async getAllIncidents(): Promise<Incident[]> {
    return this.db.incidents.toArray()
  }

  /**
   * Get incidents by status
   */
  async getIncidentsByStatus(status: Incident["status"]): Promise<Incident[]> {
    return this.db.incidents.where({ status }).toArray()
  }

  /**
   * Get incidents by priority
   */
  async getIncidentsByPriority(priority: Incident["priority"]): Promise<Incident[]> {
    return this.db.incidents.where({ priority }).toArray()
  }

  /**
   * Get reports for an incident
   */
  async getReportsByIncidentId(incidentId: string): Promise<Report[]> {
    return this.db.reports.where({ incident_id: incidentId }).toArray()
  }

  /**
   * Get reports by user
   */
  async getReportsByUserId(userId: string): Promise<Report[]> {
    return this.db.reports.where({ user_id: userId }).toArray()
  }

  /**
   * Update incident status
   */
  async updateIncidentStatus(
    incidentId: string,
    status: Incident["status"],
    userId?: string
  ): Promise<void> {
    const updateData: Partial<Incident> = {
      status,
      updated_at: new Date().toISOString(),
    }

    if (userId && status === "confirmed") {
      updateData.confirmed_by = userId
      updateData.confirmed_at = new Date().toISOString()
    }

    await this.db.incidents.update(incidentId, updateData)

    // Queue sync operation
    await this.syncQueue.queueOperation(
      "incident",
      incidentId,
      "update",
      updateData
    )
  }

  /**
   * Mark a report as a duplicate
   */
  async markAsDuplicate(
    reportId: string,
    originalReportId: string
  ): Promise<void> {
    await this.db.reports.update(reportId, {
      is_duplicate: true,
      original_report_id: originalReportId,
      updated_at: new Date().toISOString(),
    })

    // Queue sync operation
    await this.syncQueue.queueOperation(
      "report",
      reportId,
      "update",
      { is_duplicate: true, original_report_id: originalReportId }
    )
  }

  /**
   * Get sync queue status
   */
  async getSyncStatus() {
    return this.syncQueue.getSyncStatus()
  }

  /**
   * Manually trigger sync of pending operations
   */
  async syncPendingOperations(accessToken?: string): Promise<SyncResult> {
    if (accessToken) {
      return this.syncQueue.processQueue(accessToken)
    }
    // Fallback to old behavior without auth
    return { success: 0, failed: 0 }
  }
}
