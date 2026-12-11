import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { BusinessPage } from './business-page'

vi.mock('../api/businesses', () => ({
  getBusiness: vi.fn(),
}))

vi.mock('../api/reviews', () => ({
  listReviews: vi.fn(),
  reviewPageSize: 20,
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
})
