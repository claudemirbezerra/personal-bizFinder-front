import { render, screen } from '@testing-library/react'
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
})
