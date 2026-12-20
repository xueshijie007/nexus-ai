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
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { ThemeProvider } from '@/context/theme-provider'
import { api } from '@/lib/api'
import { useAuthStore } from '@/stores/auth-store'

import { AuthLayout } from '../auth-layout'
import { UserAuthForm } from '../sign-in/components/user-auth-form'
import { SignUpForm } from '../sign-up/components/sign-up-form'

let client: QueryClient
beforeEach(() => {
  client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  })
  client.setQueryData(['status'], {
    password_login_enabled: true,
    register_enabled: true,
    user_agreement_enabled: true,
  })
  useAuthStore.getState().auth.reset()
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})
afterEach(() => {
  client.clear()
  vi.restoreAllMocks()
})

async function renderAuth(form: React.ReactNode) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => <AuthLayout>{form}</AuthLayout>,
    }),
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

it('keeps legal consent and invalid-input checks active in the new sign-in layout', async () => {
  const request = vi.spyOn(api, 'post')
  await renderAuth(<UserAuthForm />)
  expect(
    await screen.findByRole('link', { name: 'Go to home' })
  ).toHaveAttribute('href', '/')
  const submit = screen.getByRole('button', { name: 'Sign in' })
  expect(screen.getByRole('checkbox')).not.toBeChecked()
  await userEvent.click(screen.getByRole('checkbox'))
  await userEvent.click(submit)
  expect(screen.getByLabelText('Username or Email')).toHaveAttribute(
    'aria-invalid',
    'true'
  )
  expect(request).not.toHaveBeenCalled()
})

it('preserves registration fields and prevents submission before consent', async () => {
  const request = vi.spyOn(api, 'post')
  await renderAuth(<SignUpForm />)
  expect(await screen.findByLabelText('Username')).toBeVisible()
  expect(
    screen.getByLabelText('Confirm password', { exact: true })
  ).toBeVisible()
  expect(screen.getByRole('button', { name: 'Create account' })).toBeDisabled()
  expect(request).not.toHaveBeenCalled()
})
