import React, { useState, useEffect } from "react"
import type { IncidentFormData } from "../../services/storage/incidentService"
import { PhotoUpload } from "./PhotoUpload"

interface IncidentFormProps {
  onSubmit: (data: IncidentFormData) => Promise<void>
  onCancel: () => void
}

export const IncidentForm: React.FC<IncidentFormProps> = ({ onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<IncidentFormData>({
    title: "",
    description: "",
    incident_type: "flood",
    priority: "medium",
    tags: [],
  })
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [locationError, setLocationError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [manualLocation, setManualLocation] = useState({ lat: "", lng: "" })
  const [selectedPhotos, setSelectedPhotos] = useState<File[]>([])

  // Try to get GPS location
  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser")
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        })
        setLocationError(null)
      },
      (error) => {
        setLocationError(`Unable to retrieve your location: ${error.message}`)
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleLocationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setManualLocation((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handlePhotoSelect = (files: File[]) => {
    setSelectedPhotos(files)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      await onSubmit({
        ...formData,
        location: location
          ? { type: "Point", coordinates: [location.lng, location.lat] }
          : manualLocation.lat && manualLocation.lng
          ? { type: "Point", coordinates: [parseFloat(manualLocation.lng), parseFloat(manualLocation.lat)] }
          : undefined,
        address: location ? "Current location" : manualLocation.lat && manualLocation.lng ? "Manual location" : undefined,
        tags: formData.tags && formData.tags.length > 0 ? formData.tags : undefined,
      })
    } catch (error) {
      console.error("Error submitting incident:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto bg-gray-800 rounded-lg p-6">
      <h2 className="text-2xl font-bold mb-6 text-primary-400">Report Emergency Incident</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium mb-2">
            Incident Title *
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent text-white"
            placeholder="Brief description of the incident"
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium mb-2">
            Description *
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            rows={4}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent text-white"
            placeholder="Detailed description of the incident"
          />
        </div>

        {/* Incident Type */}
        <div>
          <label htmlFor="incident_type" className="block text-sm font-medium mb-2">
            Incident Type *
          </label>
          <select
            id="incident_type"
            name="incident_type"
            value={formData.incident_type}
            onChange={handleChange}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent text-white"
          >
            <option value="flood">Flood / Water-related</option>
            <option value="earthquake">Earthquake</option>
            <option value="fire">Fire</option>
            <option value="power_outage">Power Outage</option>
            <option value="medical">Medical Emergency</option>
            <option value="structural">Structural Damage</option>
            <option value="other">Other</option>
          </select>
        </div>

        {/* Priority */}
        <div>
          <label htmlFor="priority" className="block text-sm font-medium mb-2">
            Priority *
          </label>
          <select
            id="priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent text-white"
          >
            <option value="low">Low - General Information</option>
            <option value="medium">Medium - Needs Attention</option>
            <option value="high">High - Urgent Response</option>
            <option value="critical">Critical - Life Threatening</option>
          </select>
        </div>

        {/* Photo Upload */}
        <div>
          <PhotoUpload 
            onPhotosSelected={handlePhotoSelect} 
            initialPhotos={selectedPhotos}
            maxPhotos={5}
          />
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-medium mb-2">Location</label>
          
          {location ? (
            <div className="flex items-center p-3 bg-green-900/30 border border-green-700 rounded-md mb-3">
              <span className="text-green-400 mr-2">GPS</span>
              <span className="text-sm text-gray-300">
                {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
              </span>
              <span className="ml-auto text-xs text-gray-400">Auto-detected</span>
            </div>
          ) : (
            <div className="p-3 bg-yellow-900/30 border border-yellow-700 rounded-md mb-3">
              <span className="text-yellow-400 text-sm">Unable to detect location automatically</span>
            </div>
          )}

          {locationError && (
            <div className="mb-3 text-yellow-400 text-sm bg-yellow-900/20 p-2 rounded">
              {locationError}
            </div>
          )}

          {/* Manual location entry */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="manual_lat" className="block text-xs font-medium mb-1">
                Latitude
              </label>
              <input
                type="number"
                id="manual_lat"
                name="lat"
                value={manualLocation.lat}
                onChange={handleLocationChange}
                placeholder="e.g., 40.7128"
                step="0.000001"
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-primary-500 text-white"
              />
            </div>
            <div>
              <label htmlFor="manual_lng" className="block text-xs font-medium mb-1">
                Longitude
              </label>
              <input
                type="number"
                id="manual_lng"
                name="lng"
                value={manualLocation.lng}
                onChange={handleLocationChange}
                placeholder="e.g., -74.0060"
                step="0.000001"
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-primary-500 text-white"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Submitting..." : "Submit Report"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-md transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
} 
