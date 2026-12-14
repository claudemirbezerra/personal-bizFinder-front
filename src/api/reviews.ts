import { HTTPError } from 'ky'
import { catalog } from './client'
import { toReview, type Review } from './types'

export const reviewPageSize = 20

type ReviewPayload = Review & {
  user_id?: string
  business_id?: string
  updated_at?: string
}

type ReviewListPayload = {
  items?: ReviewPayload[]
}

export async function listReviews(businessId: string, offset = 0, signal?: AbortSignal): Promise<Review[]> {
  const payload = await catalog
    .get(`businesses/${encodeURIComponent(businessId)}/reviews`, {
      searchParams: { limit: reviewPageSize, offset },
      signal,
    })
    .json<ReviewListPayload>()

  return (payload.items ?? []).map(toReview)
}

export class ReviewConflict extends Error {
  constructor() {
    super('You already reviewed this business.')
    this.name = 'ReviewConflict'
  }
}

export class ReviewUnauthorized extends Error {
  constructor() {
    super('Sign in again')
    this.name = 'ReviewUnauthorized'
  }
}

export class ReviewLimited extends Error {
  readonly retryAfter: number | null

  constructor(retryAfter: number | null) {
    super('Too many reviews')
    this.name = 'ReviewLimited'
    this.retryAfter = retryAfter
  }
}

export async function createReview(
  businessId: string,
  rating: number,
  comment: string | undefined,
  token: string,
): Promise<Review> {
  const json: { rating: number; comment?: string } = { rating }
  if (comment) json.comment = comment

  try {
    const payload = await catalog
      .post(`businesses/${encodeURIComponent(businessId)}/reviews`, {
        json,
        headers: { Authorization: `Bearer ${token}` },
      })
      .json<ReviewPayload>()
    return toReview(payload)
  } catch (error) {
    if (error instanceof HTTPError) {
      if (error.response.status === 409) throw new ReviewConflict()
      if (error.response.status === 401) throw new ReviewUnauthorized()
      if (error.response.status === 429) {
        const header = error.response.headers.get('Retry-After')
        const seconds = header && /^\d+$/.test(header) ? Number(header) : null
        throw new ReviewLimited(seconds)
      }
    }
    throw error
  }
}
