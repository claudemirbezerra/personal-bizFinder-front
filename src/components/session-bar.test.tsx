import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { resetSessionForTests } from '../auth/realm'
import { SessionProvider } from '../auth/session'
import { SessionBar } from './session-bar'

const keycloak = {
  instances: 0,
  init: vi.fn(),
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  tokenParsed: {} as Record<string, string>,
}

vi.mock('keycloak-js', () => ({
  default: class MockKeycloak {
    tokenParsed = keycloak.tokenParsed
    constructor() {
      keycloak.instances += 1
    }
    init = (options: unknown) => keycloak.init(options)
    login = (options: unknown) => keycloak.login(options)
    register = (options: unknown) => keycloak.register(options)
    logout = (options: unknown) => keycloak.logout(options)
  },
}))

function renderBar() {
  render(
    <SessionProvider>
      <SessionBar />
    </SessionProvider>,
  )
}

describe('SessionBar', () => {
  beforeEach(() => {
    resetSessionForTests()
    keycloak.instances = 0
    keycloak.init.mockReset()
    keycloak.login.mockReset()
    keycloak.register.mockReset()
    keycloak.logout.mockReset()
    keycloak.login.mockResolvedValue(undefined)
    keycloak.register.mockResolvedValue(undefined)
    keycloak.logout.mockResolvedValue(undefined)
    keycloak.tokenParsed = {}
  })

  it('stays signed out and can ask the realm to sign in or create an account', async () => {
    keycloak.init.mockResolvedValue(false)
    renderBar()

    fireEvent.click(await screen.findByRole('button', { name: 'Sign in' }))
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))

    await waitFor(() => expect(keycloak.login).toHaveBeenCalledOnce())
    await waitFor(() => expect(keycloak.register).toHaveBeenCalledOnce())
    expect(screen.queryByLabelText(/password/i)).toBeNull()
  })

  it('shows the signed-in person and can sign out', async () => {
    keycloak.tokenParsed = { name: 'Ada Lovelace' }
    keycloak.init.mockResolvedValue(true)
    renderBar()

    expect(await screen.findByText('Ada Lovelace')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Sign in' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    await waitFor(() => expect(keycloak.logout).toHaveBeenCalledOnce())
  })

  it('stays signed out with a plain sentence when sign-in cannot start', async () => {
    keycloak.init.mockRejectedValue(new Error('realm down'))
    renderBar()

    expect(await screen.findByText("Sign-in didn't finish. You can keep browsing.")).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeTruthy()
  })

  it('builds a new adapter after a failed start and only then signs in', async () => {
    keycloak.init.mockRejectedValueOnce(new Error('realm down')).mockResolvedValueOnce(false)
    renderBar()

    expect(await screen.findByText("Sign-in didn't finish. You can keep browsing.")).toBeTruthy()
    expect(keycloak.instances).toBe(1)

    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    await waitFor(() => expect(keycloak.login).toHaveBeenCalledOnce())
    expect(keycloak.init).toHaveBeenCalledTimes(2)
    expect(keycloak.instances).toBe(2)
  })
})
