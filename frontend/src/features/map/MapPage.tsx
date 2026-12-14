import { useState, useEffect, useRef } from "react"
import { MapComponent } from "./MapComponent"
import { db, openDatabase } from "@/offline/db/database"
import { useTranslation } from "@/lib/i18n/context"
import { AlertModal } from "@/features/notifications/AlertModal"
import { LocalNotificationService } from "@/features/notifications/LocalNotificationService"
import { ChatPanel } from "@/features/chat/ChatPanel"
import type { Incident } from "@/offline/db/database"
import type { EmergencyAlert } from "@/features/notifications/LocalNotificationService"

export const MapPage: React.FC = () => {
  const { t } = useTranslation()
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [filter, setFilter] = useState<string>("all")
  const [loading, setLoading] = useState(true)
  const [syncStatus, setSyncStatus] = useState<'online' | 'offline' | 'syncing' | 'pending' | 'error'>('offline')
  const [pendingCount, setPendingCount] = useState(0)
  const [selectedAlert, setSelectedAlert] = useState<EmergencyAlert | null>(null)
  const [showAlertModal, setShowAlertModal] = useState(false)
  const [broadcastMessage, setBroadcastMessage] = useState<string | null>(null)

  const notificationServiceRef = useRef(LocalNotificationService)

  const handleBroadcastClick = () => {
    LocalNotificationService.simulateEmergencyBroadcast()
    setBroadcastMessage("Broadcast simulado! Revisa el panel de alertas a la derecha.")
    setTimeout(() => setBroadcastMessage(null), 3000)
  }

  const handleAlertClick = (alert: EmergencyAlert) => {
    // Close the chat if it's open
    const chatPanel = document.querySelector('.chat-panel-container')
    if (chatPanel && chatPanel instanceof HTMLElement) {
      chatPanel.style.display = 'none'
    }
    setSelectedAlert(alert)
    setShowAlertModal(true)
  }

  console.log('MapPage rendered', { incidents, filter, loading })

  // Load incidents from IndexedDB
  useEffect(() => {
    openDatabase()
      .then(() => {
        db.incidents.toArray().then((data: Incident[]) => {
          setIncidents(data)
          setLoading(false)
        })
      })
      .catch((error: Error) => {
        console.error("Failed to initialize database:", error)
        setLoading(false)
      })
  }, [])

  // Check connectivity status
  useEffect(() => {
    const updateStatus = () => {
      const newStatus: 'online' | 'offline' = navigator.onLine ? 'online' : 'offline'
      setSyncStatus(newStatus)
    }

    updateStatus()
    window.addEventListener('online', updateStatus)
    window.addEventListener('offline', updateStatus)

    return () => {
      window.removeEventListener('online', updateStatus)
      window.removeEventListener('offline', updateStatus)
    }
  }, [])

  // Check for pending sync operations
  useEffect(() => {
    const checkPendingSyncs = async () => {
      const pending = await db.syncQueue.where({ status: 'pending' }).count()
      const syncing = await db.syncQueue.where({ status: 'syncing' }).count()
      const failed = await db.syncQueue.where({ status: 'failed' }).count()
      setPendingCount(pending + syncing + failed)
    }

    checkPendingSyncs()
    const interval = setInterval(checkPendingSyncs, 5000)
    return () => clearInterval(interval)
  }, [])

  // Filter incidents based on selected filter
  const filteredIncidents = incidents.filter((incident) => {
    if (filter === "all") return true
    if (filter === "critical") return incident.priority === "critical"
    if (filter === "high") return incident.priority === "high"
    if (filter === "medium") return incident.priority === "medium"
    if (filter === "low") return incident.priority === "low"
    return true
  })

  // Count incidents by filter
  const getFilteredCount = (filterType: string) => {
    if (filterType === "all") return incidents.length
    return incidents.filter((incident) => {
      if (filterType === "critical") return incident.priority === "critical"
      if (filterType === "high") return incident.priority === "high"
      if (filterType === "medium") return incident.priority === "medium"
      if (filterType === "low") return incident.priority === "low"
      return true
    }).length
  }

  const handleIncidentClick = (incident: Incident) => {
    console.log("Incident clicked:", incident)
    // In a real app, this would open a modal with incident details
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-400 mb-2"></div>
          <p className="text-gray-400">{t('map.loading')}</p>
        </div>
      </div>
    )
  }

  // Filter buttons configuration
  const filterButtons = [
    { id: "all", label: t('map.all') },
    { id: "critical", label: t('map.critical') },
    { id: "high", label: t('map.high') },
    { id: "medium", label: t('map.medium') },
    { id: "low", label: t('map.low') },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Map Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">{t('map.title')}</h1>
          <p className="text-gray-400 text-sm">
            {t('dashboard.welcome')}
          </p>
        </div>
        
        <div className="flex flex-wrap gap-2 items-center">
          {/* Active Filter Indicator */}
          <div className="bg-gray-700 px-3 py-1.5 rounded-lg flex items-center gap-2 mr-2">
            <span className="text-sm text-gray-400">{t('navigation.map')}:</span>
            <span className={`font-semibold ${
              filter === "all" ? "text-cyan-400" :
              filter === "critical" ? "text-red-400" :
              filter === "high" ? "text-orange-400" :
              filter === "medium" ? "text-yellow-400" :
              "text-green-400"
            }`}>
              {filter === "all" ? t('map.all') :
               filter === "critical" ? t('map.critical') :
               filter === "high" ? t('map.high') :
               filter === "medium" ? t('map.medium') :
               t('map.low')}
            </span>
            <span className="bg-gray-600 text-white text-xs px-2 py-0.5 rounded-full">
              {filteredIncidents.length}
            </span>
          </div>

          {/* Filter Buttons */}
          {filterButtons.map((btn) => (
            <button
              key={btn.id}
              onClick={() => setFilter(btn.id)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-gray-900 ${
                filter === btn.id
                  ? btn.id === "critical" ? "bg-red-600 text-white" :
                    btn.id === "high" ? "bg-orange-600 text-white" :
                    btn.id === "medium" ? "bg-yellow-600 text-white" :
                    btn.id === "low" ? "bg-green-600 text-white" :
                    "bg-primary-600 text-white"
                  : "bg-gray-700 text-gray-300 hover:bg-gray-600"
              }`}
              aria-pressed={filter === btn.id}
            >
              {btn.label} ({getFilteredCount(btn.id)})
            </button>
          ))}
        </div>
      </div>

      {/* Map Container */}
      <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden h-[600px] relative">
        {filteredIncidents.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <svg className="w-16 h-16 text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 2010l6-6m-6 6V8a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2H7a2 2 0 01-2-2v-5" />
            </svg>
            <h3 className="text-xl font-semibold text-gray-300 mb-2">
              {filter === "all" ? t('map.all') : `No ${filter} incidents`}
            </h3>
            <p className="text-gray-400 max-w-md">
              {filter === "all" 
                ? "No incidents have been reported yet. Be the first to report an emergency incident."
                : `No ${filter} priority incidents have been reported.`}
            </p>
          </div>
        ) : (
          <MapComponent 
            incidents={filteredIncidents} 
            onIncidentClick={handleIncidentClick}
          />
        )}

        {/* Emergency Broadcast Button */}
        <div className="absolute top-4 right-4 z-20">
          <button
            onClick={() => {
              LocalNotificationService.simulateEmergencyBroadcast()
              alert("Broadcast simulado! Revisa el panel de alertas a la derecha.")
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 transition-all"
            title="Simular broadcast de emergencia de dispositivos cercanos"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span className="font-medium">📡 Broadcast Emergencia</span>
          </button>
        </div>

        {/* Notification Badge */}
        <div className="absolute top-4 right-4 z-20 flex flex-col items-end pointer-events-none">
          <div className="bg-gray-800/90 backdrop-blur px-3 py-1.5 rounded-lg border border-gray-700">
            <span className="text-xs text-gray-400">📡 Comunicación P2P</span>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 bg-gray-800 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-gray-300 mb-3">{t('map.legend')}</h3>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-red-500 border-2 border-red-700"></div>
            <span className="text-sm text-gray-400">{t('map.critical')}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-orange-500 border-2 border-orange-700"></div>
            <span className="text-sm text-gray-400">{t('map.high')}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-yellow-500 border-2 border-yellow-700"></div>
            <span className="text-sm text-gray-400">{t('map.medium')}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-green-500 border-2 border-green-700"></div>
            <span className="text-sm text-gray-400">{t('map.low')}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
