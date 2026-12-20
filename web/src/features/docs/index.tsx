/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.
*/
import { Link } from '@tanstack/react-router'
import { BookOpen, Check, Code2, LifeBuoy } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { PublicLayout } from '@/components/layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

const endpoint = () =>
  typeof window === 'undefined' ? '/v1' : `${window.location.origin}/v1`

export function DeveloperDocs() {
  const { t } = useTranslation()
  const base = endpoint()
  const sections = [
    { id: 'quick-start', title: t('Quick start'), icon: BookOpen },
    { id: 'api', title: t('API reference'), icon: Code2 },
    { id: 'billing', title: t('Usage and billing'), icon: Check },
    { id: 'support', title: t('FAQ and support'), icon: LifeBuoy },
  ]

  return (
    <PublicLayout showMainContainer={false}>
      <main className='nexus-docs mx-auto w-full max-w-6xl px-5 pb-20 pt-28 md:px-8'>
        <div className='mb-12 max-w-3xl'>
          <p className='text-primary mb-3 text-xs font-semibold tracking-[0.2em] uppercase'>
            Nexus AI
          </p>
          <h1 className='text-4xl font-semibold tracking-tight md:text-5xl'>
            {t('Nexus AI Developer Docs')}
          </h1>
          <p className='text-muted-foreground mt-4 text-base leading-7'>
            {t('Connect your application to the models enabled by this Nexus AI instance through an OpenAI-compatible API.')}
          </p>
          <div className='mt-6 flex flex-wrap gap-2'>
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className='border-border/70 bg-background/70 hover:border-primary/50 rounded-full border px-3 py-1.5 text-sm transition-colors'
              >
                {section.title}
              </a>
            ))}
          </div>
        </div>

        <section id='quick-start' className='scroll-mt-28'>
          <Card className='border-border/70 bg-card/70 overflow-hidden'>
            <CardHeader>
              <CardTitle>{t('Quick start')}</CardTitle>
              <p className='text-muted-foreground text-sm'>
                {t('Create an account, generate an API key in the dashboard, and keep the key on your server.')}
              </p>
            </CardHeader>
            <CardContent className='grid gap-4 md:grid-cols-3'>
              {[
                ['1', t('Register and sign in'), t('Use the account pages to create a session.')],
                ['2', t('Create an API key'), t('Open Dashboard → API Keys and copy the key once.')],
                ['3', t('Call the API'), t('Use the base URL below and select a model returned by /v1/models.')],
              ].map(([number, title, detail]) => (
                <div key={number} className='border-border/60 bg-muted/20 rounded-xl border p-4'>
                  <span className='bg-primary/15 text-primary inline-flex size-7 items-center justify-center rounded-full text-sm font-semibold'>{number}</span>
                  <h3 className='mt-3 font-medium'>{title}</h3>
                  <p className='text-muted-foreground mt-1 text-sm leading-6'>{detail}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        <section id='api' className='mt-8 grid scroll-mt-28 gap-8 lg:grid-cols-[1fr_0.9fr]'>
          <Card className='border-border/70 bg-card/70'>
            <CardHeader>
              <CardTitle>{t('API reference')}</CardTitle>
              <p className='text-muted-foreground text-sm'>{t('Only models and routes enabled by the administrator are available.')}</p>
            </CardHeader>
            <CardContent className='space-y-5 text-sm'>
              <div><p className='font-medium'>{t('API base URL')}</p><code className='bg-muted mt-2 block rounded-lg px-3 py-2 font-mono text-xs'>{base}</code></div>
              <div><p className='font-medium'>GET /v1/models</p><p className='text-muted-foreground mt-1'>{t('List the models available to your API key.')}</p></div>
              <div><p className='font-medium'>POST /v1/chat/completions</p><p className='text-muted-foreground mt-1'>{t('Send a chat completion request. Set stream to true for server-sent events.')}</p></div>
              <div><p className='font-medium'>{t('Authentication')}</p><p className='text-muted-foreground mt-1'>{t('Send the key as Authorization: Bearer YOUR_API_KEY.')}</p></div>
            </CardContent>
          </Card>
          <Card className='border-border/70 bg-slate-950 text-slate-100'>
            <CardHeader><CardTitle className='text-slate-100'>Python</CardTitle></CardHeader>
            <CardContent><pre className='overflow-x-auto text-xs leading-6'><code>{`from openai import OpenAI\n\nclient = OpenAI(\n    api_key="YOUR_API_KEY",\n    base_url="${base}"\n)\n\nresponse = client.chat.completions.create(\n    model="YOUR_MODEL",\n    messages=[{"role": "user", "content": "Hello"}],\n)\nprint(response.choices[0].message.content)`}</code></pre></CardContent>
          </Card>
          <Card className='border-border/70 bg-slate-950 text-slate-100 lg:col-start-2'>
            <CardHeader><CardTitle className='text-slate-100'>JavaScript</CardTitle></CardHeader>
            <CardContent><pre className='overflow-x-auto text-xs leading-6'><code>{`const response = await fetch("${base}/chat/completions", {\n  method: "POST",\n  headers: {\n    "Content-Type": "application/json",\n    Authorization: "Bearer YOUR_API_KEY"\n  },\n  body: JSON.stringify({\n    model: "YOUR_MODEL",\n    messages: [{ role: "user", content: "Hello" }]\n  })\n});\nconsole.log(await response.json());`}</code></pre></CardContent>
          </Card>
        </section>

        <section id='billing' className='mt-8 scroll-mt-28'>
          <Card className='border-border/70 bg-card/70'>
            <CardHeader><CardTitle>{t('Usage and billing')}</CardTitle></CardHeader>
            <CardContent className='text-muted-foreground grid gap-4 text-sm leading-6 md:grid-cols-3'>
              <p>{t('Token usage and the effective model price are calculated from the configured model and pricing rules.')}</p>
              <p>{t('Check the model list and pricing page in this instance for current values; this document does not hard-code prices.')}</p>
              <p>{t('Errors are returned as JSON with an HTTP status and message. Review the response body before retrying a request.')}</p>
            </CardContent>
          </Card>
        </section>

        <section id='support' className='mt-8 scroll-mt-28'>
          <Card className='border-border/70 bg-card/70'>
            <CardHeader><CardTitle>{t('FAQ and support')}</CardTitle></CardHeader>
            <CardContent className='grid gap-5 text-sm md:grid-cols-2'>
              <div><h3 className='font-medium'>{t('Which models can I use?')}</h3><p className='text-muted-foreground mt-1'>{t('Use GET /v1/models or the model plaza to see the live list for your account.')}</p></div>
              <div><h3 className='font-medium'>{t('Why did a request fail?')}</h3><p className='text-muted-foreground mt-1'>{t('Check the HTTP status, model availability, balance, quota and request format.')}</p></div>
              <div><h3 className='font-medium'>{t('How do I get help?')}</h3><p className='text-muted-foreground mt-1'>{t('Use the configured business contact on the home page or contact the platform operator.')}</p></div>
              <div><Link to='/sign-in' className={cn('text-primary hover:underline')}>{t('Open the Nexus AI console')}</Link></div>
            </CardContent>
          </Card>
        </section>
      </main>
    </PublicLayout>
  )
}
