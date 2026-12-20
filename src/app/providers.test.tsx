import { useQuery } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Providers } from '@/app/providers'
import { renderWithProviders } from '@/test/renderWithProviders'

const fetchUserName = vi.fn<() => Promise<string>>()

beforeEach(() => {
  fetchUserName.mockReset()
})

// Does what a real screen will do: reads server data through useQuery.
function UserName() {
  const { data, isPending, isError } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: fetchUserName,
  })

  if (isPending) {
    return <p>Loading...</p>
  }

  if (isError) {
    return <p>Something went wrong</p>
  }

  return <p>{data}</p>
}

describe('TanStack Query', () => {
  it('shows loading, then the data', async () => {
    fetchUserName.mockResolvedValue('Ahmed Hassan')

    renderWithProviders(<UserName />)

    expect(screen.getByText('Loading...')).toBeInTheDocument()
    expect(await screen.findByText('Ahmed Hassan')).toBeInTheDocument()
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
  })

  it('shows the error state when the call fails (no retry in tests)', async () => {
    fetchUserName.mockRejectedValue(new Error('boom'))

    renderWithProviders(<UserName />)

    expect(await screen.findByText('Something went wrong')).toBeInTheDocument()
    expect(fetchUserName).toHaveBeenCalledTimes(1)
  })

  it('caches the answer under its key', async () => {
    fetchUserName.mockResolvedValue('Ahmed Hassan')

    const { queryClient } = renderWithProviders(<UserName />)
    await screen.findByText('Ahmed Hassan')

    expect(queryClient.getQueryData(['auth', 'me'])).toBe('Ahmed Hassan')
  })
})

describe('Providers', () => {
  it('gives its children a working query client', async () => {
    fetchUserName.mockResolvedValue('Mona Adel')

    render(
      <Providers>
        <UserName />
      </Providers>,
    )

    expect(await screen.findByText('Mona Adel')).toBeInTheDocument()
  })
})
