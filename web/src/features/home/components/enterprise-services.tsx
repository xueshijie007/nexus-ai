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
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function EnterpriseServices(props: { contactUrl?: string }) {
  const { t } = useTranslation()
  const rawContact = props.contactUrl ?? import.meta.env.VITE_NEXUS_CONTACT_URL ?? ''
  let contactUrl: string | undefined
  try {
    const url = new URL(rawContact)
    const isEmail = url.protocol === 'mailto:' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(url.pathname) && !url.search && !url.hash
    if ((url.protocol === 'https:' && !url.username && !url.password) || isEmail) {
      contactUrl = url.href
    }
  } catch {
    // Missing or invalid operator configuration must not create a fake contact link.
  }
  const services = [
    { title: t('Enterprise knowledge bases'), detail: t('Discuss document search, access permissions, and knowledge maintenance.') },
    { title: t('Custom AI agents'), detail: t('Scope an agent around your workflow, tools, and approval requirements.') },
    { title: t('Office automation'), detail: t('Explore practical automation for recurring team tasks.') },
    { title: t('Enterprise training'), detail: t('Plan hands-on AI training and business collaboration.') },
  ]
  return (
    <section id='enterprise' className='nexus-container nexus-section' aria-labelledby='enterprise-title'>
      <div className='nexus-section-heading'>
        <div>
          <p className='nexus-eyebrow'>03 / {t('Business collaboration')}</p>
          <h2 id='enterprise-title'>{t('AI services for your team')}</h2>
        </div>
        <p>{t('These services are available for consultation only. Scope, delivery, and pricing are agreed separately.')}</p>
      </div>
      <div className='nexus-enterprise-grid'>
        {services.map((service) => (
          <Card key={service.title} className='nexus-enterprise-card'>
            <CardHeader><CardTitle>{service.title}</CardTitle></CardHeader>
            <CardContent className='text-muted-foreground leading-7'>{service.detail}</CardContent>
          </Card>
        ))}
      </div>
      <div className='mt-6'>
        {contactUrl ? (
          <Button render={<a href={contactUrl} rel='noopener noreferrer' />}>{t('Contact our team')}</Button>
        ) : (
          <p className='text-muted-foreground text-sm'>{t('The consultation contact is not configured yet.')}</p>
        )}
      </div>
    </section>
  )
}
