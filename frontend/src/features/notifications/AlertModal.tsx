import React, { useEffect } from 'react'
import { X, AlertTriangle, Flame, AlertCircle, Droplet, ShieldAlert, Info, CheckCircle } from 'lucide-react'
import { Button } from '@/lib/components/ui/button'
import { LocalNotificationService } from './LocalNotificationService'
import type { EmergencyAlert } from './LocalNotificationService'

interface AlertModalProps {
  alert: any
  onClose: () => void
  onMarkRead: (id: string) => void
}

export function AlertModal({ alert, onClose, onMarkRead }: AlertModalProps) {
  const getIcon = () => {
    switch (alert.type) {
      case 'fire': return <Flame className="w-12 h-12 text-red-500" />
      case 'flood': return <Droplet className="w-12 h-12 text-blue-500" />
      case 'medical': return <AlertCircle className="w-12 h-12 text-green-500" />
      case 'security': return <ShieldAlert className="w-12 h-12 text-gray-500" />
      case 'earthquake': return <AlertTriangle className="w-12 h-12 text-orange-500" />
      default: return <Info className="w-12 h-12 text-purple-500" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-900/30 border-red-700 text-red-400'
      case 'high': return 'bg-orange-900/30 border-orange-700 text-orange-400'
      case 'medium': return 'bg-yellow-900/30 border-yellow-700 text-yellow-400'
      default: return 'bg-green-900/30 border-green-700 text-green-400'
    }
  }

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'system': return <span className="text-blue-400">🤖 IA Local</span>
      case 'user': return <span className="text-green-400">👤 Ciudadano</span>
      default: return <span className="text-gray-400">💻 Sistema</span>
    }
  }

  useEffect(() => {
    onMarkRead(alert.id)
  }, [alert.id, onMarkRead])

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
        {/* Header */}
        <div className="bg-gray-800 p-4 border-b border-gray-700 flex justify-between items-center">
          <div className="flex items-center gap-3">
            {getIcon()}
            <div>
              <h3 className="text-xl font-bold text-white">{alert.title}</h3>
              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold ${getPriorityColor(alert.priority)}`}>
                <span>
                  {alert.priority === 'critical' && '⚠️ CRÍTICO'}
                  {alert.priority === 'high' && '🔴 ALTO'}
                  {alert.priority === 'medium' && '🟡 MEDIO'}
                  {alert.priority === 'low' && '🟢 BAJO'}
                </span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <div>
            <p className="text-gray-300 text-lg leading-relaxed">{alert.message}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-800/50 p-3 rounded-lg">
              <span className="text-xs text-gray-500 block mb-1">Origen</span>
              <div className="flex items-center gap-2">
                {getSourceIcon(alert.source)}
              </div>
            </div>
            <div className="bg-gray-800/50 p-3 rounded-lg">
              <span className="text-xs text-gray-500 block mb-1">Hora</span>
              <span className="text-sm text-gray-300">
                {new Date(alert.timestamp).toLocaleString('es-ES', {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>
          </div>

          {alert.location && (
            <div className="bg-blue-900/20 border border-blue-700/50 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-2 bg-blue-500/20 rounded-lg">
                  <span className="text-blue-400 text-sm font-semibold">📍</span>
                </div>
                <span className="text-sm text-gray-300 font-medium">Ubicación</span>
              </div>
              <p className="text-xs text-gray-400">{alert.location.address || 'Lat: ' + alert.location.lat + ', Lng: ' + alert.location.lng}</p>
            </div>
          )}

          {alert.type === 'fire' && (
            <div className="bg-red-900/20 border border-red-700/50 p-4 rounded-lg">
              <h4 className="text-red-400 font-semibold mb-2">🔥 Recomendaciones de Emergencia</h4>
              <ul className="space-y-1 text-sm text-gray-300">
                <li>• Mantén la calma y evacúa inmediatamente</li>
                <li>• No uses ascensores</li>
                <li>• Cierra puertas detrás de ti</li>
                <li>• Dirígete a la zona de reunión designada</li>
              </ul>
            </div>
          )}

          {alert.type === 'medical' && (
            <div className="bg-green-900/20 border border-green-700/50 p-4 rounded-lg">
              <h4 className="text-green-400 font-semibold mb-2">🏥 Primeros Auxilios</h4>
              <ul className="space-y-1 text-sm text-gray-300">
                <li>• Verifica si la persona responde</li>
                <li>• Llama a servicios de emergencia</li>
                <li>• No muevas a la persona si hay lesiones graves</li>
                <li>• Realiza RCP si es necesario y estás capacitado</li>
              </ul>
            </div>
          )}

          {alert.type === 'flood' && (
            <div className="bg-blue-900/20 border border-blue-700/50 p-4 rounded-lg">
              <h4 className="text-blue-400 font-semibold mb-2">🌊 Consejos de Inundación</h4>
              <ul className="space-y-1 text-sm text-gray-300">
                <li>• Mueve vehículos y objetos a zonas altas</li>
                <li>• No cruces agua en movimiento</li>
                <li>• Desconecta electrodomésticos</li>
                <li>• Sigue rutas de evacuación elevadas</li>
              </ul>
            </div>
          )}

          {alert.type === 'security' && (
            <div className="bg-gray-900/40 border border-gray-600/50 p-4 rounded-lg">
              <h4 className="text-gray-400 font-semibold mb-2">🛡️ Seguridad Personal</h4>
              <ul className="space-y-1 text-sm text-gray-300">
                <li>• Mantente en un lugar seguro</li>
                <li>• No investigues por tu cuenta</li>
                <li>• Reporta cualquier información relevante</li>
                <li>• Mantén tu teléfono cargado</li>
              </ul>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-800 p-4 border-t border-gray-700 flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
          <Button variant="primary">
            Reportar actualización
          </Button>
        </div>
      </div>
    </div>
  )
}