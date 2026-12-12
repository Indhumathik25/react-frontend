import { useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContextValue'
import { clearToken, getToken, setToken } from '../services/api'

function readUser(token) {
  if (!token) return null
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    if (!payload.sub || !payload.role || !payload.useremail || payload.exp * 1000 <= Date.now()) return null
    return { id: payload.sub, email: payload.useremail, role: payload.role }
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readUser(getToken()))

  useEffect(() => {
    if (getToken() && !user) clearToken()
  }, [user])

  useEffect(() => {
    const expireSession = () => {
      clearToken()
      setUser(null)
    }
    window.addEventListener('store:session-expired', expireSession)
    return () => window.removeEventListener('store:session-expired', expireSession)
  }, [])

  const value = useMemo(() => ({
    user,
    signIn(token) {
      const nextUser = readUser(token)
      if (!nextUser) throw new Error('The server returned an invalid or expired login token.')
      setToken(token)
      setUser(nextUser)
      return nextUser
    },
    signOut() {
      clearToken()
      setUser(null)
    },
  }), [user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

