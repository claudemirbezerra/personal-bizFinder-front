export type Business = {
  id: string
  name: string
  description: string
  category: string
  city: string
  state: string
  avg_rating: number
  review_count: number
}

export type Review = {
  id: string
  rating: number
  comment: string | null
  created_at: string
}

type BusinessPayload = Business & {
  ranking_score?: number
}

type ReviewPayload = Review & {
  user_id?: string
  business_id?: string
  updated_at?: string
}

export function toBusiness(payload: BusinessPayload): Business {
  return {
    id: payload.id,
    name: payload.name,
    description: payload.description,
    category: payload.category,
    city: payload.city,
    state: payload.state,
    avg_rating: payload.avg_rating,
    review_count: payload.review_count,
  }
}

export function toReview(payload: ReviewPayload): Review {
  return {
    id: payload.id,
    rating: payload.rating,
    comment: payload.comment,
    created_at: payload.created_at,
  }
}
