import { db, generateLocalId } from "@/offline/db/database"
import type { Photo } from "@/offline/db/database"
import { SyncQueue } from "@/offline/syncQueue"

export interface PhotoData {
  file: File
  thumbnail?: string
}

export class PhotoService {
  private db: typeof db
  private syncQueue: SyncQueue

  constructor(database: typeof db) {
    this.db = database
    this.syncQueue = new SyncQueue(database)
  }

  /**
   * Process and store a photo for later upload
   * Photos are stored as base64 in IndexedDB when offline
   */
  async uploadPhoto(
    reportId: string,
    file: File
  ): Promise<Photo> {
    // Validate file type
    if (!file.type.startsWith("image/")) {
      throw new Error("Only image files are allowed")
    }

    // Validate file size (max 2MB per photo)
    const maxSize = 2 * 1024 * 1024 // 2MB
    if (file.size > maxSize) {
      throw new Error("Image file too large. Maximum size is 2MB")
    }

    // Generate IDs
    const photoId = generateLocalId()

    // Create thumbnail (smaller version for quick loading)
    const thumbnail = await this.createThumbnail(file)

    // Store photo record in IndexedDB
    const photo: Photo = {
      id: photoId,
      url: "", // Will be populated after sync
      thumbnail_url: thumbnail,
      upload_status: "pending",
      upload_error: undefined,
    }

    await this.db.reports.update(reportId, {
      photos: [...(await this.db.reports.get(reportId))?.photos || [], photo],
    })

    // Queue sync operation
    await this.syncQueue.queueOperation(
      "report",
      reportId,
      "update",
      { photos: [photo] }
    )

    return photo
  }

  /**
   * Create a compressed thumbnail from the image file
   */
  private createThumbnail(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const img = new Image()
          img.onload = () => {
            const canvas = document.createElement("canvas")
            const ctx = canvas.getContext("2d")

            if (!ctx) {
              reject(new Error("Could not get canvas context"))
              return
            }

            // Maximum thumbnail dimensions
            const maxWidth = 200
            const maxHeight = 200
            let width = img.width
            let height = img.height

            // Maintain aspect ratio
            if (width > height) {
              if (width > maxWidth) {
                height = (height * maxWidth) / width
                width = maxWidth
              }
            } else {
              if (height > maxHeight) {
                width = (width * maxHeight) / height
                height = maxHeight
              }
            }

            canvas.width = width
            canvas.height = height

            // Draw resized image
            ctx.drawImage(img, 0, 0, width, height)

            // Convert to base64 JPEG with quality compression
            const thumbnailDataUrl = canvas.toDataURL("image/jpeg", 0.7)
            resolve(thumbnailDataUrl)
          }
          img.onerror = () => reject(new Error("Failed to load image"))
          img.src = e.target?.result as string
        } catch (error) {
          reject(error)
        }
      }
      reader.onerror = () => reject(new Error("Failed to read file"))
      reader.readAsDataURL(file)
    })
  }

  /**
   * Update photo upload status
   */
  async updatePhotoStatus(
    photoId: string,
    status: Photo["upload_status"],
    url?: string,
    error?: string
  ): Promise<void> {
    const updateData: Partial<Photo> = {
      upload_status: status,
    }

    if (url) {
      updateData.url = url
    }

    if (error) {
      updateData.upload_error = error
    }

    // Find and update the photo
    const reportsWithPhoto = await this.db.reports
      .where("photos[].id")
      .equals(photoId)
      .toArray()

    for (const report of reportsWithPhoto) {
      const photos = report.photos || []
      const photoIndex = photos.findIndex((p: any) => p.id === photoId)

      if (photoIndex !== -1) {
        const updatedPhotos = [...photos]
        updatedPhotos[photoIndex] = {
          ...photos[photoIndex],
          ...updateData,
        }

        await this.db.reports.update(report.id, {
          photos: updatedPhotos,
        })
      }
    }
  }

  /**
   * Get all pending photos that need syncing
   */
  async getPendingPhotos(): Promise<Photo[]> {
    const pendingPhotos: Photo[] = []

    // Query all reports and collect pending photos
    const reports = await this.db.reports.toArray()

    for (const report of reports) {
      const photos = report.photos || []
      pendingPhotos.push(...photos.filter((p: any) => p.upload_status === "pending"))
    }

    return pendingPhotos
  }

  /**
   * Mark photos as synced after successful upload
   */
  async markPhotosAsSynced(photoIds: string[]): Promise<void> {
    for (const photoId of photoIds) {
      await this.updatePhotoStatus(photoId, "synced")
    }
  }

  /**
   * Mark photos as failed
   */
  async markPhotosAsFailed(photoIds: string[], error: string): Promise<void> {
    for (const photoId of photoIds) {
      await this.updatePhotoStatus(photoId, "failed", undefined, error)
    }
  }

  /**
   * Get photo sync statistics
   */
  async getPhotoSyncStats(): Promise<{
    total: number
    pending: number
    synced: number
    failed: number
  }> {
    let total = 0
    let pending = 0
    let synced = 0
    let failed = 0

    const reports = await this.db.reports.toArray()

    for (const report of reports) {
      const photos = report.photos || []
      total += photos.length

      for (const photo of photos) {
        switch (photo.upload_status) {
          case "pending":
            pending++
            break
          case "syncing":
            synced++
            break
          case "synced":
            synced++
            break
          case "failed":
            failed++
            break
        }
      }
    }

    return { total, pending, synced, failed }
  }
}
