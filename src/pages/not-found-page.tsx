import { Status } from '../components/status'

export function NotFoundPage() {
  return (
    <main className="page">
      <Status
        kind="not-found"
        title="We couldn't find that page"
        detail="The address doesn't match a search or a place."
      />
    </main>
  )
}
