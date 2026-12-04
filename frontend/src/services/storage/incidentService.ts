import { db, generateLocalId } from "@/offline/db/database"
import type { Incident, Coordinates } from "@/offline/db/database"

export interface IncidentFormData {
  title: string
  description: string
  incident_type: string
  priority: "low" | "medium" | "high" | "critical"
  location?: Coordinates
  address?: string
  tags?: string[]
}

export class IncidentService {
  /**
   * Create a new incident locally
   */
  async createIncident(data: IncidentFormData, userId: string): Promise<string> {
    const id = generateLocalId()
    const now = new Date().toISOString()

    const incident: Incident = {
      id,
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

    await db.incidents.add(incident)
    return id
  }

  /**
   * Get all incidents
   */
  async getAllIncidents(): Promise<Incident[]> {
    return db.incidents.toArray()
  }

  /**
   * Get incident by ID
   */
  async getIncidentById(id: string): Promise<Incident | undefined> {
    return db.incidents.get(id)
  }

  /**
   * Update incident
   */
  async updateIncident(id: string, data: Partial<Incident>): Promise<void> {
    await db.incidents.update(id, {
      ...data,
      updated_at: new Date().toISOString(),
    })
  }

  /**
   * Delete incident
   */
  async deleteIncident(id: string): Promise<void> {
    await db.incidents.delete(id)
  }

  /**
   * Get incidents by status
   */
  async getIncidentsByStatus(status: Incident["status"]): Promise<Incident[]> {
    return db.incidents.where({ status }).toArray()
  }

  /**
   * Get incidents by priority
   */
  async getIncidentsByPriority(priority: Incident["priority"]): Promise<Incident[]> {
    return db.incidents.where({ priority }).toArray()
  }
}
