import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from '@/lib/i18n/context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/lib/components/ui/card'
import { Button } from '@/lib/components/ui/button'
import { Input } from '@/lib/components/ui/input'
import { AlertCircle } from 'lucide-react'

interface LoginFormData {
  email: string
  password: string
}

export function LoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState<LoginFormData>({ email: '', password: '' })

  // Check if user is already logged in
  useEffect(() => {
    const savedUser = localStorage.getItem('necrolink_user')
    if (savedUser) {
      navigate('/dashboard')
    }
  }, [navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      // TODO: Implement actual API call
      // const response = await fetch('/api/v1/auth/login', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(formData),
      // })
      // const data = await response.json()
      // localStorage.setItem('necrolink_user', JSON.stringify(data))
      // navigate('/dashboard')

      // Simulated login for now
      const temporaryUser = {
        id: `user-${Date.now()}`,
        email: formData.email,
        role: 'citizen' as const,
      }
      localStorage.setItem('necrolink_user', JSON.stringify(temporaryUser))
      navigate('/dashboard')
    } catch (err) {
      setError(t('auth.loginError'))
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 px-4">
      <Card className="w-full max-w-md bg-gray-800 border-gray-700">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center text-primary-400">
            {t('auth.login')}
          </CardTitle>
          <CardDescription className="text-center text-gray-400">
            {t('auth.loginDescription')}
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          {error && (
            <div className="mb-4 bg-red-900/20 border border-red-700 p-3 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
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
          </form>

          <div className="mt-4 text-center text-sm text-gray-400">
            {t('auth.noAccount')}{' '}
            <button
              onClick={() => navigate('/register')}
              className="text-primary-400 hover:text-primary-300 font-medium"
            >
              {t('auth.registerLink')}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export function AuthPage() {
  return <LoginPage />
}
