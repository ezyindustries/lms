'use client'

import { UserProvider } from '@auth0/nextjs-auth0/client'
import { useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { authService } from '@/services/auth.service'
import { usePathname } from 'next/navigation'

interface AuthProviderProps {
  children: React.ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const pathname = usePathname()
  const { setUser } = useAuth()

  useEffect(() => {
    // Check if we have a stored token and validate it
    const checkAuth = async () => {
      const token = localStorage.getItem('auth_token')
      if (token) {
        try {
          const user = await authService.getProfile()
          setUser(user)
        } catch (error) {
          // Token invalid, clear it
          localStorage.removeItem('auth_token')
          setUser(null)
        }
      }
    }

    checkAuth()
  }, [pathname, setUser])

  return <UserProvider>{children}</UserProvider>
}