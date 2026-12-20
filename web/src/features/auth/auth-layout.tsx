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
import { useTranslation } from 'react-i18next'

import { LanguageSwitcher } from '@/components/language-switcher'
import { ThemeSwitch } from '@/components/theme-switch'
import { Skeleton } from '@/components/ui/skeleton'
import { useSystemConfig } from '@/hooks/use-system-config'
import { NEXUS_BRAND } from '@/lib/brand'

type AuthLayoutProps = {
  children: React.ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  const { t } = useTranslation()
  const { systemName, logo, loading } = useSystemConfig()

  if (NEXUS_BRAND) {
    return (
      <div className='nexus-surface nexus-auth relative'>
        <Link
          to='/'
          aria-label={t('Go to home')}
          className='absolute top-7 left-6 z-10 flex items-center gap-3 font-semibold tracking-tight lg:left-10 lg:text-white'
        >
          <img src={logo} alt='' className='size-9 rounded-xl' />
          <span>{systemName}</span>
        </Link>
        <div className='absolute top-7 right-5 z-10 flex items-center gap-1'>
          <LanguageSwitcher />
          <ThemeSwitch />
        </div>
        <aside className='nexus-auth-story'>
          <div className='nexus-reveal'>
            <p className='nexus-eyebrow'>
              {t('One gateway. More possibilities.')}
            </p>
            <h2 className='mt-7 text-5xl leading-tight font-medium tracking-tighter xl:text-6xl'>
              {t('Your next idea.')}
              <br />
              <span className='text-[#b4a6ff]'>{t('Connected to AI.')}</span>
            </h2>
            <p className='mt-7 max-w-sm text-base leading-8 text-slate-300'>
              {t(
                'Bring AI into your product with one API. Explore models, manage keys, and track usage in one place.'
              )}
            </p>
            <div className='mt-14 flex items-center gap-4 border-t border-white/15 pt-7'>
              <img src='/nexus-mark.svg' alt='' className='size-12' />
              <p className='max-w-xs text-sm leading-6 text-slate-300'>
                {t('Your keys. Your models. Your workflow.')}
              </p>
            </div>
          </div>
          <p className='mt-16 text-xs text-slate-400'>
            {t('Built on New API by QuantumNous')}
          </p>
        </aside>
        <main className='nexus-auth-panel'>
          <div className='nexus-auth-form nexus-reveal'>
            {children}
            <p className='text-muted-foreground mt-9 text-center text-xs'>
              <a
                href='https://github.com/xueshijie007/nexus-ai'
                target='_blank'
                rel='noopener noreferrer'
                className='underline underline-offset-4'
              >
                {t('Source code')}
              </a>
              {' · AGPLv3'}
            </p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className='relative grid h-svh max-w-none'>
      <Link
        to='/'
        className='absolute top-4 left-4 z-10 flex items-center gap-2 transition-opacity hover:opacity-80 sm:top-8 sm:left-8'
      >
        <div className='relative h-8 w-8'>
          {loading ? (
            <Skeleton className='absolute inset-0 rounded-full' />
          ) : (
            <img
              src={logo}
              alt={t('Logo')}
              className='h-8 w-8 rounded-full object-cover'
            />
          )}
        </div>
        {loading ? (
          <Skeleton className='h-6 w-24' />
        ) : (
          <h1 className='text-xl font-medium'>{systemName}</h1>
        )}
      </Link>
      <div className='container flex items-center pt-16 sm:pt-0'>
        <div className='mx-auto flex w-full flex-col justify-center space-y-2 px-4 py-8 sm:w-[480px] sm:p-8'>
          {children}
        </div>
      </div>
    </div>
  )
}
