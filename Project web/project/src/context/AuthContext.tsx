import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { api } from '../lib/api'
import type { UserProfile, UserRole } from '../types'

interface AuthContextType {
  session: boolean
  profile: UserProfile | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signUp: (email: string, password: string, extra?: Record<string, unknown>) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const demoProfile: UserProfile = {
  id: 'demo-user', role: 'student', status: 'approved', email: 'demo@rmuti.ac.th',
  prefix_name: 'นาย', first_name: 'ผู้ใช้งาน', last_name: 'ตัวอย่าง', nickname: 'เดโม',
  major: 'ครุศาสตร์อุตสาหกรรม', academic_year_level: 1, practicum_level: null, phone: '000-000-0000', address: 'มหาวิทยาลัยเทคโนโลยีราชมงคลอีสาน',
  profile_image_url: null, selected_mentor_id: null, selected_unit_id: null, mentor: null,
  created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
}

const demoMode = import.meta.env.VITE_DEMO_MODE === 'true'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<boolean>(false)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchProfile = async () => {
    try {
      const res = await api.get<{ user: UserProfile }>('/me.php')
      setProfile(res.user)
      return res.user
    } catch {
      api.clearToken()
      setProfile(null)
      return null
    }
  }

  const refreshProfile = async () => {
    await fetchProfile()
  }

  useEffect(() => {
    const init = async () => {
      if (demoMode) {
        const savedRole = localStorage.getItem('demo_role') as UserRole | null
        setProfile({ ...demoProfile, role: savedRole || 'student' })
        setSession(true)
        setLoading(false)
        return
      }
      if (api.token()) {
        setSession(true)
        await fetchProfile()
      }
      setLoading(false)
    }
    init()
  }, [])

  const signIn = async (email: string, password: string) => {
    if (demoMode) {
      const roleByEmail: Record<string, UserRole> = {
        'admin@rmuti.ac.th': 'admin', 'instructor@rmuti.ac.th': 'instructor',
        'mentor@rmuti.ac.th': 'mentor', 'supervisor@rmuti.ac.th': 'supervisor',
        'head@rmuti.ac.th': 'head', 'student@rmuti.ac.th': 'student',
      }
      const role = roleByEmail[email.toLowerCase()] || 'student'
      localStorage.setItem('demo_role', role)
      setProfile({ ...demoProfile, role, email })
      setSession(true)
      return { error: null }
    }
    try {
      const res = await api.post<{ token: string; user: UserProfile }>('/login.php', { email, password })
      api.setToken(res.token)
      setSession(true)
      setProfile(res.user)
      return { error: null }
    } catch (err) {
      return { error: (err as Error).message }
    }
  }

  const signUp = async (email: string, password: string, extra?: Record<string, unknown>) => {
    if (demoMode) return { error: null }
    try {
      await api.post('/register.php', { email, password, ...extra })
      return { error: null }
    } catch (err) {
      return { error: (err as Error).message }
    }
  }

  const signOut = async () => {
    if (demoMode) {
      localStorage.removeItem('demo_role')
      setSession(false)
      setProfile(null)
      return
    }
    try {
      await api.post('/logout.php')
    } catch {
      // ignore
    }
    api.clearToken()
    setSession(false)
    setProfile(null)
  }

  return (
    <AuthContext.Provider value={{ session, profile, loading, signIn, signUp, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
