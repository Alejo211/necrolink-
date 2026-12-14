// Bluetooth Chat Service for P2P Communication
// Uses WebBluetooth API for local device discovery and chat

export interface ChatMessage {
  id: string
  sender: string
  receiver?: string
  content: string
  timestamp: string
  type: 'text' | 'alert' | 'ai'
  read: boolean
  fromBluetooth?: boolean
}

export interface BluetoothDevice {
  id: string
  name: string
  connected: boolean
  lastSeen: string
}

export interface ChatService {
  devices: BluetoothDevice[]
  messages: ChatMessage[]
  currentDevice: BluetoothDevice | null
  sendMessage: (deviceId: string, content: string) => Promise<boolean>
  broadcastMessage: (content: string) => Promise<boolean>
  connectToDevice: (device: BluetoothDevice) => Promise<boolean>
  disconnectDevice: () => void
  discoverDevices: () => Promise<void>
  getUnreadCount: () => number
}

class BluetoothChatServiceImpl implements ChatService {
  private storageKey = 'necrolink_chat'
  private devicesKey = 'necrolink_bluetooth_devices'

  devices: BluetoothDevice[] = []
  messages: ChatMessage[] = []
  currentDevice: BluetoothDevice | null = null

  constructor() {
    this.loadFromStorage()
  }

  private loadFromStorage() {
    const storedDevices = localStorage.getItem(this.devicesKey)
    const storedMessages = localStorage.getItem(this.storageKey)
    if (storedDevices) this.devices = JSON.parse(storedDevices)
    if (storedMessages) this.messages = JSON.parse(storedMessages)
  }

  private saveToStorage() {
    localStorage.setItem(this.devicesKey, JSON.stringify(this.devices))
    localStorage.setItem(this.storageKey, JSON.stringify(this.messages))
  }

  async discoverDevices(): Promise<void> {
    try {
      if (!('bluetooth' in navigator)) {
        console.warn('Bluetooth not supported in this browser')
        return
      }

      // Request Bluetooth access
      const devices = await (navigator as any).bluetooth.requestDevice({
        filters: [
          { services: ['battery_service'] },
          { services: ['heart_rate'] },
          { namePrefix: 'NECROLINK' }
        ]
      })

      const newDevice: BluetoothDevice = {
        id: devices.id,
        name: devices.name || 'Unknown Device',
        connected: true,
        lastSeen: new Date().toISOString()
      }

      // Add to devices list if not exists
      if (!this.devices.find(d => d.id === newDevice.id)) {
        this.devices.push(newDevice)
        this.saveToStorage()
      }

      this.currentDevice = newDevice
    } catch (error) {
      console.error('Bluetooth device discovery failed:', error)
    }
  }

  async connectToDevice(device: BluetoothDevice): Promise<boolean> {
    try {
      if (!('bluetooth' in navigator)) {
        return false
      }

      this.currentDevice = device
      return true
    } catch (error) {
      console.error('Connection failed:', error)
      return false
    }
  }

  disconnectDevice(): void {
    this.currentDevice = null
  }

  async sendMessage(deviceId: string, content: string): Promise<boolean> {
    const message: ChatMessage = {
      id: crypto.randomUUID(),
      sender: 'user',
      receiver: deviceId,
      content,
      timestamp: new Date().toISOString(),
      type: 'text',
      read: false
    }

    this.messages.push(message)
    this.saveToStorage()
    return true
  }

  async broadcastMessage(content: string): Promise<boolean> {
    const message: ChatMessage = {
      id: crypto.randomUUID(),
      sender: 'user',
      content,
      timestamp: new Date().toISOString(),
      type: 'alert',
      read: false
    }

    this.messages.push(message)
    this.saveToStorage()

    // Simulate broadcasting to nearby devices
    console.log('Broadcasting to nearby devices:', content)
    return true
  }

  receiveMessage(messageData: Omit<ChatMessage, 'id' | 'timestamp' | 'read'>): void {
    const message: ChatMessage = {
      ...messageData,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      read: false
    }
    this.messages.push(message)
    this.saveToStorage()
  }

  getUnreadCount(): number {
    return this.messages.filter(m => !m.read).length
  }

  getMessages(): ChatMessage[] {
    return this.messages
  }
}

export const BluetoothChatService = new BluetoothChatServiceImpl()
