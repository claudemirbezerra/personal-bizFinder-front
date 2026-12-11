import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import Keycloak from 'keycloak-js'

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

let client: Keycloak | undefined
let pending: Promise<boolean> | undefined

function getClient(): Keycloak {
  if (import.meta.env.MODE === 'test' || !client) {
    client = new Keycloak({
      url: import.meta.env.VITE_KEYCLOAK_URL,
      realm: import.meta.env.VITE_KEYCLOAK_REALM,
      clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID,
    })
  }
  return client
}

function ensureStarted(adapter: Keycloak): Promise<boolean> {
  const run = () =>
    adapter
      .init({
        onLoad: 'check-sso',
        pkceMethod: 'S256',
        checkLoginIframe: false,
      })
      .catch((error: unknown) => {
        pending = undefined
        throw error
      })

  if (import.meta.env.MODE === 'test') return run()
  if (!pending) pending = run()
  return pending
}

function displayName(adapter: Keycloak): string {
  const parsed = adapter.tokenParsed
  const name = parsed?.name
  const username = parsed?.preferred_username
  const email = parsed?.email
  if (typeof name === 'string' && name) return name
  if (typeof username === 'string' && username) return username
  if (typeof email === 'string' && email) return email
  return 'Signed in'
}

function here(): string {
  return window.location.href
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [authenticated, setAuthenticated] = useState(false)
  const [name, setName] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const adapter = getClient()
    adapter.onAuthError = () => {
      if (!active) return
      setAuthenticated(false)
      setName(null)
      setNotice(unfinished)
    }

    ensureStarted(adapter)
      .then((signedIn) => {
        if (!active) return
        setAuthenticated(signedIn)
        setName(signedIn ? displayName(adapter) : null)
      })
      .catch(() => {
        if (!active) return
        setAuthenticated(false)
        setName(null)
        setNotice(unfinished)
      })

    return () => {
      active = false
    }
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
      getClient().login({ redirectUri: here() }).catch(failSignIn)
    },
    createAccount: () => {
      setNotice(null)
      getClient().register({ redirectUri: here() }).catch(failSignIn)
    },
    signOut: () => {
      setNotice(null)
      getClient()
        .logout({ redirectUri: `${window.location.origin}/` })
        .catch(() => {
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
