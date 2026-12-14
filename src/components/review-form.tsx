import { useState } from 'react'
import type { FormEvent } from 'react'
import { MessageSquare, Send, Star } from 'lucide-react'
import { accessToken } from '../auth/realm'
import { useSession } from '../auth/session'
import { createReview, ReviewConflict, ReviewLimited, ReviewUnauthorized } from '../api/reviews'
import type { Review } from '../api/types'

const maxComment = 2000

type ReviewFormProps = {
  businessId: string
  onCreated: (review: Review) => void
  onSaved: () => void
}

export function ReviewForm({ businessId, onCreated, onSaved }: ReviewFormProps) {
  const session = useSession()
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [notice, setNotice] = useState<string | null>(null)
  const [sending, setSending] = useState(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!session.authenticated) {
      session.signIn()
      return
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setNotice('Choose a rating from 1 to 5.')
      return
    }
    const trimmed = comment.trim()
    if (trimmed.length > maxComment) {
      setNotice('The comment is too long.')
      return
    }

    setSending(true)
    setNotice(null)
    let token: string
    try {
      token = await accessToken()
    } catch {
      setNotice('Sign in again to save this review. It was not saved.')
      setSending(false)
      return
    }

    try {
      const review = await createReview(businessId, rating, trimmed || undefined, token)
      setComment('')
      setRating(0)
      onCreated(review)
      onSaved()
    } catch (error) {
      if (error instanceof ReviewConflict) {
        setNotice('You already reviewed this business.')
      } else if (error instanceof ReviewUnauthorized) {
        setNotice('Sign in again to save this review. It was not saved.')
      } else if (error instanceof ReviewLimited) {
        const wait = error.retryAfter == null ? '' : ` Wait ${error.retryAfter} seconds.`
        setNotice(`Too many reviews just now.${wait} Try again in a moment.`)
      } else {
        setNotice('The review was not saved. Try again.')
      }
    } finally {
      setSending(false)
    }
  }

  if (!session.authenticated) {
    return (
      <button className="write-review" type="button" onClick={() => session.signIn()}>
        <Star aria-hidden="true" />
        Write a review
      </button>
    )
  }

  return (
    <form className="review-form" onSubmit={onSubmit}>
      <div className="stars" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={rating === value}
            aria-label={`${value} stars`}
            className={value <= rating ? 'filled' : undefined}
            onClick={() => setRating(value)}
          >
            <Star aria-hidden="true" fill={value <= rating ? 'currentColor' : 'none'} />
          </button>
        ))}
      </div>
      <label>
        <MessageSquare aria-hidden="true" />
        <span>Comment</span>
        <textarea value={comment} onChange={(event) => setComment(event.target.value)} />
      </label>
      {notice ? (
        <p className="form-notice" role="status">
          {notice}
        </p>
      ) : null}
      <button type="submit" disabled={sending}>
        <Send aria-hidden="true" />
        Send review
      </button>
    </form>
  )
}
