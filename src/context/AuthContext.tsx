import { createContext, useEffect, useContext, useMemo, useState } from 'react'

export type AuthRole = 'super_admin' | 'admin' | 'user'

export type AdminAccount = {
  id: string
  email: string
  name: string
  createdAt: string
}

type AuthUser = {
  id: string
  email?: string
  role: AuthRole
}

type AuthState = {
  user: AuthUser | null
  session: { access_token: string } | null
  admins: AdminAccount[]
  loading: boolean
  signIn: (email: string, password: string, role?: AuthRole) => Promise<{ error?: string }>
  signUp: (params: { email: string; role: AuthRole }) => Promise<{ error?: string }>
  addAdmin: (params: { email: string; name?: string }) => Promise<{ error?: string }>
  removeAdmin: (id: string) => Promise<{ error?: string }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthState>({
  user: null,
  session: null,
  admins: [],
  loading: true,
  signIn: async () => ({}),
  signUp: async () => ({}),
  addAdmin: async () => ({}),
  removeAdmin: async () => ({}),
  signOut: async () => undefined,
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const configuredSuperAdminEmail = (import.meta.env.VITE_SUPER_ADMIN_EMAIL as string | undefined)
    ?.trim()
    .toLowerCase()
  const fallbackSuperAdminEmail = 'superadmin@smartrepair.local'
  const superAdminEmail = configuredSuperAdminEmail || fallbackSuperAdminEmail

  const [user, setUser] = useState<AuthUser | null>(null)
  const [session, setSession] = useState<{ access_token: string } | null>(null)
  const [admins, setAdmins] = useState<AdminAccount[]>(() => {
    const stored = localStorage.getItem('smartrepair.admins')
    if (stored) return JSON.parse(stored) as AdminAccount[]
    return [
      {
        id: 'admin-default',
        email: 'admin@smartrepair.local',
        name: 'Default Admin',
        createdAt: new Date().toISOString(),
      },
    ]
  })
  const [loading] = useState(false)

  const resolveRole = (email: string, role: AuthRole): AuthRole => {
    const normalizedEmail = email.trim().toLowerCase()
    if ((role === 'admin' || role === 'super_admin') && normalizedEmail === superAdminEmail) {
      return 'super_admin'
    }
    return role === 'super_admin' ? 'admin' : role
  }

  const signIn = async (email: string, _password: string, role: AuthRole = 'admin') => {
    const resolvedRole = resolveRole(email, role)
    setUser({ id: `mock-${resolvedRole}-user`, email, role: resolvedRole })
    setSession({ access_token: 'mock-token' })
    return {}
  }

  const signUp = async ({ email, role }: { email: string; role: AuthRole }) => {
    const resolvedRole = resolveRole(email, role)
    setUser({ id: `mock-${resolvedRole}-user`, email, role: resolvedRole })
    setSession({ access_token: 'mock-token' })
    return {}
  }

  const addAdmin = async ({ email, name }: { email: string; name?: string }) => {
    if (user?.role !== 'super_admin') {
      return { error: 'Only super admin can add admins.' }
    }

    const normalizedEmail = email.trim().toLowerCase()
    if (!normalizedEmail) return { error: 'Email is required.' }
    if (normalizedEmail === superAdminEmail) {
      return { error: 'Super admin account is managed separately.' }
    }
    if (admins.some((admin) => admin.email.toLowerCase() === normalizedEmail)) {
      return { error: 'Admin already exists.' }
    }

    const nextAdmin: AdminAccount = {
      id: `admin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      email: normalizedEmail,
      name: (name || 'New Admin').trim() || 'New Admin',
      createdAt: new Date().toISOString(),
    }
    setAdmins((current) => [nextAdmin, ...current])
    return {}
  }

  const removeAdmin = async (id: string) => {
    if (user?.role !== 'super_admin') {
      return { error: 'Only super admin can remove admins.' }
    }
    if (!admins.some((admin) => admin.id === id)) {
      return { error: 'Admin not found.' }
    }
    setAdmins((current) => current.filter((admin) => admin.id !== id))
    return {}
  }

  const signOut = async () => {
    setUser(null)
    setSession(null)
  }

  useEffect(() => {
    localStorage.setItem('smartrepair.admins', JSON.stringify(admins))
  }, [admins])

  const value = useMemo(
    () => ({ user, session, admins, loading, signIn, signUp, addAdmin, removeAdmin, signOut }),
    [user, session, admins, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuthContext() {
  return useContext(AuthContext)
}
