import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { 
  LayoutDashboard, 
  Map, 
  Plus, 
  Wifi, 
  WifiOff, 
  User,
  LogOut,
  Menu,
  X
} from 'lucide-react'
import { Button } from '@/lib/components/ui/button'
import { apiClient } from '@/services/api/client'

interface PersistentNavigationProps {
  children: React.ReactNode
  syncStatus: 'online' | 'offline' | 'syncing' | 'pending' | 'error'
  pendingCount: number
  onReportIncident: () => void
  onSync: () => void
}

export function PersistentNavigation({ 
  children, 
  syncStatus, 
  pendingCount,
  onReportIncident,
  onSync 
}: PersistentNavigationProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, setUser } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const isActive = (path: string) => location.pathname === path

  const handleLogout = () => {
    apiClient.logout()
    setUser(null)
    navigate('/login')
  }

  const syncStatusColor = getSyncStatusColor(syncStatus)

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans flex flex-col">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex justify-between items-center">
            {/* Logo and Title */}
            <div className="flex items-center gap-4">
              <button 
                className="lg:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
              
              <div className="cursor-pointer" onClick={() => navigate('/dashboard')}>
                <h1 className="text-xl font-bold text-primary-400">NECROLINK</h1>
                <p className="text-xs text-gray-400">Emergencias</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-2">
              <Button
                variant={isActive('/dashboard') ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => navigate('/dashboard')}
                icon={<LayoutDashboard className="w-4 h-4" />}
              >
                Inicio
              </Button>
              
              <Button
                variant={isActive('/map') ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => navigate('/map')}
                icon={<Map className="w-4 h-4" />}
              >
                Mapa
              </Button>

              <div className="w-px h-6 bg-gray-700 mx-2"></div>

              <Button
                variant="primary"
                size="sm"
                onClick={onReportIncident}
                icon={<Plus className="w-4 h-4" />}
              >
                Reportar
              </Button>

              <Button
                variant="outline"
                size="sm"
                disabled={pendingCount === 0}
                onClick={onSync}
                icon={<Wifi className="w-4 h-4" />}
              >
                Sync
                {pendingCount > 0 && (
                  <span className="ml-2 bg-orange-500 text-white text-xs rounded-full px-2 py-0.5">
                    {pendingCount}
                  </span>
                )}
              </Button>
            </nav>

            {/* Sync Status and User Menu */}
            <div className="hidden lg:flex items-center gap-3">
              <div className={`px-3 py-1.5 rounded-lg border ${syncStatusColor} flex items-center gap-2 text-sm`}>
                {syncStatus === 'online' ? (
                  <>
                    <Wifi className="w-4 h-4" />
                    <span>En Línea</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-4 h-4" />
                    <span>Offline</span>
                  </>
                )}
              </div>

              <Button 
                variant="ghost" 
                size="sm" 
                className="flex items-center gap-2"
                onClick={() => { /* User menu placeholder */ }}
              >
                <User className="w-4 h-4" />
                <span className="hidden md:inline text-sm truncate max-w-[150px]">{user?.email}</span>
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Mobile Navigation Menu */}
          {mobileMenuOpen && (
            <div className="lg:hidden mt-4 pb-4 border-t border-gray-700 pt-4 space-y-2">
              <Button
                variant={isActive('/dashboard') ? 'secondary' : 'ghost'}
                className="w-full justify-start"
                onClick={() => { navigate('/dashboard'); setMobileMenuOpen(false) }}
                icon={<LayoutDashboard className="w-4 h-4 mr-2" />}
              >
                Inicio
              </Button>
              
              <Button
                variant={isActive('/map') ? 'secondary' : 'ghost'}
                className="w-full justify-start"
                onClick={() => { navigate('/map'); setMobileMenuOpen(false) }}
                icon={<Map className="w-4 h-4 mr-2" />}
              >
                Mapa
              </Button>

              <Button
                variant="primary"
                className="w-full justify-start"
                onClick={() => { onReportIncident(); setMobileMenuOpen(false) }}
                icon={<Plus className="w-4 h-4 mr-2" />}
              >
                Reportar Incidente
              </Button>

              <div className="pt-4 border-t border-gray-700">
                <div className="flex items-center justify-between px-2">
                  <span className="text-sm text-gray-400">Estado:</span>
                  <div className={`px-2 py-1 rounded text-xs ${syncStatusColor} flex items-center gap-1`}>
                    {syncStatus === 'online' ? '● En Línea' : '● Offline'}
                  </div>
                </div>
                {pendingCount > 0 && (
                  <div className="mt-2 px-2">
                    <span className="text-sm text-orange-400">
                      {pendingCount} pendiente{pendingCount > 1 ? 's' : ''}
                    </span>
                  </div>
                )}
              </div>

              <Button
                variant="ghost"
                className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-900/20"
                onClick={handleLogout}
                icon={<LogOut className="w-4 h-4 mr-2" />}
              >
                Cerrar Sesión
              </Button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 py-6 w-full">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 border-t border-gray-700 py-4">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-500">
          NECROLINK - Phase 1 MVP: Offline-first PWA
        </div>
      </footer>
    </div>
  )
}

function getSyncStatusColor(status: 'online' | 'offline' | 'syncing' | 'pending' | 'error') {
  switch (status) {
    case 'online':
      return 'text-green-400 bg-green-900/30 border-green-700'
    case 'offline':
      return 'text-yellow-400 bg-yellow-900/30 border-yellow-700'
    case 'syncing':
      return 'text-blue-400 bg-blue-900/30 border-blue-700'
    case 'pending':
      return 'text-orange-400 bg-orange-900/30 border-orange-700'
    case 'error':
      return 'text-red-400 bg-red-900/30 border-red-700'
    default:
      return 'text-gray-400 bg-gray-800 border-gray-600'
  }
}
