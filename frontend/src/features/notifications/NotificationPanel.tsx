import React, { useState } from 'react'
import { AlertTriangle, X, Flame, AlertCircle, Droplet, ShieldAlert, Bell, WifiOff, Wifi, Activity } from 'lucide-react'
import { Button } from '@/lib/components/ui/button'
import { Badge } from '@/lib/components/ui/badge'
import { LocalNotificationService } from './LocalNotificationService'
import type { EmergencyAlert } from './LocalNotificationService'

interface NotificationPanelProps {
  onAlertClick: (alert: EmergencyAlert) => void
}

export function NotificationPanel({ onAlertClick }: NotificationPanelProps) {
  const [alerts, setAlerts] = useState<EmergencyAlert[]>(LocalNotificationService.getAlerts())
  const [unreadCount, setUnreadCount] = useState(LocalNotificationService.getUnreadCount())
  const [showSimulate, setShowSimulate] = useState(false)

  const updateAlerts = () => {
    setAlerts(LocalNotificationService.getAlerts())
    setUnreadCount(LocalNotificationService.getUnreadCount())
  }

  // Auto-refresh alerts periodically
  React.useEffect(() => {
    const interval = setInterval(updateAlerts, 5000)
    return () => clearInterval(interval)
  }, [])

  const handleSimulateBroadcast = () => {
    LocalNotificationService.simulateEmergencyBroadcast()
    updateAlerts()
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'fire': return <Flame className="w-4 h-4" />
      case 'flood': return <Droplet className="w-4 h-4" />
      case 'medical': return <AlertCircle className="w-4 h-4" />
      case 'security': return <ShieldAlert className="w-4 h-4" />
      default: return <AlertTriangle className="w-4 h-4" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-500 text-white'
      case 'high': return 'bg-orange-500 text-white'
      case 'medium': return 'bg-yellow-500 text-black'
      default: return 'bg-green-500 text-white'
    }
  }

  return (
    <div className="fixed right-4 bottom-4 z-40 w-80">
      {/* Header */}
      <div className="bg-gray-800 border border-gray-700 rounded-t-xl p-3 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-gray-300" />
            <span className="font-semibold text-gray-200">Alertas Emergencia</span>
            {unreadCount > 0 && (
              <Badge variant="warning" className="ml-2">
                {unreadCount} nueva{unreadCount > 1 ? 's' : ''}
              </Badge>
            )}
          </div>
          <button 
            onClick={handleSimulateBroadcast}
            className="p-1.5 bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
            title="Simular broadcast de emergencia"
          >
            <WifiOff className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Alerts List */}
      <div className="bg-gray-800 border border-gray-700 rounded-b-xl max-h-[400px] overflow-y-auto shadow-lg">
        {alerts.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No hay alertas pendientes</p>
            <p className="text-xs mt-1">Simula una emergencia para ver cómo funciona</p>
          </div>
        ) : (
          alerts.map((alert) => (
            <div 
              key={alert.id}
              onClick={() => onAlertClick(alert)}
              className={`p-3 border-b border-gray-700 cursor-pointer hover:bg-gray-700/50 transition-colors ${!alert.read ? 'bg-gray-800/80' : ''}`}
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  <div className={`p-1 rounded-full ${getPriorityColor(alert.priority)}`}>
                    {getIcon(alert.type)}
                  </div>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
                    alert.read ? 'bg-gray-600 text-gray-300' : 'bg-blue-600 text-white'
                  }`}>
                    {alert.read ? 'Vista' : 'NUEVA'}
                  </span>
                </div>
                <span className="text-xs text-gray-500">
                  {new Date(alert.timestamp).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <h4 className="text-sm font-semibold text-gray-200 mb-1">{alert.title}</h4>
              <p className="text-xs text-gray-400 line-clamp-2">{alert.message}</p>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="bg-gray-800 border-x border-b border-gray-700 rounded-b-xl p-3 text-center">
        <button 
          onClick={() => {
            LocalNotificationService.clearAlerts()
            updateAlerts()
          }}
          className="text-xs text-gray-400 hover:text-red-400 transition-colors"
        >
          Limpiar todas las alertas
        </button>
      </div>
    </div>
  )
}
