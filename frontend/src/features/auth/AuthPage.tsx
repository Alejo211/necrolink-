import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from '@/lib/i18n/context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/lib/components/ui/card'
import { Button } from '@/lib/components/ui/button'
import { Input } from '@/lib/components/ui/input'
import { AlertCircle, CheckCircle } from 'lucide-react'
import { apiClient } from '@/services/api/client'
import { useAuth } from '@/contexts/AuthContext'

interface AuthMode {
  mode: 'login' | 'register'
}

export function AuthPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { user, setUser } = useAuth()
  const [mode, setMode] = useState<AuthMode['mode']>('login')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    full_name: ''
  })

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/dashboard')
    }
  }, [user, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    if (mode === 'register') {
      if (formData.password !== formData.confirmPassword) {
        setError(t('auth.passwordMismatch'))
        return
      }

      if (formData.password.length < 8) {
        setError(t('auth.passwordTooShort'))
        return
      }
    }

    setLoading(true)

    try {
      if (mode === 'login') {
        console.log('Attempting login with:', formData.email)
        const userData = await apiClient.login(formData.email, formData.password)
        console.log('Login response:', userData)
        
        // Update user in context and localStorage
        const user = {
          id: userData.user_id,
          email: userData.user_email,
          role: userData.user_role as 'citizen' | 'volunteer' | 'coordinator' | 'administrator',
          accessToken: userData.access_token,
          refreshToken: userData.refresh_token,
        }
        setUser(user)
        console.log('User set in context:', user)
        console.log('Navigating to dashboard...')
        navigate('/dashboard')
      } else {
        const userData = {
          email: formData.email,
          password: formData.password,
          username: formData.email.split('@')[0],
          full_name: formData.full_name || '',
          role: 'user',
          settings: {},
        }
        const response = await apiClient.register(userData)
        // Save user data with token
        localStorage.setItem('necrolink_user', JSON.stringify(response))
        setUser(response)
        setSuccess(true)
        // Show success message then redirect to login
        setTimeout(() => {
          setSuccess(false)
          setError(null)
          setFormData({ email: '', password: '', confirmPassword: '', full_name: '' })
          setMode('login')
          // Redirect to login page after a brief delay
          setTimeout(() => {
            navigate('/login')
          }, 100)
        }, 1500)
      }
    } catch (err: any) {
      const message = err?.message || t(mode === 'login' ? 'auth.loginError' : 'auth.registerError')
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const renderForm = () => {
    if (mode === 'login') {
      return (
        <>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">
                {t('auth.email')}
              </label>
              <Input
                name="email"
                type="email"
                placeholder={t('auth.emailPlaceholder')}
                value={formData.email}
                onChange={handleChange}
                required
                className="bg-gray-900 border-gray-700 text-white"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">
                {t('auth.password')}
              </label>
              <Input
                name="password"
                type="password"
                placeholder={t('auth.passwordPlaceholder')}
                value={formData.password}
                onChange={handleChange}
                required
                className="bg-gray-900 border-gray-700 text-white"
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-primary-600 hover:bg-primary-700 text-white"
              isLoading={loading}
            >
              {loading ? t('auth.loggingIn') : t('auth.login')}
            </Button>
          </div>

          <div className="mt-4 text-center text-sm text-gray-400">
            {t('auth.noAccount')}{' '}
            <button
              type="button"
              onClick={() => {
                setMode('register')
                setError(null)
              }}
              className="text-primary-400 hover:text-primary-300 font-medium"
            >
              {t('auth.registerLink')}
            </button>
          </div>
        </>
      )
    }

    // Register form
    return (
      <>
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">
              {t('auth.fullName')}
            </label>
            <Input
              name="full_name"
              type="text"
              placeholder={t('auth.fullNamePlaceholder')}
              value={formData.full_name || ''}
              onChange={handleChange}
              className="bg-gray-900 border-gray-700 text-white"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">
              {t('auth.email')}
            </label>
            <Input
              name="email"
              type="email"
              placeholder={t('auth.emailPlaceholder')}
              value={formData.email}
              onChange={handleChange}
              required
              className="bg-gray-900 border-gray-700 text-white"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">
              {t('auth.password')}
            </label>
            <Input
              name="password"
              type="password"
              placeholder={t('auth.passwordPlaceholder')}
              value={formData.password}
              onChange={handleChange}
              required
              minLength={8}
              className="bg-gray-900 border-gray-700 text-white"
            />
            <p className="text-xs text-gray-500">
              {t('auth.passwordRequirements')}
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">
              {t('auth.confirmPassword')}
            </label>
            <Input
              name="confirmPassword"
              type="password"
              placeholder={t('auth.confirmPasswordPlaceholder')}
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              className="bg-gray-900 border-gray-700 text-white"
            />
          </div>

          <Button
            type="submit"
            className="w-full bg-primary-600 hover:bg-primary-700 text-white"
            isLoading={loading}
          >
            {loading ? t('auth.registering') : t('auth.register')}
          </Button>
        </div>

        <div className="mt-4 text-center text-sm text-gray-400">
          {t('auth.alreadyAccount')}{' '}
          <button
            type="button"
            onClick={() => {
              setMode('login')
              setError(null)
            }}
            className="text-primary-400 hover:text-primary-300 font-medium"
          >
            {t('auth.loginLink')}
          </button>
        </div>
      </>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
      <Card className="w-full max-w-md bg-gray-800 border-gray-700">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center text-primary-400">
            {mode === 'login' ? t('auth.login') : t('auth.register')}
          </CardTitle>
          <CardDescription className="text-center text-gray-400">
            {mode === 'login' ? t('auth.loginDescription') : t('auth.registerDescription')}
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          {success && (
            <div className="mb-4 bg-green-900/20 border border-green-700 p-3 rounded-lg flex items-start gap-2">
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-green-400">
                {t('auth.registerSuccess')}
              </div>
            </div>
          )}

          {error && !success && (
            <div className="mb-4 bg-red-900/20 border border-red-700 p-3 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {renderForm()}
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
