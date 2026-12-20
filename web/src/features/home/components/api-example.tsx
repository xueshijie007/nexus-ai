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

import { CopyButton } from '@/components/copy-button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export function ApiExample() {
  const { t } = useTranslation()
  // Use the current gateway origin, never a production hostname or a real credential.
  const baseUrl = `${window.location.origin}/v1`
  const examples = {
    Python: `import os\nfrom openai import OpenAI\n\nclient = OpenAI(\n    base_url="${baseUrl}",\n    api_key=os.environ["NEXUS_API_KEY"],\n)\n\nresponse = client.chat.completions.create(\n    model="YOUR_MODEL_ID",\n    messages=[{"role": "user", "content": "Hello!"}],\n)\nprint(response.choices[0].message.content)`,
    cURL: `curl "${baseUrl}/chat/completions" \\\n  -H "Authorization: Bearer $NEXUS_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "model": "YOUR_MODEL_ID",\n    "messages": [\n      {"role": "user", "content": "Hello!"}\n    ]\n  }'`,
  }
  return (
    <div className='nexus-code min-w-0'>
      <Tabs defaultValue='Python'>
        <div className='flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4'>
          <TabsList aria-label={t('API example language')}>
            {Object.keys(examples).map((language) => (
              <TabsTrigger key={language} value={language}>
                {language}
              </TabsTrigger>
            ))}
          </TabsList>
          <span className='font-mono text-xs text-slate-400'>
            POST /v1/chat/completions
          </span>
        </div>
        {Object.entries(examples).map(([language, code]) => (
          <TabsContent
            key={language}
            value={language}
            className='relative min-w-0'
          >
            <CopyButton
              value={code}
              className='absolute top-3 right-3 text-slate-300 hover:bg-white/10 hover:text-white'
              aria-label={t('Copy API example')}
            />
            <pre className='overflow-x-auto px-6 py-7 pr-14 text-xs leading-7 text-indigo-100 sm:text-sm'>
              <code>{code}</code>
            </pre>
          </TabsContent>
        ))}
      </Tabs>
      <p className='border-t border-white/10 px-6 py-4 text-xs leading-6 text-slate-400'>
        {t(
          'Example only. Replace YOUR_MODEL_ID with a model that supports Chat Completions. Set NEXUS_API_KEY before running.'
        )}
      </p>
    </div>
  )
}
