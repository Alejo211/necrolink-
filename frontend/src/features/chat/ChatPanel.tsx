import React, { useState, useRef, useEffect } from 'react'
import { MessageSquare, Send, WifiOff, Radio, Bot, X, Menu, Mic } from 'lucide-react'
import { Button } from '@/lib/components/ui/button'
import { Input } from '@/lib/components/ui/input'
import { BluetoothChatService, type ChatMessage } from './BluetoothChatService'
import { LocalAIAnalyzer } from '@/features/ai/LocalAIAnalyzer'

interface ChatPanelProps {
  onAlertClick: (message: ChatMessage) => void
}

export function ChatPanel({ onAlertClick }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isBluetoothConnected, setIsBluetoothConnected] = useState(false)
  const [showChat, setShowChat] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMessages(BluetoothChatService.getMessages())
    setIsBluetoothConnected(BluetoothChatService.currentDevice !== null)

    const interval = setInterval(() => {
      setMessages(BluetoothChatService.getMessages())
      setIsBluetoothConnected(BluetoothChatService.currentDevice !== null)
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const playNotificationSound = () => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()
      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)
      oscillator.frequency.value = 880
      gainNode.gain.value = 0.1
      oscillator.start()
      setTimeout(() => oscillator.stop(), 200)
    } catch (e) {
      console.log('Audio not supported')
    }
  }

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return

    playNotificationSound()

    if (isBluetoothConnected && BluetoothChatService.currentDevice) {
      await BluetoothChatService.sendMessage(
        BluetoothChatService.currentDevice.id,
        inputValue
      )
    } else {
      await BluetoothChatService.broadcastMessage(inputValue)
    }

    const analysis = await LocalAIAnalyzer.analyze(inputValue)

    BluetoothChatService.receiveMessage({
      sender: 'AI Assistant',
      content: `Analizando: ${analysis.category}. Prioridad: ${analysis.priority}. ${analysis.recommendations.join(' ')}`,
      type: 'ai'
    })

    setInputValue('')
  }

  const handleBluetoothDiscovery = async () => {
    await BluetoothChatService.discoverDevices()
    setIsBluetoothConnected(BluetoothChatService.currentDevice !== null)
  }

  return (
    <div className={`fixed right-4 bottom-4 z-50 w-96 flex flex-col ${showChat ? 'h-[600px]' : 'h-16'}`}>
      {/* Chat Header */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-800 border border-blue-700 rounded-t-xl p-3 shadow-lg flex justify-between items-center">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-blue-300" />
          <div>
            <span className="font-semibold text-white block">NECROLINK Chat</span>
            <span className="text-xs text-blue-200">P2P Local • {isBluetoothConnected ? 'Bluetooth' : 'Broadcast'}</span>
          </div>
        </div>
        <div className="flex gap-1">
          <button
            onClick={handleBluetoothDiscovery}
            className="p-1.5 bg-blue-700 hover:bg-blue-600 rounded-md transition-colors"
            title="Buscar dispositivos cercanos"
          >
            <Radio className="w-4 h-4 text-blue-200" />
          </button>
          <button onClick={() => setShowChat(!showChat)} className="p-1.5 text-blue-200 hover:text-white transition-colors">
            {showChat ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Chat Messages */}
      {showChat && (
        <>
          <div className="bg-gray-900 border-x border-gray-700 h-[420px] overflow-y-auto p-4 space-y-3">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 bg-blue-900/20 rounded-full flex items-center justify-center mb-4">
                  <MessageSquare className="w-8 h-8 text-blue-400" />
                </div>
                <p className="text-gray-400 font-medium">Chat P2P Offline</p>
                <p className="text-xs text-gray-500 mt-1 max-w-[200px]">
                  Envía mensajes a dispositivos cercanos con IA local
                </p>
              </div>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-3 rounded-2xl shadow-sm ${
                    msg.sender === 'user' 
                      ? 'bg-gradient-to-br from-blue-600 to-blue-500 text-white rounded-tr-none' 
                      : 'bg-gray-800 text-gray-100 rounded-tl-none'
                  }`}>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`text-xs font-medium ${
                        msg.sender === 'user' ? 'text-blue-200' : 'text-gray-400'
                      }`}>
                        {msg.sender === 'user' ? 'Tú' : msg.sender}
                      </span>
                      <span className="text-[10px] text-gray-500">
                        {new Date(msg.timestamp).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                    {msg.sender === 'AI Assistant' && (
                      <div className="mt-2 pt-2 border-t border-gray-600/50">
                        <div className="flex items-center gap-1 text-[10px] text-blue-400">
                          <Bot className="w-3 h-3" />
                          <span>IA Local Analizada</span>
                        </div>
                      </div>
                    )}
                    {msg.type === 'alert' && (
                      <span className="inline-block mt-2 px-2 py-0.5 bg-red-500/30 text-red-300 text-[10px] rounded-full border border-red-500/50">
                        🚨 Alerta de Emergencia
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input */}
          <div className="bg-gray-800 border-x border-b border-gray-700 rounded-b-xl p-3">
            <div className="flex gap-2 items-center">
              <div className="relative flex-1">
                <Input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Escribe un mensaje o usa el micrófono..."
                  className="w-full bg-gray-900 border-gray-700 text-white placeholder-gray-500 pr-10"
                />
                <button
                  onClick={() => setInputValue('')}
                  className="absolute right-2 top-2.5 text-gray-500 hover:text-gray-300"
                  title="Limpiar"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <Button
                onClick={handleSendMessage}
                className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white shadow-lg"
                disabled={!inputValue.trim()}
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex justify-between items-center mt-2 text-xs text-gray-500">
              <span>{messages.length} mensaje{messages.length !== 1 ? 's' : ''}</span>
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1">
                  <Bot className="w-3 h-3" />
                  <span>IA Local</span>
                </span>
                <span className="flex items-center gap-1">
                  <WifiOff className="w-3 h-3" />
                  <span>Offline</span>
                </span>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Mini Chat Button */}
      {!showChat && (
        <button
          onClick={() => setShowChat(true)}
          className="w-full bg-gradient-to-r from-blue-900 to-blue-800 border border-blue-700 rounded-b-xl p-3 text-center hover:from-blue-800 hover:to-blue-700 transition-all shadow-lg group"
        >
          <div className="flex items-center justify-center gap-2">
            <MessageSquare className="w-6 h-6 text-blue-300 group-hover:text-blue-200 transition-colors" />
            <div className="text-left">
              <span className="text-sm font-semibold text-white block">Chat P2P</span>
              {messages.length > 0 && (
                <span className="text-xs text-blue-300">{messages.length} mensajes</span>
              )}
            </div>
          </div>
        </button>
      )}
    </div>
  )
}
