import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SearchPage } from './search-page'

vi.mock('../api/businesses', () => ({
  searchBusinesses: vi.fn(),
  pageSize: 10,
}))

import { searchBusinesses } from '../api/businesses'

const twoPlaces = [
  {
    id: '1',
    name: 'Padaria Estrela',
    description: '',
    category: 'bakery',
    city: 'Sao Paulo',
    state: 'SP',
    avg_rating: 4,
    review_count: 2,
  },
  {
    id: '2',
    name: 'Cafe Central',
    description: 'Coffee',
    category: 'cafe',
    city: 'Sao Paulo',
    state: 'SP',
    avg_rating: 4.5,
    review_count: 5,
  },
]

const fullPage = Array.from({ length: 10 }, (_, index) => ({
  id: String(index + 1),
  name: `Place ${index + 1}`,
  description: '',
  category: 'cafe',
  city: 'Sao Paulo',
  state: 'SP',
  avg_rating: 4,
  review_count: 1,
}))

describe('SearchPage', () => {
  beforeEach(() => {
    vi.mocked(searchBusinesses).mockReset()
    vi.mocked(searchBusinesses).mockResolvedValue(twoPlaces)
  })

  it('renders both business names from the catalog', async () => {
    render(
      <MemoryRouter>
        <SearchPage />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: 'Padaria Estrela' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Cafe Central' })).toBeTruthy()
  })

  it('keeps Previous on an empty page after a full first page', async () => {
    vi.mocked(searchBusinesses)
      .mockResolvedValueOnce(fullPage)
      .mockResolvedValueOnce([])

    render(
      <MemoryRouter>
        <SearchPage />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: 'Place 1' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Next/i }))

    expect(await screen.findByText('No places match')).toBeTruthy()
    expect(screen.getByRole('button', { name: /Previous/i })).toBeTruthy()
  })
})
