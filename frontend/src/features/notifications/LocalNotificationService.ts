// Local Notification Service for Emergency Alerts
// Works offline - no backend required

export interface EmergencyAlert {
  id: string
  type: 'fire' | 'flood' | 'earthquake' | 'medical' | 'security' | 'other'
  title: string
  message: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  location?: {
    lat: number
    lng: number
    address?: string
  }
  timestamp: string
  source: 'user' | 'system' | 'ai'
  read: boolean
}

interface NotificationService {
  alerts: EmergencyAlert[]
  addAlert: (alert: Omit<EmergencyAlert, 'id' | 'timestamp' | 'read'>) => string
  getAlerts: () => EmergencyAlert[]
  markAsRead: (alertId: string) => void
  clearAlerts: () => void
  getUnreadCount: () => number
  simulateEmergencyBroadcast: () => void
}

class NotificationServiceImpl implements NotificationService {
  private storageKey = 'necrolink_alerts'

  constructor() {
    const stored = localStorage.getItem(this.storageKey)
    if (!stored) {
      this.alerts = [
        {
          id: 'system-1',
          type: 'fire',
          title: 'Simulación de Emergencia',
          message: 'Esta es una alerta de demostración del sistema. En un hackathon, esto simularía alertas de emergencia recibidas de otros dispositivos cercanos.',
          priority: 'critical',
          timestamp: new Date().toISOString(),
          source: 'system',
          read: false
        }
      ]
      this.save()
    }
  }

  alerts: EmergencyAlert[] = []

  private save() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.alerts))
  }

  addAlert(alertData: Omit<EmergencyAlert, 'id' | 'timestamp' | 'read'>): string {
    const alert: EmergencyAlert = {
      ...alertData,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      read: false
    }
    this.alerts.unshift(alert)
    this.save()
    this.playAlertSound()
    return alert.id
  }

  getAlerts(): EmergencyAlert[] {
    return this.alerts
  }

  markAsRead(alertId: string): void {
    const alert = this.alerts.find(a => a.id === alertId)
    if (alert) {
      alert.read = true
      this.save()
    }
  }

  clearAlerts(): void {
    this.alerts = []
    this.save()
  }

  getUnreadCount(): number {
    return this.alerts.filter(a => !a.read).length
  }

  private playAlertSound(): void {
    // Play a simple beep using Web Audio API
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.frequency.value = 800
      gainNode.gain.value = 0.1

      oscillator.start()
      setTimeout(() => {
        oscillator.stop()
      }, 500)
    } catch (e) {
      console.log('Audio not supported or blocked')
    }
  }

  // Simulate receiving alerts from nearby devices (Bluetooth/Wi-Fi Direct simulation)
  simulateEmergencyBroadcast(): void {
    const emergencyTypes = [
      { type: 'fire', title: '🔥 Incendio Reportado', message: 'Se ha detectado humo en la zona norte. Por favor evite esa área.' },
      { type: 'medical', title: '🏥 Emergencia Médica', message: 'Persona desmayada en plaza central. Se requiere ayuda.' },
      { type: 'security', title: '🛡️ Alerta de Seguridad', message: 'Actividad sospechosa reportada en el vecindario.' },
      { type: 'flood', title: '🌊 Inundación', message: 'Nivel del agua elevado en el río cercano. Precaución.' }
    ]

    const randomAlert = emergencyTypes[Math.floor(Math.random() * emergencyTypes.length)]

    this.addAlert({
      type: randomAlert.type as any,
      title: randomAlert.title,
      message: randomAlert.message,
      priority: 'high',
      source: 'system'
    })
  }
}

export const LocalNotificationService = new NotificationServiceImpl()
