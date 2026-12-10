import { Store } from 'lucide-react'

export function SearchPage() {
  return (
    <main className="page">
      <header className="brand">
        <Store aria-hidden="true" />
        <div>
          <h1>BizFinder</h1>
          <p>Find a place nearby.</p>
        </div>
      </header>
    </main>
  )
}
