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
import { Link, useNavigate } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { EmptyState } from '@/components/empty-state'
import { ErrorState } from '@/components/error-state'
import { LoadingState } from '@/components/loading-state'
import { Button } from '@/components/ui/button'
import { ModelCard } from '@/features/pricing/components/model-card'
import { usePricingData } from '@/features/pricing/hooks/use-pricing-data'
import { useStatus } from '@/hooks/use-status'
import { getModuleAccessFromStatus } from '@/lib/nav-modules'
import { useAuthStore } from '@/stores/auth-store'

export function ModelShowcase() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { status, loading: statusLoading } = useStatus()
  const user = useAuthStore((state) => state.auth.user)
  const access = getModuleAccessFromStatus(status, 'pricing')
  const allowed = !!status && access.enabled && (!access.requireAuth || !!user)
  const pricing = usePricingData(allowed)

  if (statusLoading) return <LoadingState />
  if (!status) {
    return (
      <ErrorState
        description={t('The model catalog is temporarily unavailable.')}
      />
    )
  }
  if (!access.enabled) {
    return <EmptyState title={t('Model catalog is not public')} />
  }
  if (!allowed) {
    return (
      <EmptyState
        title={t('Sign in required')}
        action={
          <Button
            render={<Link to='/sign-in' search={{ redirect: '/pricing' }} />}
          >
            {t('Sign in')}
          </Button>
        }
      />
    )
  }
  if (pricing.isLoading) return <LoadingState />
  if (pricing.error) {
    return (
      <ErrorState
        description={t('The model catalog is temporarily unavailable.')}
        onRetry={() => void pricing.refetch()}
      />
    )
  }
  if (!pricing.models.length) {
    return (
      <EmptyState
        bordered
        title={t('No models published yet')}
        description={t(
          'Models will appear here when they are configured by the administrator.'
        )}
      />
    )
  }

  return (
    <>
      <div className='grid min-w-0 gap-5 md:grid-cols-2 xl:grid-cols-3'>
        {pricing.models.slice(0, 3).map((model) => (
          <ModelCard
            key={model.model_name}
            model={model}
            priceRate={pricing.priceRate}
            usdExchangeRate={pricing.usdExchangeRate}
            onClick={() => void navigate({ to: '/pricing' })}
          />
        ))}
      </div>
      <div className='mt-7 flex justify-end'>
        <Button variant='ghost' render={<Link to='/pricing' />}>
          {t('View all models')}
          <ArrowUpRight aria-hidden className='size-4' />
        </Button>
      </div>
    </>
  )
}
