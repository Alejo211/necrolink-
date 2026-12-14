import { useState, useRef, useEffect } from 'react'
import { MessageSquare, Send, WifiOff, Radio, Bot, X, Menu, Mic, Phone, Users } from 'lucide-react'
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

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return

    // Send message via Bluetooth
    if (isBluetoothConnected && BluetoothChatService.currentDevice) {
      await BluetoothChatService.sendMessage(
        BluetoothChatService.currentDevice.id,
        inputValue
      )
    } else {
      // Broadcast to nearby devices
      await BluetoothChatService.broadcastMessage(inputValue)
    }

    // Analyze with local AI
    const analysis = await LocalAIAnalyzer.analyze(inputValue)

    // Add AI response
    const aiResponse: ChatMessage = {
      id: crypto.randomUUID(),
      sender: 'AI Assistant',
      content: `Analizando: ${analysis.category}. Prioridad: ${analysis.priority}. ${analysis.recommendations.join(' ')}`,
      timestamp: new Date().toISOString(),
      type: 'ai',
      read: false
    }

    BluetoothChatService.receiveMessage({
      sender: 'AI Assistant',
      content: aiResponse.content,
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
      <div className="bg-gray-800 border border-gray-700 rounded-t-xl p-3 shadow-lg flex justify-between items-center">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-blue-400" />
          <span className="font-semibold text-gray-200">Chat P2P</span>
          <span className={`text-xs px-2 py-0.5 rounded-full ${isBluetoothConnected ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
            {isBluetoothConnected ? 'Bluetooth' : 'Broadcast'}
          </span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleBluetoothDiscovery}
            className="p-1.5 bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
            title="Buscar dispositivos cercanos"
          >
            <Radio className="w-4 h-4" />
          </button>
          <button onClick={() => setShowChat(!showChat)} className="p-1.5 text-gray-400 hover:text-white">
            {showChat ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Chat Messages (shown when expanded) */}
      {showChat && (
        <>
          <div className="bg-gray-800 border-x border-gray-700 h-[420px] overflow-y-auto p-4 space-y-3">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-gray-500">
                <MessageSquare className="w-12 h-12 mb-4 opacity-30" />
                <p>No hay mensajes aún</p>
                <p className="text-xs mt-2">Envía un mensaje o discovery devices via Bluetooth</p>
              </div>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-3 rounded-2xl ${
                    msg.sender === 'user' 
                      ? 'bg-blue-600 text-white rounded-tr-none' 
                      : 'bg-gray-700 text-gray-200 rounded-tl-none'
                  }`}>
                    <div className="text-xs text-gray-400 mb-1 flex justify-between">
                      <span>{msg.sender}</span>
                      <span>{new Date(msg.timestamp).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-sm">{msg.content}</p>
                    {msg.type === 'alert' && (
                      <span className="inline-block mt-2 px-2 py-1 bg-red-500/20 text-red-400 text-xs rounded">
                        🔴 Alerta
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
            <div className="flex gap-2">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Escribe un mensaje..."
                className="flex-1 bg-gray-900 border-gray-700 text-white placeholder-gray-500"
              />
              <Button
                onClick={handleSendMessage}
                className="bg-blue-600 hover:bg-blue-700"
                disabled={!inputValue.trim()}
              >
                <Send className="w-5 h-5" />
              </Button>
            </div>
            <div className="flex justify-between items-center mt-2 text-xs text-gray-500">
              <span>{messages.length} mensaje{messages.length !== 1 ? 's' : ''}</span>
              <span className="flex items-center gap-1">
                <Bot className="w-3 h-3" />
                IA Local
              </span>
            </div>
          </div>
        </>
      )}

      {/* Mini Chat Button (when collapsed) */}
      {!showChat && (
        <div 
          onClick={() => setShowChat(true)}
          className="bg-gray-800 border border-gray-700 rounded-b-xl p-3 text-center cursor-pointer hover:bg-gray-700 transition-colors"
        >
          <MessageSquare className="w-6 h-6 mx-auto text-blue-400" />
          <span className="text-xs text-gray-400 mt-1 block">Click para abrir chat</span>
          {messages.length > 0 && (
            <span className="absolute top-2 right-2 bg-blue-500 text-white text-xs px-2 py-0.5 rounded-full">
              {messages.length}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
