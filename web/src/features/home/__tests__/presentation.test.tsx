/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ThemeProvider } from '@/context/theme-provider'
import { api } from '@/lib/api'
import { useAuthStore } from '@/stores/auth-store'
import { useSystemConfigStore } from '@/stores/system-config-store'

import { ApiExample } from '../components/api-example'
import { ModelShowcase } from '../components/model-showcase'
import { Home } from '../index'
import { EnterpriseServices } from '../components/enterprise-services'

let client: QueryClient
beforeEach(() => {
  client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  })
  useAuthStore.getState().auth.reset()
  useSystemConfigStore.getState().setLoading(false)
  client.setQueryData(['status'], { register_enabled: true })
  client.setQueryData(['notice'], { success: true, data: '' })
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})
afterEach(() => {
  client.clear()
  vi.restoreAllMocks()
})

async function renderPage(component: () => React.ReactNode) {
  const router = createRouter({
    routeTree: createRootRoute({ component }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await act(async () => {
    render(
      <QueryClientProvider client={client}>
        <ThemeProvider>
          <RouterProvider router={router} />
        </ThemeProvider>
      </QueryClientProvider>
    )
    await router.load()
  })
}

describe('enterprise consultation', () => {
  it('shows consultation scope without a fake contact when unconfigured', async () => {
    await renderPage(() => <EnterpriseServices contactUrl='' />)
    expect(screen.getByText('Enterprise knowledge bases')).toBeVisible()
    expect(screen.getByText('The consultation contact is not configured yet.')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Contact our team' })).not.toBeInTheDocument()
  })

  it.each(['https://support.example.org/contact', 'mailto:team@example.org'])(
    'uses the configured consultation destination %s',
    async (contactUrl) => {
      await renderPage(() => <EnterpriseServices contactUrl={contactUrl} />)
      expect(screen.getByRole('button', { name: 'Contact our team' })).toHaveAttribute('href', contactUrl)
      expect(screen.getByText('These services are available for consultation only. Scope, delivery, and pricing are agreed separately.')).toBeVisible()
    }
  )

  it.each(['javascript:alert(1)', 'http://example.org', 'https://user:password@example.org', 'mailto:invalid'])('does not expose an unsafe or invalid contact destination %s', async (contactUrl) => {
    await renderPage(() => <EnterpriseServices contactUrl={contactUrl} />)
    expect(screen.queryByRole('button', { name: 'Contact our team' })).not.toBeInTheDocument()
  })
})

describe('homepage model catalog', () => {
  it('shows an empty state when the server publishes no models', async () => {
    vi.spyOn(api, 'get').mockResolvedValue({
      data: { success: true, data: [], vendors: [] },
    })
    await renderPage(ModelShowcase)
    expect(await screen.findByText('No models published yet')).toBeVisible()
    expect(screen.queryByText(/DeepSeek|99.9%|Online/)).not.toBeInTheDocument()
  })

  it('renders model names and prices from the response without inventing live status', async () => {
    vi.spyOn(api, 'get').mockResolvedValue({
      data: {
        success: true,
        data: [
          {
            id: 1,
            model_name: 'local-catalog-model',
            quota_type: 0,
            model_ratio: 1,
            completion_ratio: 3,
            enable_groups: ['default'],
          },
        ],
        vendors: [],
        group_ratio: { default: 1 },
      },
    })
    await renderPage(ModelShowcase)
    expect(await screen.findByText('local-catalog-model')).toBeVisible()
    expect(screen.getByText('$2')).toBeVisible()
    expect(screen.queryByText('Online')).not.toBeInTheDocument()
  })

  it('lets a failed catalog request be retried without showing cached example models', async () => {
    const request = vi
      .spyOn(api, 'get')
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue({ data: { success: true, data: [], vendors: [] } })
    await renderPage(ModelShowcase)
    expect(
      await screen.findByText('The model catalog is temporarily unavailable.')
    ).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('No models published yet')).toBeVisible()
    expect(request).toHaveBeenCalledWith('/api/pricing')
  })

  it('does not fetch the catalog when pricing requires authentication', async () => {
    client.setQueryData(['status'], {
      HeaderNavModules: JSON.stringify({
        pricing: { enabled: true, requireAuth: true },
      }),
    })
    const request = vi.spyOn(api, 'get')
    await renderPage(ModelShowcase)
    expect(await screen.findByText('Sign in required')).toBeVisible()
    expect(request).not.toHaveBeenCalled()
  })

  it('does not fetch the catalog when the administrator disables it', async () => {
    client.setQueryData(['status'], {
      HeaderNavModules: JSON.stringify({ pricing: false }),
    })
    const request = vi.spyOn(api, 'get')
    await renderPage(ModelShowcase)
    expect(await screen.findByText('Model catalog is not public')).toBeVisible()
    expect(request).not.toHaveBeenCalled()
  })
})

describe('brand homepage interactions', () => {
  it('keeps the branded homepage visible without requesting stored custom home content', async () => {
    const request = vi
      .spyOn(api, 'get')
      .mockResolvedValue({ data: { success: true, data: [], vendors: [] } })
    await renderPage(Home)
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      'Your next idea.'
    )
    expect(
      request.mock.calls.some(([url]) => url === '/api/home_page_content')
    ).toBe(false)
  })

  it('routes the call to action to sign in when registration is closed', async () => {
    client.setQueryData(['status'], { register_enabled: false })
    vi.spyOn(api, 'get').mockResolvedValue({
      data: { success: true, data: [], vendors: [] },
    })
    await renderPage(Home)
    for (const button of await screen.findAllByRole('button', {
      name: 'Get Started',
    })) {
      expect(button).toHaveAttribute('href', '/sign-in')
    }
  })

  it('exposes the mobile menu state and closes it with Escape', async () => {
    vi.spyOn(api, 'get').mockResolvedValue({
      data: { success: true, data: [], vendors: [] },
    })
    await renderPage(Home)
    const toggle = await screen.findByRole('button', {
      name: 'Toggle navigation menu',
    })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    const menu = document.querySelector(
      `#${toggle.getAttribute('aria-controls')}`
    )
    expect(menu).toHaveAttribute('inert')
    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(menu).not.toHaveAttribute('inert')
    await userEvent.keyboard('{Escape}')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveFocus()
  })

  it('switches examples by keyboard and copies the active cURL example', async () => {
    const user = userEvent.setup()
    render(<ApiExample />)
    expect(screen.getByRole('tabpanel')).toHaveTextContent(
      'os.environ["NEXUS_API_KEY"]'
    )
    await user.click(screen.getByRole('tab', { name: 'Python' }))
    await user.keyboard('{ArrowRight}{Enter}')
    await waitFor(() =>
      expect(screen.getByRole('tab', { name: 'cURL' })).toHaveAttribute(
        'aria-selected',
        'true'
      )
    )
    await user.click(screen.getByRole('button', { name: 'Copy API example' }))
    expect(await navigator.clipboard.readText()).toContain(
      `curl "${window.location.origin}/v1/chat/completions"`
    )
    expect(await navigator.clipboard.readText()).toContain('YOUR_MODEL_ID')
  })

  it('closes the mobile menu and restores page scrolling when resized to desktop', async () => {
    let onChange: (() => void) | undefined
    const originalMatchMedia = window.matchMedia
    const desktop = {
      ...originalMatchMedia('(min-width: 1024px)'),
      matches: false,
      addEventListener: (
        _event: string,
        listener: EventListenerOrEventListenerObject
      ) => {
        onChange = listener as () => void
      },
    }
    vi.spyOn(window, 'matchMedia').mockImplementation((query) =>
      query === '(min-width: 1024px)' ? desktop : originalMatchMedia(query)
    )
    vi.spyOn(api, 'get').mockResolvedValue({
      data: { success: true, data: [], vendors: [] },
    })
    await renderPage(Home)
    const toggle = await screen.findByRole('button', {
      name: 'Toggle navigation menu',
    })
    await userEvent.click(toggle)
    expect(document.body.style.overflow).toBe('hidden')
    act(() => {
      desktop.matches = true
      onChange?.()
    })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(document.body.style.overflow).toBe('')
  })
})
