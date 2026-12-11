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
