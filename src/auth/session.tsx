import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { displayName, startSession, whenReady } from './realm'

const unfinished = "Sign-in didn't finish. You can keep browsing."

type SessionValue = {
  authenticated: boolean
  name: string | null
  notice: string | null
  signIn: () => void
  createAccount: () => void
  signOut: () => void
}

const SessionContext = createContext<SessionValue | null>(null)

function here(): string {
  return window.location.href
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [authenticated, setAuthenticated] = useState(false)
  const [name, setName] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    return startSession(
      (adapter, signedIn) => {
        setAuthenticated(signedIn)
        setName(signedIn ? displayName(adapter) : null)
      },
      () => {
        setAuthenticated(false)
        setName(null)
        setNotice(unfinished)
      },
    )
  }, [])

  function failSignIn() {
    setAuthenticated(false)
    setName(null)
    setNotice(unfinished)
  }

  const value: SessionValue = {
    authenticated,
    name,
    notice,
    signIn: () => {
      setNotice(null)
      void whenReady((adapter) => adapter.login({ redirectUri: here() })).catch(failSignIn)
    },
    createAccount: () => {
      setNotice(null)
      void whenReady((adapter) => adapter.register({ redirectUri: here() })).catch(failSignIn)
    },
    signOut: () => {
      setNotice(null)
      void whenReady((adapter) => adapter.logout({ redirectUri: `${window.location.origin}/` })).catch(() => {
        setAuthenticated(false)
        setName(null)
        setNotice("Sign-out didn't finish. You can keep browsing.")
      })
    },
  }

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession(): SessionValue {
  const session = useContext(SessionContext)
  if (!session) throw new Error('Session is only available inside SessionProvider')
  return session
}
