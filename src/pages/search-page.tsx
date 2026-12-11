import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { ChevronLeft, ChevronRight, MapPin, Search, Star, Store, Tag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { pageSize, searchBusinesses } from '../api/businesses'
import type { Business } from '../api/types'
import { Status } from '../components/status'

type Draft = {
  words: string
  category: string
  place: string
}

type Query = Draft & {
  page: number
}

const firstQuery: Query = { words: '', category: '', place: '', page: 1 }

export function SearchPage() {
  const [draft, setDraft] = useState<Draft>({ words: '', category: '', place: '' })
  const [query, setQuery] = useState<Query>(firstQuery)
  const [places, setPlaces] = useState<Business[]>([])
  const [phase, setPhase] = useState<'loading' | 'ready' | 'failure'>('loading')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    const controller = new AbortController()

    searchBusinesses(
      {
        q: query.words || undefined,
        category: query.category || undefined,
        location: query.place || undefined,
        page: query.page,
        size: pageSize,
      },
      controller.signal,
    )
      .then((rows) => {
        if (!active) return
        setPlaces(rows)
        setPhase('ready')
      })
      .catch(() => {
        if (!active) return
        setPhase('failure')
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [query, attempt])

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPhase('loading')
    setQuery({
      words: draft.words.trim(),
      category: draft.category.trim(),
      place: draft.place.trim(),
      page: 1,
    })
  }

  return (
    <main className="page">
      <header className="brand">
        <Store aria-hidden="true" />
        <div>
          <h1>BizFinder</h1>
          <p>Find a place nearby.</p>
        </div>
      </header>

      <form className="search-form" onSubmit={onSubmit}>
        <label>
          <Search aria-hidden="true" />
          <span>Words</span>
          <input
            value={draft.words}
            onChange={(event) => setDraft({ ...draft, words: event.target.value })}
          />
        </label>
        <label>
          <Tag aria-hidden="true" />
          <span>Category</span>
          <input
            value={draft.category}
            onChange={(event) => setDraft({ ...draft, category: event.target.value })}
          />
        </label>
        <label>
          <MapPin aria-hidden="true" />
          <span>Place</span>
          <input
            value={draft.place}
            onChange={(event) => setDraft({ ...draft, place: event.target.value })}
          />
        </label>
        <button type="submit">
          <Search aria-hidden="true" />
          Search
        </button>
      </form>

      {phase === 'loading' ? <Status kind="loading" title="Looking for places" /> : null}
      {phase === 'failure' ? (
        <Status
          kind="failure"
          title="The catalog didn't answer"
          detail="Nothing was saved. You can try the same search again."
          onRetry={() => {
            setPhase('loading')
            setAttempt((value) => value + 1)
          }}
        />
      ) : null}
      {phase === 'ready' && places.length === 0 ? (
        <Status kind="empty" title="No places match" detail="Try another word, category, or place." />
      ) : null}
      {phase === 'ready' && places.length > 0 ? (
        <ul className="results">
          {places.map((place) => (
            <li key={place.id}>
              <Link className="result-link" to={`/businesses/${place.id}`}>
              <article>
                <h2>{place.name}</h2>
                <p className="description">{place.description}</p>
                <p className="meta">
                  <span>
                    <Tag aria-hidden="true" />
                    {place.category}
                  </span>
                  <span>
                    <MapPin aria-hidden="true" />
                    {place.city}, {place.state}
                  </span>
                  <span>
                    <Star aria-hidden="true" />
                    {place.avg_rating.toFixed(1)}
                  </span>
                  <span>{place.review_count} reviews</span>
                </p>
              </article>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      {phase === 'ready' && (query.page > 1 || places.length === pageSize) ? (
        <div className="pager">
          {query.page > 1 ? (
            <button
              type="button"
              onClick={() => {
                setPhase('loading')
                setQuery({ ...query, page: query.page - 1 })
              }}
            >
              <ChevronLeft aria-hidden="true" />
              Previous
            </button>
          ) : null}
          {places.length === pageSize ? (
            <button
              type="button"
              onClick={() => {
                setPhase('loading')
                setQuery({ ...query, page: query.page + 1 })
              }}
            >
              Next
              <ChevronRight aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : null}
    </main>
  )
}
