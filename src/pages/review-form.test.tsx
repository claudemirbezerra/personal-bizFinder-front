import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { HTTPError } from 'ky'
import { describe, expect, it, vi } from 'vitest'
import { ReviewForm } from '../components/review-form'

const post = vi.fn()

vi.mock('../api/client', () => ({
  catalog: {
    post: (...args: unknown[]) => post(...args),
  },
}))

vi.mock('../auth/realm', () => ({
  accessToken: vi.fn().mockResolvedValue('token-1'),
}))

vi.mock('../auth/session', () => ({
  useSession: () => ({
    authenticated: true,
    name: 'Ada',
    notice: null,
    signIn: vi.fn(),
    createAccount: vi.fn(),
    signOut: vi.fn(),
  }),
}))

function conflict(): HTTPError {
  return new HTTPError(
    new Response('', { status: 409, statusText: 'Conflict' }),
    new Request('http://localhost/api/businesses/1/reviews', { method: 'POST' }),
    {} as never,
  )
}

describe('ReviewForm', () => {
  it('shows a plain sentence when the catalog returns 409', async () => {
    post.mockReturnValue({ json: () => Promise.reject(conflict()) })

    render(<ReviewForm businessId="1" onCreated={vi.fn()} onSaved={vi.fn()} />)

    fireEvent.click(screen.getByRole('radio', { name: '5 stars' }))
    fireEvent.change(screen.getByRole('textbox', { name: 'Comment' }), { target: { value: 'Nice bread' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send review' }))

    expect(await screen.findByText('You already reviewed this business.')).toBeTruthy()
    await waitFor(() => expect(post).toHaveBeenCalledOnce())
    const options = post.mock.calls[0][1] as { json: Record<string, unknown>; headers: { Authorization: string } }
    expect(options.json).toEqual({ rating: 5, comment: 'Nice bread' })
    expect(options.json).not.toHaveProperty('user_id')
    expect(options.headers.Authorization).toBe('Bearer token-1')
  })
})
