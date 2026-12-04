import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { Navigate } from 'react-router-dom'

interface UserSession {
  id: string
  email: string
  role: 'citizen' | 'volunteer' | 'coordinator' | 'administrator'
  accessToken?: string
  refreshToken?: string
}

interface AuthContextType {
  user: UserSession | null
  loading: boolean
  setUser: (user: UserSession | null) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedUser = localStorage.getItem('necrolink_user')
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser)
        if (parsed.id) {
          setUser(parsed)
        }
      } catch (e) {
        console.error('Failed to parse saved user:', e)
      }
    }
    setLoading(false)
  }, []) // Empty dependency array - only run once on mount

  const setUserContext = (newUser: UserSession | null) => {
    setUser(newUser)
    if (newUser) {
      localStorage.setItem('necrolink_user', JSON.stringify(newUser))
    } else {
      localStorage.removeItem('necrolink_user')
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, setUser: setUserContext }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    // Fallback for when used outside provider (for backwards compatibility)
    const [user, setUser] = useState<UserSession | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
      const savedUser = localStorage.getItem('necrolink_user')
      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser)
          if (parsed.id) {
            setUser(parsed)
          }
        } catch (e) {
          console.error('Failed to parse saved user:', e)
        }
      }
      setLoading(false)
    }, [])

    return { user, loading, setUser }
  }
  return context
}

export function ProtectedRoute({ children }: { children: ReactNode }) {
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
