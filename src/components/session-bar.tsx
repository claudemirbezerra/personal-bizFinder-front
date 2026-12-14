import { CircleUser, LogIn, LogOut, UserPlus } from 'lucide-react'
import { useSession } from '../auth/session'

export function SessionBar() {
  const session = useSession()

  return (
    <div className="session">
      {session.authenticated ? (
        <>
          <p className="session-name">
            <CircleUser aria-hidden="true" />
            {session.name}
          </p>
          <button type="button" onClick={session.signOut}>
            <LogOut aria-hidden="true" />
            Sign out
          </button>
        </>
      ) : (
        <>
          <button type="button" onClick={session.signIn}>
            <LogIn aria-hidden="true" />
            Sign in
          </button>
          <button type="button" onClick={session.createAccount}>
            <UserPlus aria-hidden="true" />
            Create account
          </button>
        </>
      )}
      {session.notice ? (
        <p className="session-notice" role="status">
          {session.notice}
        </p>
      ) : null}
    </div>
  )
}
