import Keycloak from 'keycloak-js'

let client: Keycloak | undefined
let pending: Promise<boolean> | undefined

function dropClient() {
  client = undefined
  pending = undefined
}

export function resetSessionForTests() {
  dropClient()
}

function getClient(): Keycloak {
  if (!client) {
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
        if (client === adapter) dropClient()
        throw error
      })

  if (!pending) pending = run()
  return pending
}

export async function accessToken(): Promise<string> {
  const adapter = getClient()
  await ensureStarted(adapter)
  if (!adapter.authenticated) throw new Error('signed out')
  await adapter.updateToken(30)
  if (!adapter.token) throw new Error('signed out')
  return adapter.token
}

export function whenReady(action: (adapter: Keycloak) => Promise<void>): Promise<void> {
  const adapter = getClient()
  return ensureStarted(adapter).then(() => action(adapter))
}

export function startSession(onReady: (adapter: Keycloak, signedIn: boolean) => void, onError: () => void): () => void {
  let active = true
  const adapter = getClient()
  adapter.onAuthError = () => {
    if (!active) return
    onError()
  }

  ensureStarted(adapter)
    .then((signedIn) => {
      if (!active) return
      onReady(adapter, signedIn)
    })
    .catch(() => {
      if (!active) return
      onError()
    })

  return () => {
    active = false
  }
}

export function displayName(adapter: Keycloak): string {
  const parsed = adapter.tokenParsed
  const name = parsed?.name
  const username = parsed?.preferred_username
  const email = parsed?.email
  if (typeof name === 'string' && name) return name
  if (typeof username === 'string' && username) return username
  if (typeof email === 'string' && email) return email
  return 'Signed in'
}
