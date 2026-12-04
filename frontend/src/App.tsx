import React, { useState, useEffect } from "react"
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom"
import { IncidentForm } from "./features/incidents/IncidentForm"
import { db, openDatabase } from "./offline/db/database"
import { ReportService } from "./services/sync/reportService"
import { MapPage } from "./features/map/MapPage"
import { DashboardView } from "./features/dashboard/Dashboard"
import { AuthPage } from "./features/auth/AuthPage"
import { apiClient } from "./services/api/client"
import { seedIncidents } from "./offline/seed"
import { AuthProvider, useAuth } from "./contexts/AuthContext"
import { PersistentNavigation } from "./features/navigation/PersistentNavigation"
import type { Coordinates } from "./offline/db/database"

// Sync status types
type SyncStatus = "online" | "offline" | "syncing" | "pending" | "error"

// Sync result type
interface SyncResult {
  success: number
  failed: number
}

// User session state
interface UserSession {
  id: string
  email: string
  role: "citizen" | "volunteer" | "coordinator" | "administrator"
  accessToken?: string
  refreshToken?: string
}

// Protected route component using context
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-400 mb-2"></div>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

function AppContent() {
  const { user, loading: authLoading, setUser } = useAuth()
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("offline")
  const [showForm, setShowForm] = useState(false)
  const [incidentCount, setIncidentCount] = useState(0)
  const [pendingSyncCount, setPendingSyncCount] = useState(0)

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

  // Initialize database on mount
  useEffect(() => {
    openDatabase()
      .then(() => {
        db.incidents.count().then((count) => setIncidentCount(count))
        // Seed incidents (force=true to overwrite existing data)
        seedIncidents(true).catch((error) => console.error("Failed to seed incidents:", error))
        checkPendingSyncs()
      })
      .catch((error) => console.error("Failed to initialize database:", error))
  }, [])

  // Check for pending sync operations
  const checkPendingSyncs = async () => {
    const syncStatus = await new ReportService(db).getSyncStatus()
    setPendingSyncCount(syncStatus.pending + syncStatus.syncing + syncStatus.failed)
  }

  // Sync pending changes
  const syncPendingChanges = async () => {
    setSyncStatus("syncing")
    
    const reportService = new ReportService(db)
    const syncResult = await reportService.syncPendingOperations()
    
    if (syncResult.success > 0 || syncResult.failed > 0) {
      checkPendingSyncs()
    }
    
    setSyncStatus(navigator.onLine ? "online" : "offline")
  }

  const handleIncidentSubmit = async (data: any) => {
    if (!user) {
      // Create a temporary user session for demo
      const temporaryUser: UserSession = {
        id: crypto.randomUUID(),
        email: `citizen-${Date.now()}@example.com`,
        role: "citizen",
      }
      localStorage.setItem("necrolink_user", JSON.stringify(temporaryUser))
      setUser(temporaryUser)
    }

    // Report the incident
    const reportService = new ReportService(db)
    try {
      await reportService.createIncident(user!.id, data)
      setIncidentCount((prev) => prev + 1)
      
      // Check sync status after reporting
      checkPendingSyncs()
      
      console.log('Incident reported successfully:', data)
    } catch (error) {
      console.error("Failed to report incident:", error)
    }
  }

  const handleLogout = () => {
    apiClient.logout()
    setUser(null)
    window.location.href = '/login'
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage />} />
        
        {/* Protected routes with persistent navigation */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <PersistentNavigation 
                syncStatus={syncStatus} 
                pendingCount={pendingSyncCount}
                onReportIncident={() => setShowForm(true)}
                onSync={syncPendingChanges}
              >
                <DashboardView />
              </PersistentNavigation>
            </ProtectedRoute>
          }
        />
        <Route
          path="/map"
          element={
            <ProtectedRoute>
              <PersistentNavigation 
                syncStatus={syncStatus} 
                pendingCount={pendingSyncCount}
                onReportIncident={() => setShowForm(true)}
                onSync={syncPendingChanges}
              >
                <MapPage />
              </PersistentNavigation>
            </ProtectedRoute>
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <PersistentNavigation 
                syncStatus={syncStatus} 
                pendingCount={pendingSyncCount}
                onReportIncident={() => setShowForm(true)}
                onSync={syncPendingChanges}
              >
                <DashboardView />
              </PersistentNavigation>
            </ProtectedRoute>
          }
        />
        
      </Routes>

      {/* Incident Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-auto">
            <div className="flex justify-between items-center p-4 border-b border-gray-700">
              <h2 className="text-xl font-bold">Reportar Incidente de Emergencia</h2>
              <button
                onClick={() => setShowForm(false)}
                className="text-gray-400 hover:text-white"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6">
              <IncidentForm onSubmit={handleIncidentSubmit} onCancel={() => setShowForm(false)} />
            </div>
          </div>
        </div>
      )}
    </BrowserRouter>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
