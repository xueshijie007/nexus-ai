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
import { Link } from '@tanstack/react-router'
import {
  ArrowDown,
  ArrowRight,
  Braces,
  KeyRound,
  Layers3,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { PublicLayout } from '@/components/layout'
import { Footer } from '@/components/layout/components/footer'
import { Button } from '@/components/ui/button'
import { useStatus } from '@/hooks/use-status'
import { useSystemConfig } from '@/hooks/use-system-config'
import { useAuthStore } from '@/stores/auth-store'

import { ApiExample } from './api-example'
import { ModelShowcase } from './model-showcase'
import { EnterpriseServices } from './enterprise-services'

export function NexusHome() {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.auth.user)
  const { status } = useStatus()
  const { systemName } = useSystemConfig()
  const registrationOpen =
    status?.register_enabled !== false && !status?.self_use_mode_enabled
  let destination: '/dashboard' | '/sign-up' | '/sign-in' = '/sign-in'
  if (user) destination = '/dashboard'
  else if (registrationOpen) destination = '/sign-up'

  return (
    <PublicLayout showMainContainer={false}>
      <main id='main-content' className='nexus-home'>
        <section className='nexus-hero nexus-container'>
          <div className='nexus-reveal relative z-10 min-w-0'>
            <p className='nexus-eyebrow'>
              <span className='nexus-dot' />
              {t('One gateway. More possibilities.')}
            </p>
            <h1 className='nexus-headline'>
              {t('Your next idea.')}
              <br />
              <span>{t('Connected to AI.')}</span>
            </h1>
            <p className='nexus-lead'>
              {t(
                'Bring AI into your product with one API. Explore models, manage keys, and track usage in one place.'
              )}
            </p>
            <div className='mt-8 flex flex-wrap gap-3'>
              <Button
                size='lg'
                className='h-12 rounded-xl px-6'
                render={<Link to={destination} />}
              >
                {user ? t('Go to Dashboard') : t('Get Started')}
                <ArrowRight aria-hidden className='size-4' />
              </Button>
              <Button
                size='lg'
                variant='outline'
                className='h-12 rounded-xl px-6'
                render={<a href='#integration' />}
              >
                <Braces aria-hidden className='size-4' />
                {t('Explore the API')}
              </Button>
            </div>
            <p className='text-muted-foreground mt-6 flex items-center gap-2 text-xs'>
              <KeyRound aria-hidden className='size-3.5' />
              {t('Your keys. Your models. Your workflow.')}
            </p>
          </div>
          <div id='integration' className='min-w-0 scroll-mt-24'>
            <ApiExample />
          </div>
        </section>
        <div className='nexus-container'>
          <div className='nexus-principles'>
            <span>
              <Braces aria-hidden />
              {t('A familiar API')}
            </span>
            <span>
              <Layers3 aria-hidden />
              {t('A connected model catalog')}
            </span>
            <span>
              <KeyRound aria-hidden />
              {t('Centralized key management')}
            </span>
            <a href='#models'>
              {t('Discover models')}
              <ArrowDown aria-hidden />
            </a>
          </div>
        </div>
        <section id='models' className='nexus-container nexus-section'>
          <div className='nexus-section-heading'>
            <div>
              <p className='nexus-eyebrow'>01 / {t('Model Square')}</p>
              <h2>{t('Find the model for your next build.')}</h2>
            </div>
            <p>
              {t(
                'Explore the current catalog. Prices come from the system configuration; catalog inclusion is not a live availability check.'
              )}
            </p>
          </div>
          <ModelShowcase />
        </section>
        <section className='nexus-integration'>
          <div className='nexus-container min-w-0 py-16'>
            <div>
              <p className='nexus-eyebrow'>02 / {t('Developer experience')}</p>
              <h2 className='nexus-section-title'>
                {t('Less setup.')}
                <br />
                {t('More building.')}
              </h2>
              <p className='text-muted-foreground mt-5 max-w-md text-base leading-8'>
                {t(
                  'Use a familiar SDK and point it to your gateway. Keep your API key in an environment variable.'
                )}
              </p>
              <ol className='nexus-steps'>
                <li>
                  <span>01</span>
                  {t('Create your account')}
                </li>
                <li>
                  <span>02</span>
                  {t('Generate an API key')}
                </li>
                <li>
                  <span>03</span>
                  {t('Choose a model and send a request')}
                </li>
              </ol>
            </div>
          </div>
        </section>
        <EnterpriseServices />
        <section className='nexus-container nexus-section'>
          <div className='nexus-cta'>
            <div>
              <p className='nexus-eyebrow'>{systemName}</p>
              <h2 className='nexus-section-title'>
                {t('Make room for your next idea.')}
              </h2>
            </div>
            <Button
              size='lg'
              className='h-12 shrink-0 rounded-xl px-7'
              render={<Link to={destination} />}
            >
              {user ? t('Go to Dashboard') : t('Get Started')}
              <ArrowRight aria-hidden className='size-4' />
            </Button>
          </div>
          <p className='text-muted-foreground mt-6 text-center text-xs'>
            <a
              href='https://github.com/xueshijie007/nexus-ai'
              target='_blank'
              rel='noopener noreferrer'
              className='underline underline-offset-4'
            >
              {t('Source code')}
            </a>
            {' · AGPLv3 · '}
            {t('Built on New API by QuantumNous')}
          </p>
        </section>
      </main>
      <Footer />
    </PublicLayout>
  )
}
