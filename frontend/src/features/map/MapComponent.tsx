import { useEffect, useRef, useState } from "react"
import L, { type IconOptions, type Marker, type Map } from "leaflet"
import { Compass, MapPin } from 'lucide-react'
import type { Incident } from "@/offline/db/database"

// Custom marker icons
const createMarkerIcon = (priority: string, isCritical: boolean = false): L.Icon => {
  const color = isCritical ? "#ef4444" : 
                priority === "high" ? "#f97316" :
                priority === "medium" ? "#eab308" : "#22c55e"

  return new L.Icon({
    iconUrl: `data:image/svg+xml;base64,${btoa(`
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
        <circle cx="12" cy="10" r="3"></circle>
      </svg>
    `)}`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  })
}

// Quito, Ecuador as default location
const DEFAULT_LOCATION = { lat: -0.2299, lng: -78.5249 }

interface MapComponentProps {
  incidents: Incident[]
  onIncidentClick?: (incident: Incident) => void
  initialLocation?: { lat: number; lng: number }
  zoomLevel?: number
}

export const MapComponent: React.FC<MapComponentProps> = ({
  incidents,
  onIncidentClick,
  initialLocation = DEFAULT_LOCATION,
  zoomLevel = 12,
}) => {
  const mapRef = useRef<Map | null>(null)
  const tileLayerRef = useRef<any | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number }>(DEFAULT_LOCATION)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [loadingLocation, setLoadingLocation] = useState(false)
  const [locationError, setLocationError] = useState<string | null>(null)

  // Initialize map
  useEffect(() => {
    if (!containerRef.current) return

    mapRef.current = L.map(containerRef.current, {
      zoomControl: false,
      attributionControl: false,
    }).setView([initialLocation.lat, initialLocation.lng], zoomLevel)

    // Add OpenStreetMap tiles
    tileLayerRef.current = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
      tileSize: 512,
      zoomOffset: -1,
    }).addTo(mapRef.current)

    // Adjust map size after tile load
    mapRef.current.on('load', () => {
      mapRef.current?.invalidateSize()
    })

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
      if (tileLayerRef.current) {
        tileLayerRef.current.remove()
        tileLayerRef.current = null
      }
    }
  }, [initialLocation, zoomLevel])

  // Update map center when location changes
  useEffect(() => {
    if (mapRef.current && userLocation) {
      mapRef.current.setView([userLocation.lat, userLocation.lng], zoomLevel)
      setCurrentLocation(userLocation)
    }
  }, [userLocation, zoomLevel])

  // Update incidents markers
  useEffect(() => {
    if (!mapRef.current) return

    // Log incidents for debugging
    console.log('MapComponent - Incidents:', incidents.length, 'initialLocation:', initialLocation)
    incidents.forEach((incident, index) => {
      if (incident.location && incident.location.coordinates) {
        console.log(`Incident ${index}:`, incident.title, incident.location.coordinates)
      }
    })

    // Clear existing markers
    mapRef.current.eachLayer((layer: any) => {
      if (layer instanceof L.Marker) {
        mapRef.current?.removeLayer(layer)
      }
    })

    // Add incident markers
    incidents.forEach((incident) => {
      if (!incident.location || !incident.location.coordinates) {
        console.log('Skipping incident without location:', incident.title)
        return
      }

      const [lng, lat] = incident.location.coordinates
      const isCritical = incident.priority === "critical"
      const icon = createMarkerIcon(incident.priority, isCritical)

      console.log('Adding marker at:', lat, lng, 'for:', incident.title)

      const marker = L.marker([lat, lng], { icon })
        .addTo(mapRef.current!)

      // Create popup content
      const popupContent = `
        <div style="padding: 8px; max-width: 200px;">
          <h3 style="margin: 0 0 4px 0; color: #ef4444;">${escapeHtml(incident.title)}</h3>
          <p style="margin: 0 0 8px 0; font-size: 12px; color: #6b7280;">
            ${incident.incident_type}
          </p>
          <div style="display: flex; gap: 4px; align-items: center;">
            <span style="padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: bold; background: ${isCritical ? '#ef4444' : '#22c55e'}; color: white;">
              ${incident.priority.toUpperCase()}
            </span>
            <span style="padding: 2px 6px; border-radius: 4px; font-size: 10px; background: #374151;">
              ${incident.status}
            </span>
          </div>
        </div>
      `

      marker.bindPopup(popupContent)

      // Add click handler
      if (onIncidentClick) {
        marker.on("click", () => onIncidentClick(incident))
      }

      // Add hover effect
      marker.on("mouseover", () => {
        marker.openPopup()
      })
    })

    // Adjust map bounds to fit all markers
    if (incidents.length > 0 && !userLocation) {
      const markers = incidents
        .filter((i) => i.location && i.location.coordinates)
        .map((i) => {
          const [lng, lat] = i.location!.coordinates
          return L.latLng(lat, lng)
        })

      if (markers.length > 0) {
        const bounds = L.latLngBounds(markers)
        mapRef.current.fitBounds(bounds, { padding: [50, 50] })
      }
    }
  }, [incidents, onIncidentClick, userLocation])

  // Use ResizeObserver to handle container size changes
  useEffect(() => {
    if (!containerRef.current) return

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (mapRef.current) {
          mapRef.current.invalidateSize()
        }
      }
    })

    resizeObserver.observe(containerRef.current)

    return () => {
      resizeObserver.disconnect()
    }
  }, [])

  // Get user location
  const handleMyLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser")
      return
    }

    setLoadingLocation(true)
    setLocationError(null)

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const newLocation = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }
        setUserLocation(newLocation)
        setCurrentLocation(newLocation)
        setLoadingLocation(false)
        
        if (mapRef.current) {
          mapRef.current.setView([newLocation.lat, newLocation.lng], 14)
        }
      },
      (error) => {
        setLocationError(`Unable to retrieve your location: ${error.message}`)
        setLoadingLocation(false)
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )
  }

  // Escape HTML to prevent XSS
  const escapeHtml = (unsafe: string) => {
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;")
  }

  return (
    <div className="relative w-full">
      {/* Map Container */}
      <div 
        ref={containerRef} 
        className="w-full min-h-[500px] lg:min-h-[600px] rounded-lg overflow-hidden shadow-lg"
      />

      {/* My Location Button */}
      <button
        onClick={handleMyLocation}
        disabled={loadingLocation}
        className="absolute bottom-4 right-4 z-10 bg-primary-600 hover:bg-primary-700 text-white p-3 rounded-lg shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        title="My Location"
      >
        {loadingLocation ? (
          <div className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent"></div>
        ) : (
          <Compass className="w-6 h-6" />
        )}
      </button>

      {/* Location Error Notification */}
      {locationError && (
        <div className="absolute top-4 right-4 z-20 bg-red-500/90 text-white px-4 py-3 rounded-lg shadow-lg max-w-sm">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <p className="text-sm">{locationError}</p>
          </div>
        </div>
      )}
    </div>
  )
}
