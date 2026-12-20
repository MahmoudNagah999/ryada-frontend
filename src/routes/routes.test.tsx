import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { appRoutes } from '@/routes'

function renderAt(path: string) {
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

describe('routes', () => {
  it('shows the login page inside the public layout', async () => {
    renderAt('/login')

    const heading = await screen.findByRole('heading', { name: 'Login' })
    expect(screen.getByRole('main')).toContainElement(heading)
  })

  it('sends "/" to the login page', async () => {
    const router = renderAt('/')

    await screen.findByRole('heading', { name: 'Login' })
    expect(router.state.location.pathname).toBe('/login')
  })

  it('shows the signed-in placeholder at /players', async () => {
    renderAt('/players')

    expect(await screen.findByRole('heading', { name: 'Players' })).toBeInTheDocument()
  })

  it('shows the 404 page for an unknown path, with a link back', async () => {
    renderAt('/this/page/does/not/exist')

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to the start' })).toHaveAttribute('href', '/')
  })
})
