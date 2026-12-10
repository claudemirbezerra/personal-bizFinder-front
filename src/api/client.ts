import ky from 'ky'

const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

export const catalog = ky.create({
  prefix: `${baseUrl}/api`,
  hooks: {
    beforeRequest: [
      ({ request }) => {
        request.headers.delete('X-User-Id')
      },
    ],
  },
})
