import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react'
import { useNavigate } from 'react-router-dom'
import { api, TOKEN_STORAGE_KEY } from '../lib/api'
import type { AuthUser } from '../types'

interface LoginResponse {
  user: AuthUser
  token: string
}

interface RegisterResponse {
  user: AuthUser
  token: string
}

interface AuthContextValue {
  user: AuthUser | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true) // true on mount while we verify token
  const navigate = useNavigate()

  // On mount, attempt to restore session from stored token
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY)
    if (!token) {
      setIsLoading(false)
      return
    }

    api
      .get<{ user: AuthUser }>('/auth/me')
      .then((res) => {
        setUser({ ...res.data.user, token })
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_STORAGE_KEY)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [])

  const login = useCallback(
    async (email: string, password: string): Promise<void> => {
      setIsLoading(true)
      try {
        const res = await api.post<LoginResponse>('/auth/login', { email, password })
        localStorage.setItem(TOKEN_STORAGE_KEY, res.data.token)
        setUser({ ...res.data.user, token: res.data.token })
        navigate('/dashboard')
      } finally {
        setIsLoading(false)
      }
    },
    [navigate],
  )

  const register = useCallback(
    async (name: string, email: string, password: string): Promise<void> => {
      setIsLoading(true)
      try {
        const res = await api.post<RegisterResponse>('/auth/register', { name, email, password })
        localStorage.setItem(TOKEN_STORAGE_KEY, res.data.token)
        setUser({ ...res.data.user, token: res.data.token })
        navigate('/dashboard')
      } finally {
        setIsLoading(false)
      }
    },
    [navigate],
  )

  const logout = useCallback((): void => {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setUser(null)
    navigate('/login')
  }, [navigate])

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuthContext must be used within an AuthProvider')
  }
  return ctx
}
