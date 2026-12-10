import { CircleAlert, LoaderCircle, MapPinOff, RefreshCw, Search } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'

type StatusKind = 'loading' | 'empty' | 'not-found' | 'failure'

type StatusProps = {
  kind: StatusKind
  title: string
  detail?: string
  onRetry?: () => void
}

const icons: Record<StatusKind, LucideIcon> = {
  loading: LoaderCircle,
  empty: Search,
  'not-found': MapPinOff,
  failure: CircleAlert,
}

export function Status({ kind, title, detail, onRetry }: StatusProps) {
  const Icon = icons[kind]

  return (
    <section className={`status status-${kind}`} role={kind === 'failure' ? 'alert' : 'status'}>
      <Icon aria-hidden="true" className={kind === 'loading' ? 'spin' : undefined} />
      <h1>{title}</h1>
      {detail ? <p>{detail}</p> : null}
      {kind === 'failure' && onRetry ? (
        <button type="button" onClick={onRetry}>
          <RefreshCw aria-hidden="true" />
          Try again
        </button>
      ) : null}
      {kind === 'failure' || kind === 'not-found' ? (
        <Link to="/">
          <Search aria-hidden="true" />
          Back to search
        </Link>
      ) : null}
    </section>
  )
}
