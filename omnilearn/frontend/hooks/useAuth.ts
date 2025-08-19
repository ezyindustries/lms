import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useUser } from '@auth0/nextjs-auth0/client'
import { useEffect } from 'react'
import type { User } from '@/types'

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  authMethod: 'jwt' | 'auth0' | null
  setUser: (user: User | null) => void
  setAuthMethod: (method: 'jwt' | 'auth0' | null) => void
  logout: () => void
}

const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: true,
      authMethod: null,
      setUser: (user) => set({ user, isAuthenticated: !!user, isLoading: false }),
      setAuthMethod: (method) => set({ authMethod: method }),
      logout: () => set({ user: null, isAuthenticated: false, authMethod: null }),
    }),
    {
      name: 'auth-storage',
    }
  )
)

export const useAuth = () => {
  const store = useAuthStore()
  const auth0 = useUser()

  useEffect(() => {
    if (auth0.user && !auth0.isLoading) {
      // Sync Auth0 user with our store
      store.setUser({
        id: auth0.user.sub || '',
        email: auth0.user.email || '',
        firstName: auth0.user.given_name || auth0.user.name?.split(' ')[0] || '',
        lastName: auth0.user.family_name || auth0.user.name?.split(' ').slice(1).join(' ') || '',
        role: 'student', // Default role, should be fetched from backend
        avatar: auth0.user.picture,
      } as User)
      store.setAuthMethod('auth0')
    } else if (!auth0.isLoading && !auth0.user && store.authMethod === 'auth0') {
      // Auth0 logged out
      store.logout()
    }
  }, [auth0.user, auth0.isLoading, store])

  return {
    ...store,
    isLoading: store.isLoading || auth0.isLoading,
    auth0User: auth0.user,
    auth0Error: auth0.error,
  }
}