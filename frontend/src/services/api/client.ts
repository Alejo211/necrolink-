// Backend API client with JWT token management

const BACKEND_API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:8000/api/v1'
console.log('API Client initialized with URL:', BACKEND_API_URL)

interface ApiResponse<T> {
  data?: T
  error?: string
  status: number
}

class ApiError extends Error {
  constructor(
    public status: number,
    public message: string,
    public details?: any
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  private getAuthToken(): string | null {
    // Check localStorage first
    const userStr = localStorage.getItem('necrolink_user')
    if (userStr) {
      const user = JSON.parse(userStr)
      return (user as { accessToken?: string }).accessToken || null
    }
    return null
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new ApiError(
        response.status,
        (errorData as { detail?: string }).detail || response.statusText,
        errorData
      )
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return null as unknown as T
    }

    return response.json() as Promise<T>
  }

  async get<T>(path: string, params?: Record<string, any>): Promise<T> {
    const url = new URL(path, this.baseUrl)
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, String(value))
        }
      })
    }

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: this.getAuthHeaders(),
    })

    return this.handleResponse<T>(response)
  }

  async post<T>(path: string, data?: any): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: 'POST',
      headers: this.getAuthHeaders('application/json'),
      body: data ? JSON.stringify(data) : undefined,
    })

    return this.handleResponse<T>(response)
  }

  async put<T>(path: string, data?: any): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: 'PUT',
      headers: this.getAuthHeaders('application/json'),
      body: data ? JSON.stringify(data) : undefined,
    })

    return this.handleResponse<T>(response)
  }

  async delete<T>(path: string): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    })

    return this.handleResponse<T>(response)
  }

  private getAuthHeaders(contentType: string = 'application/json'): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': contentType,
    }

    const token = this.getAuthToken()
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    return headers
  }

  async login(email: string, password: string) {
    const formData = new URLSearchParams()
    formData.append('username', email)
    formData.append('password', password)

    const response = await fetch(`${this.baseUrl}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData,
    })

    const data = await this.handleResponse<{ access_token: string; refresh_token: string; user_id: string; user_email: string; user_role: string }>(response)
    
    console.log('Login response:', data)
    
    // Save user data with token
    const user = {
      id: data.user_id,
      email: data.user_email,
      role: data.user_role as 'citizen' | 'volunteer' | 'coordinator' | 'administrator',
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
    }
    localStorage.setItem('necrolink_user', JSON.stringify(user))
    console.log('User saved to localStorage:', user)

    return data
  }

  async register(userData: any) {
    const url = `${this.baseUrl}/auth/register`
    console.log('Registering user to URL:', url)
    const response = await fetch(url, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(userData),
    })

    const data = await this.handleResponse<any>(response)
    
    // Save user data with token
    localStorage.setItem('necrolink_user', JSON.stringify(data))

    return data
  }

  async refreshToken() {
    const userStr = localStorage.getItem('necrolink_user')
    if (!userStr) {
      throw new ApiError(401, 'No refresh token available')
    }

    const user = JSON.parse(userStr)
    if (!user.refreshToken) {
      throw new ApiError(401, 'No refresh token available')
    }

    const response = await fetch(`${this.baseUrl}/auth/refresh-token`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ refresh_token: user.refreshToken }),
    })

    const data = await this.handleResponse<{ access_token: string; refresh_token: string }>(response)
    
    // Update tokens
    user.accessToken = data.access_token
    user.refreshToken = data.refresh_token
    localStorage.setItem('necrolink_user', JSON.stringify(user))

    return data
  }

  async logout() {
    localStorage.removeItem('necrolink_user')
  }
}

// Create singleton instance
const apiClient = new ApiClient(BACKEND_API_URL)

export { apiClient, ApiError }
export type { ApiResponse }
