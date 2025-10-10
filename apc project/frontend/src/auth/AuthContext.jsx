import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

const AuthContext = createContext(undefined)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [role, setRole] = useState(() => localStorage.getItem('role'))
  const [email, setEmail] = useState(() => localStorage.getItem('email'))
  const [name, setName] = useState(() => localStorage.getItem('name'))

  useEffect(() => {
    if (token) localStorage.setItem('token', token); else localStorage.removeItem('token')
    if (role) localStorage.setItem('role', role); else localStorage.removeItem('role')
    if (email) localStorage.setItem('email', email); else localStorage.removeItem('email')
    if (name) localStorage.setItem('name', name); else localStorage.removeItem('name')
  }, [token, role, email, name])

  const value = useMemo(() => ({
    token, role, email, name,
    login: (t, r, e, n) => { setToken(t); setRole(r); setEmail(e); if (n) setName(n) },
    logout: () => { setToken(null); setRole(null); setEmail(null); setName(null) }
  }), [token, role, email, name])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}


