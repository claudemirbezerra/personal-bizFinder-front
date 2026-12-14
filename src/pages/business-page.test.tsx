import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { BusinessPage } from './business-page'

vi.mock('../api/businesses', () => ({
  getBusiness: vi.fn(),
}))

const createReview = vi.fn()
const signIn = vi.fn()

vi.mock('../api/reviews', () => ({
  listReviews: vi.fn(),
  reviewPageSize: 20,
  createReview: (...args: unknown[]) => createReview(...args),
}))

vi.mock('../auth/session', () => ({
  useSession: () => ({
    authenticated: false,
    name: null,
    notice: null,
    signIn: (...args: unknown[]) => signIn(...args),
    createAccount: vi.fn(),
    signOut: vi.fn(),
  }),
}))

import { getBusiness } from '../api/businesses'
import { listReviews } from '../api/reviews'

const place = {
  id: '1',
  name: 'Padaria Estrela',
  description: '',
  category: 'bakery',
  city: 'Sao Paulo',
  state: 'SP',
  avg_rating: 4,
  review_count: 1,
}

const fullReviewPage = Array.from({ length: 20 }, (_, index) => ({
  id: String(index + 1),
  rating: 4,
  comment: `Note ${index + 1}`,
  created_at: '2026-01-02T15:00:00Z',
}))

function renderPlace() {
  render(
    <MemoryRouter initialEntries={['/businesses/1']}>
      <Routes>
        <Route path="/businesses/:id" element={<BusinessPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('BusinessPage', () => {
  beforeEach(() => {
    vi.mocked(getBusiness).mockReset()
    vi.mocked(listReviews).mockReset()
    createReview.mockReset()
    signIn.mockReset()
  })

  it('shows the place and its review without asking to sign in', async () => {
    vi.mocked(getBusiness).mockResolvedValue(place)
    vi.mocked(listReviews).mockResolvedValue([
      { id: '9', rating: 5, comment: 'Pao quente', created_at: '2026-01-02T15:00:00Z' },
    ])

    renderPlace()

    expect(await screen.findByRole('heading', { name: 'Padaria Estrela' })).toBeTruthy()
    expect(screen.getByText('Pao quente')).toBeTruthy()
    expect(screen.queryByText(/sign in/i)).toBeNull()
  })

  it('shows an empty review list when the place has no notes', async () => {
    vi.mocked(getBusiness).mockResolvedValue({ ...place, review_count: 0 })
    vi.mocked(listReviews).mockResolvedValue([])

    renderPlace()

    expect(await screen.findByRole('heading', { name: 'Padaria Estrela' })).toBeTruthy()
    expect(screen.getByText('No reviews yet')).toBeTruthy()
  })

  it('shows not-found when the catalog has no such place', async () => {
    vi.mocked(getBusiness).mockResolvedValue(null)
    vi.mocked(listReviews).mockResolvedValue([])

    renderPlace()

    expect(await screen.findByText("We couldn't find that place")).toBeTruthy()
  })

  it('hides Older when the review count is an exact page multiple', async () => {
    vi.mocked(getBusiness).mockResolvedValue({ ...place, review_count: 20 })
    vi.mocked(listReviews).mockResolvedValue(fullReviewPage)

    renderPlace()

    expect(await screen.findByText('Note 1')).toBeTruthy()
    expect(screen.queryByRole('button', { name: /Older/i })).toBeNull()
  })

  it('shows Older when more reviews exist beyond the current page', async () => {
    vi.mocked(getBusiness).mockResolvedValue({ ...place, review_count: 21 })
    vi.mocked(listReviews)
      .mockResolvedValueOnce(fullReviewPage)
      .mockResolvedValueOnce([
        { id: '21', rating: 3, comment: 'Last note', created_at: '2026-01-01T12:00:00Z' },
      ])

    renderPlace()

    expect(await screen.findByText('Note 1')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Older/i }))

    expect(await screen.findByText('Last note')).toBeTruthy()
    expect(screen.queryByRole('button', { name: /Older/i })).toBeNull()
  })

  it('does not post a review while signed out', async () => {
    vi.mocked(getBusiness).mockResolvedValue(place)
    vi.mocked(listReviews).mockResolvedValue([])

    renderPlace()

    fireEvent.click(await screen.findByRole('button', { name: 'Write a review' }))

    expect(createReview).not.toHaveBeenCalled()
    expect(signIn).toHaveBeenCalledOnce()
  })
})
