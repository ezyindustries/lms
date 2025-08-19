import { api } from './api'
import type { User } from '@/types'

interface LoginPayload {
  email: string
  password: string
}

interface RegisterPayload extends LoginPayload {
  name: string
  role?: 'student' | 'instructor'
}

interface AuthResponse {
  user: User
  token: string
}

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/login', payload)
    localStorage.setItem('auth_token', data.token)
    return data
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const { data } = await api.post<AuthResponse>('/auth/register', payload)
    localStorage.setItem('auth_token', data.token)
    return data
  },

  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout')
    } catch (error) {
      // Continue with logout even if backend call fails
    }
    localStorage.removeItem('auth_token')
  },

  async logoutAuth0(): Promise<void> {
    window.location.href = '/api/auth/logout'
  },

  async getProfile(): Promise<User> {
    const { data } = await api.get<User>('/auth/profile')
    return data
  },

  async updateProfile(payload: Partial<User>): Promise<User> {
    const { data } = await api.put<User>('/auth/profile', payload)
    return data
  },
}