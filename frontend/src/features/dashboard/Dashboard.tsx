import React, { useState, useEffect } from 'react'
import { 
  CheckCircle,
  RefreshCw, 
  Wifi, 
  WifiOff,
  Trophy,
  Star,
  BadgeCheck,
  Flame,
  Bell,
  AlertCircle
} from 'lucide-react'
import { useTranslation } from '@/lib/i18n/context'
import { Badge } from '@/lib/components/ui/badge'
import { LocalNotificationService } from '@/features/notifications/LocalNotificationService'
import { db, openDatabase } from '@/offline/db/database'
import { DashboardHeader } from './DashboardHeader'
import { ResetDatabaseButton } from './ResetDatabaseButton'
import { useNavigate } from 'react-router-dom'

interface SyncStatus {
  status: 'online' | 'offline' | 'syncing' | 'pending' | 'error'
  pendingCount: number
}

export function Dashboard({ 
  setShowForm 
}: { 
  setShowForm?: (show: boolean) => void
}) {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({ status: 'offline', pendingCount: 0 })
  const [incidentCount, setIncidentCount] = useState(0)
  const [criticalCount, setCriticalCount] = useState(0)
  const [confirmedCount, setConfirmedCount] = useState(0)
  const [unreadAlerts, setUnreadAlerts] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    openDatabase()
      .then(() => {
        db.incidents.count().then((count: number) => setIncidentCount(count))
        db.incidents.where({ priority: 'critical' }).count().then((count: number) => setCriticalCount(count))
        db.incidents.where({ status: 'confirmed' }).count().then((count: number) => setConfirmedCount(count))
        checkPendingSyncs()
        setLoading(false)
      })
      .catch((error: Error) => {
        console.error('Failed to initialize database:', error)
        setLoading(false)
      })

    // Listen for online/offline events
    const updateStatus = () => {
      const newStatus: SyncStatus['status'] = navigator.onLine ? 'online' : 'offline'
      setSyncStatus(prev => ({ ...prev, status: newStatus }))
      if (newStatus === 'online') {
        syncPendingChanges()
      }
    }

    window.addEventListener('online', updateStatus)
    window.addEventListener('offline', updateStatus)
    updateStatus()

    return () => {
      window.removeEventListener('online', updateStatus)
      window.removeEventListener('offline', updateStatus)
    }
  }, [])

  const checkPendingSyncs = async () => {
    const pending = await db.syncQueue.where({ status: 'pending' }).count()
    const syncing = await db.syncQueue.where({ status: 'syncing' }).count()
    const failed = await db.syncQueue.where({ status: 'failed' }).count()
    setSyncStatus(prev => ({ ...prev, pendingCount: pending + syncing + failed }))
  }

  const syncPendingChanges = async () => {
    setSyncStatus(prev => ({ ...prev, status: 'syncing' }))
    
    const pendingOps = await db.syncQueue.where({ status: 'pending' }).toArray()
    
    if (pendingOps.length > 0) {
      await db.syncQueue.bulkUpdate(
        pendingOps.map((op: any) => ({
          key: op.id,
          changes: { status: 'syncing' }
        }))
      )

      // Simulate sync (no backend yet)
      await db.syncQueue.bulkUpdate(
        pendingOps.map((op: any) => ({
          key: op.id,
          changes: { status: 'synced', synced_at: new Date().toISOString() }
        }))
      )
    }

    checkPendingSyncs()
    setSyncStatus(prev => ({ ...prev, status: navigator.onLine ? 'online' : 'offline' }))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-400 mb-2"></div>
          <p className="text-gray-400">{t('map.loading')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <DashboardHeader 
        syncStatus={syncStatus.status}
        pendingCount={syncStatus.pendingCount}
        incidentCount={incidentCount}
        criticalCount={criticalCount}
        confirmedCount={confirmedCount}
        setShowForm={setShowForm!}
      />

      {/* Gamification Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-amber-900/20 to-amber-900/10 border border-amber-700/50 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <Trophy className="w-6 h-6 text-amber-500" />
            <h3 className="text-lg font-semibold text-amber-400">Nivel</h3>
          </div>
          <div className="text-3xl font-bold text-white">2</div>
          <div className="text-sm text-gray-400 mt-1">Explorador de Emergencias</div>
          <div className="mt-3 w-full bg-amber-900/30 rounded-full h-2">
            <div className="bg-amber-500 h-2 rounded-full" style={{ width: '65%' }}></div>
          </div>
          <div className="text-xs text-gray-500 mt-1">35% para nivel 3</div>
        </div>

        <div className="bg-gradient-to-br from-blue-900/20 to-blue-900/10 border border-blue-700/50 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <BadgeCheck className="w-6 h-6 text-blue-500" />
            <h3 className="text-lg font-semibold text-blue-400">Verificaciones</h3>
          </div>
          <div className="text-3xl font-bold text-white">{confirmedCount}</div>
          <div className="text-sm text-gray-400 mt-1">Incidentes confirmados</div>
          <div className="mt-3 w-full bg-blue-900/30 rounded-full h-2">
            <div className="bg-blue-500 h-2 rounded-full" style={{ width: '40%' }}></div>
          </div>
          <div className="text-xs text-gray-500 mt-1">Meta: 10 confirmaciones</div>
        </div>

        <div className="bg-gradient-to-br from-red-900/20 to-red-900/10 border border-red-700/50 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <Flame className="w-6 h-6 text-red-500" />
            <h3 className="text-lg font-semibold text-red-400">Racha</h3>
          </div>
          <div className="text-3xl font-bold text-white">5</div>
          <div className="text-sm text-gray-400 mt-1">Días reportando</div>
          <div className="mt-3 w-full bg-red-900/30 rounded-full h-2">
            <div className="bg-red-500 h-2 rounded-full" style={{ width: '75%' }}></div>
          </div>
          <div className="text-xs text-gray-500 mt-1">Meta: 7 días seguidos</div>
        </div>

        <div className="bg-gradient-to-br from-purple-900/20 to-purple-900/10 border border-purple-700/50 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <Star className="w-6 h-6 text-purple-500" />
            <h3 className="text-lg font-semibold text-purple-400">Puntos</h3>
          </div>
          <div className="text-3xl font-bold text-white">{incidentCount * 10 + confirmedCount * 25}</div>
          <div className="text-sm text-gray-400 mt-1">Puntos de comunidad</div>
          <div className="mt-3 w-full bg-purple-900/30 rounded-full h-2">
            <div className="bg-purple-500 h-2 rounded-full" style={{ width: '55%' }}></div>
          </div>
          <div className="text-xs text-gray-500 mt-1">Meta: 500 puntos</div>
        </div>
      </div>

      {/* Recent Activity Section */}
      <div className="mt-8 bg-gray-800 rounded-xl p-6">
        <h3 className="text-xl font-semibold text-gray-100 mb-4">Tu Impacto Reciente</h3>
        <div className="space-y-3">
          <div className="flex items-center gap-4 p-3 bg-gray-700/30 rounded-lg">
            <div className="p-2 bg-green-500/20 rounded-full">
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
            <div className="flex-1">
              <div className="text-sm text-gray-300">Incidente reportado</div>
              <div className="text-xs text-gray-500">Hace 15 minutos</div>
            </div>
            <span className="text-xs text-gray-400 bg-gray-800 px-2 py-1 rounded">+10 pts</span>
          </div>
          <div className="flex items-center gap-4 p-3 bg-gray-700/30 rounded-lg">
            <div className="p-2 bg-amber-500/20 rounded-full">
              <Trophy className="w-5 h-5 text-amber-500" />
            </div>
            <div className="flex-1">
              <div className="text-sm text-gray-300">Nuevo nivel alcanzado</div>
              <div className="text-xs text-gray-500">Ayer</div>
            </div>
            <span className="text-xs text-gray-400 bg-gray-800 px-2 py-1 rounded">+50 pts</span>
          </div>
        </div>
      </div>

      {/* Admin Section */}
      <div className="mt-8 pt-6 border-t border-gray-700">
        <ResetDatabaseButton />
      </div>
    </div>
  )
}

export function DashboardView({ 
  setShowForm 
}: { 
  setShowForm?: (show: boolean) => void
}) {
  const { t } = useTranslation()

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Dashboard setShowForm={setShowForm} />
      
      {/* Emergency Broadcast Simulation Button */}
      <div className="fixed bottom-4 right-4 z-50">
        <button
          onClick={() => {
            LocalNotificationService.simulateEmergencyBroadcast()
            alert("Broadcast simulado! Revisa el panel de alertas.")
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 transition-all animate-pulse"
          title="Simular broadcast de emergencia de dispositivos cercanos"
        >
          <Bell className="w-5 h-5" />
          <span className="font-medium">📡 Broadcast Emergencia</span>
        </button>
      </div>
    </div>
  )
}
