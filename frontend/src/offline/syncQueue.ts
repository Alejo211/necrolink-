import { NecrolinkDatabase } from "./db/database"
import type { SyncEntry } from "./db/database"

// Backend API configuration
const BACKEND_API_URL = import.meta.env.VITE_BACKEND_API_URL || "http://localhost:8000/api/v1"

export class SyncQueue {
  private db: NecrolinkDatabase

  constructor(db: NecrolinkDatabase) {
    this.db = db
  }

  /**
   * Add a sync operation to the queue
   */
  async queueOperation(
    entityType: SyncEntry["entity_type"],
    entityId: string,
    operation: SyncEntry["operation"],
    payload: Record<string, any>
  ): Promise<string> {
    const syncEntry: SyncEntry = {
      id: crypto.randomUUID(),
      entity_type: entityType,
      entity_id: entityId,
      operation,
      payload,
      status: "pending",
      local_timestamp: new Date().toISOString(),
      retry_count: 0,
    }

    await this.db.syncQueue.add(syncEntry)
    return syncEntry.id
  }

  /**
   * Get pending operations to sync
   */
  async getPendingOperations(limit: number = 100): Promise<SyncEntry[]> {
    return this.db.syncQueue
      .where({ status: "pending" })
      .limit(limit)
      .toArray()
  }

  /**
   * Sync all pending operations to the backend API
   */
  async syncToBackend(accessToken: string): Promise<{
    success: string[]
    failed: string[]
    total: number
  }> {
    const pendingOps = await this.getPendingOperations(100)
    const success: string[] = []
    const failed: string[] = []

    if (pendingOps.length === 0) {
      return { success, failed, total: 0 }
    }

    // Mark operations as syncing
    const syncIds = pendingOps.map(op => op.id)
    await this.markAsSyncing(syncIds)

    // Process each operation
    for (const op of pendingOps) {
      try {
        const response = await this.syncOperationToBackend(op, accessToken)
        
        if (response.success) {
          await this.markAsSynced(op.id, response.serverId)
          success.push(op.id)
        } else {
          await this.markAsFailed(op.id, response.error)
          failed.push(op.id)
        }
      } catch (error) {
        await this.markAsFailed(op.id, error instanceof Error ? error.message : String(error))
        failed.push(op.id)
      }
    }

    return { success, failed, total: pendingOps.length }
  }

  /**
   * Sync a single operation to the backend API
   */
  private async syncOperationToBackend(
    operation: SyncEntry,
    accessToken: string
  ): Promise<{ success: boolean; serverId?: string; error?: string }> {
    const url = `${BACKEND_API_URL}/sync/queue`
    const headers = {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${accessToken}`,
    }

    const payload = {
      record_type: operation.entity_type,
      record_id: operation.entity_id,
      operation: operation.operation,
      payload: operation.payload,
    }

    try {
      const response = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        return { success: false, error: errorData.detail || `HTTP ${response.status}` }
      }

      const data = await response.json()
      return { success: true, serverId: data.id }
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : String(error) }
    }
  }

  /**
   * Get sync status statistics
   */
  async getSyncStatus(): Promise<{
    pending: number
    syncing: number
    synced: number
    failed: number
  }> {
    const [pending, syncing, synced, failed] = await Promise.all([
      this.db.syncQueue.where({ status: "pending" }).count(),
      this.db.syncQueue.where({ status: "syncing" }).count(),
      this.db.syncQueue.where({ status: "synced" }).count(),
      this.db.syncQueue.where({ status: "failed" }).count(),
    ])

    return { pending, syncing, synced, failed }
  }

  /**
   * Retry failed operations
   */
  async retryFailedOperations(maxRetries: number = 5): Promise<number> {
    const failedEntries = await this.db.syncQueue
      .where({ status: "failed" })
      .filter((entry) => entry.retry_count < maxRetries)
      .toArray()

    for (const entry of failedEntries) {
      await this.db.syncQueue.update(entry.id, { status: "pending" })
    }

    return failedEntries.length
  }

  /**
   * Process all pending sync operations (wrapper for syncToBackend)
   */
  async processQueue(accessToken: string): Promise<{ success: number; failed: number }> {
    const result = await this.syncToBackend(accessToken)
    return { success: result.success.length, failed: result.failed.length }
  }

  /**
   * Get server time for synchronization
   */
  async getServerTime(): Promise<{ serverTime: string; timezone: string } | null> {
    try {
      const response = await fetch(`${BACKEND_API_URL}/sync/server-time`)
      if (!response.ok) return null
      return await response.json()
    } catch {
      return null
    }
  }

  /**
   * Acknowledge sync and get updates from server
   */
  async acknowledgeSync(lastSyncTime: string, accessToken: string): Promise<{
    acknowledged: boolean
    updatedIncidentsCount: number
    updatedIncidents: Array<{ id: string; title: string; priority: string; status: string }>
  } | null> {
    try {
      const response = await fetch(`${BACKEND_API_URL}/sync/acknowledge`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ last_sync_time: lastSyncTime }),
      })

      if (!response.ok) return null
      return await response.json()
    } catch {
      return null
    }
  }

  /**
   * Clean up synced entries older than 30 days
   */
  async cleanupOldSyncedEntries(): Promise<void> {
    const cutoffDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    const oldEntries = await this.db.syncQueue
      .where({ status: "synced" })
      .filter((entry) => new Date(entry.synced_at!) < cutoffDate)
      .toArray()

    await this.db.syncQueue.bulkDelete(oldEntries.map((e) => e.id))
  }

  /**
   * Mark operations as syncing
   */
  async markAsSyncing(syncIds: string[]): Promise<void> {
    await this.db.syncQueue.bulkUpdate(
      syncIds.map((id) => ({
        key: id,
        changes: { status: "syncing" as const },
      }))
    )
  }

  /**
   * Mark operation as synced
   */
  async markAsSynced(syncId: string, serverId?: string): Promise<void> {
    await this.db.syncQueue.update(syncId, {
      status: "synced",
      server_id: serverId,
      synced_at: new Date().toISOString(),
    })
  }

  /**
   * Mark operation as failed
   */
  async markAsFailed(syncId: string, error?: string): Promise<void> {
    await this.db.syncQueue.update(syncId, {
      status: "failed",
      last_sync_attempt: new Date().toISOString(),
      retry_count: (await this.db.syncQueue.get(syncId))?.retry_count || 0 + 1,
    })
  }
}
