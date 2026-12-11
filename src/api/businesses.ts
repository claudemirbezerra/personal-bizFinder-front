import { HTTPError } from 'ky'
import { catalog } from './client'
import { toBusiness, type Business } from './types'

export const pageSize = 10

export type SearchInput = {
  q?: string
  category?: string
  location?: string
  page: number
  size: number
}

type BusinessPayload = Business & {
  ranking_score?: number
}

export async function searchBusinesses(input: SearchInput, signal?: AbortSignal): Promise<Business[]> {
  const searchParams: Record<string, string | number> = {
    page: input.page,
    size: input.size,
  }
  if (input.q) searchParams.q = input.q
  if (input.category) searchParams.category = input.category
  if (input.location) searchParams.location = input.location

  const rows = await catalog.get('businesses/search', { searchParams, signal }).json<BusinessPayload[]>()
  return rows.map(toBusiness)
}

export async function getBusiness(id: string, signal?: AbortSignal): Promise<Business | null> {
  try {
    const payload = await catalog.get(`businesses/${encodeURIComponent(id)}`, { signal }).json<BusinessPayload>()
    return toBusiness(payload)
  } catch (error) {
    if (error instanceof HTTPError && error.response.status === 404) return null
    throw error
  }
}
