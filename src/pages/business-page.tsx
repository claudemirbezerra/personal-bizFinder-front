import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Calendar, ChevronLeft, ChevronRight, MapPin, Star, Tag } from 'lucide-react'
import { getBusiness } from '../api/businesses'
import { listReviews, reviewPageSize } from '../api/reviews'
import type { Business, Review } from '../api/types'
import { ReviewForm } from '../components/review-form'
import { Status } from '../components/status'

type Phase = 'loading' | 'missing' | 'ready' | 'failure'

function formatWhen(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

export function BusinessPage() {
  const { id } = useParams()
  const placeId = id ?? ''
  const [cursor, setCursor] = useState({ id: placeId, offset: 0 })
  const [business, setBusiness] = useState<Business | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [phase, setPhase] = useState<Phase>('loading')
  const [attempt, setAttempt] = useState(0)

  if (placeId !== cursor.id) {
    setCursor({ id: placeId, offset: 0 })
    setPhase('loading')
  }

  useEffect(() => {
    if (!placeId) return
    let active = true
    const controller = new AbortController()

    Promise.all([getBusiness(placeId, controller.signal), listReviews(placeId, cursor.offset, controller.signal)])
      .then(([place, notes]) => {
        if (!active) return
        if (!place) {
          setPhase('missing')
          return
        }
        setBusiness(place)
        setReviews(notes)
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
  }, [placeId, cursor.offset, attempt])

  if (!placeId || phase === 'missing') {
    return (
      <main className="page">
        <Status
          kind="not-found"
          title="We couldn't find that place"
          detail="The address doesn't match a place in the catalog."
        />
      </main>
    )
  }

  if (phase === 'failure') {
    return (
      <main className="page">
        <BackToSearch />
        <Status
          kind="failure"
          title="This place didn't load"
          detail="Nothing was saved. You can try again."
          onRetry={() => {
            setPhase('loading')
            setAttempt((value) => value + 1)
          }}
        />
      </main>
    )
  }

  if (phase === 'loading' || !business) {
    return (
      <main className="page">
        <BackToSearch />
        <Status kind="loading" title="Opening this place" />
      </main>
    )
  }

  return (
    <main className="page">
      <BackToSearch />
      <header className="brand">
        <div>
          <h1>{business.name}</h1>
          <p className="description">{business.description}</p>
        </div>
      </header>
      <p className="meta">
        <span>
          <Tag aria-hidden="true" />
          {business.category}
        </span>
        <span>
          <MapPin aria-hidden="true" />
          {business.city}, {business.state}
        </span>
        <span>
          <Star aria-hidden="true" />
          {business.avg_rating.toFixed(1)}
        </span>
        <span>{business.review_count} reviews</span>
      </p>

      <ReviewForm
        businessId={business.id}
        onCreated={(review) => setReviews((current) => [review, ...current])}
        onSaved={() => {
          void getBusiness(placeId).then((next) => {
            if (next) setBusiness(next)
          })
        }}
      />

      <h2>Reviews</h2>
      {reviews.length === 0 ? (
        <Status kind="empty" title="No reviews yet" detail="This place is still waiting for a first note." />
      ) : (
        <ul className="reviews">
          {reviews.map((review) => (
            <li key={review.id}>
              <p className="meta">
                <span>
                  <Star aria-hidden="true" />
                  {review.rating}
                </span>
                <span>
                  <Calendar aria-hidden="true" />
                  <time dateTime={review.created_at}>{formatWhen(review.created_at)}</time>
                </span>
              </p>
              {review.comment ? <p>{review.comment}</p> : null}
            </li>
          ))}
        </ul>
      )}
      {cursor.offset > 0 || cursor.offset + reviews.length < business.review_count ? (
        <div className="pager">
          {cursor.offset > 0 ? (
            <button
              type="button"
              onClick={() => {
                setPhase('loading')
                setCursor({ id: cursor.id, offset: Math.max(0, cursor.offset - reviewPageSize) })
              }}
            >
              <ChevronLeft aria-hidden="true" />
              Newer
            </button>
          ) : null}
          {cursor.offset + reviews.length < business.review_count ? (
            <button
              type="button"
              onClick={() => {
                setPhase('loading')
                setCursor({ id: cursor.id, offset: cursor.offset + reviewPageSize })
              }}
            >
              Older
              <ChevronRight aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : null}
    </main>
  )
}

function BackToSearch() {
  return (
    <Link className="back" to="/">
      <ArrowLeft aria-hidden="true" />
      Search
    </Link>
  )
}
