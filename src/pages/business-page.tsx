import { Store } from 'lucide-react'

export function BusinessPage() {
  return (
    <main className="page">
      <header className="brand">
        <Store aria-hidden="true" />
        <div>
          <h1>Place</h1>
          <p>Details and reviews will show here.</p>
        </div>
      </header>
    </main>
  )
}
