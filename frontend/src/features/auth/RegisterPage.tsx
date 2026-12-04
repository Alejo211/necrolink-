import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from '@/lib/i18n/context'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/lib/components/ui/card'
import { Button } from '@/lib/components/ui/button'
import { Input } from '@/lib/components/ui/input'
import { AlertCircle, CheckCircle } from 'lucide-react'

interface RegisterFormData {
  email: string
  password: string
  confirmPassword: string
  full_name?: string
}

export function RegisterPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [formData, setFormData] = useState<RegisterFormData>({ email: '', password: '', confirmPassword: '' })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    if (formData.password !== formData.confirmPassword) {
      setError(t('auth.passwordMismatch'))
      return
    }

    if (formData.password.length < 8) {
      setError(t('auth.passwordTooShort'))
      return
    }

    setLoading(true)

    try {
      // TODO: Implement actual API call
      // const response = await fetch('/api/v1/auth/register', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(formData),
      // })
      // const data = await response.json()
      // localStorage.setItem('necrolink_user', JSON.stringify(data))
      // navigate('/dashboard')

      // Simulated registration for now
      setTimeout(() => {
        setSuccess(true)
        setTimeout(() => navigate('/login'), 2000)
      }, 1000)
    } catch (err) {
      setError(t('auth.registerError'))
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
            {t('auth.register')}
          </CardTitle>
          <CardDescription className="text-center text-gray-400">
            {t('auth.registerDescription')}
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
          </form>

          <div className="mt-4 text-center text-sm text-gray-400">
            {t('auth.alreadyAccount')}{' '}
            <button
              onClick={() => navigate('/login')}
              className="text-primary-400 hover:text-primary-300 font-medium"
            >
              {t('auth.loginLink')}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
