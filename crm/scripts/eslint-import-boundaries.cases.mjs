import assert from 'node:assert/strict'
import { test } from 'node:test'

import { ESLint } from 'eslint'

const eslint = new ESLint()

const cases = [
  [
    'MUI named import',
    'src/modules/journal/JournalPage.tsx',
    "import { Box } from '@mui/material'",
  ],
  [
    'MUI subpath type',
    'src/modules/journal/types.ts',
    "import type { BoxProps } from '@mui/material/Box'",
  ],
  [
    'MUI inline type',
    'src/modules/journal/types.ts',
    "export type Box = import('@mui/material/Box').BoxProps",
  ],
  ['MUI side effect', 'src/modules/journal/model.ts', "import '@mui/material/styles'"],
  ['MUI re-export', 'src/modules/journal/index.ts', "export * from '@mui/material'"],
  ['MUI dynamic import', 'src/modules/journal/model.ts', 'import(`@mui/material/Button`)'],
  [
    'MUI import equals',
    'src/modules/journal/model.ts',
    "import Button = require('@mui/material/Button')",
  ],
  ['MUI require', 'src/modules/journal/model.ts', "require('@mui/material/Button')"],
  [
    'foreign component alias',
    'src/modules/clients/model.ts',
    "import { JournalBoard } from '@/modules/journal/components/JournalBoard'",
  ],
  [
    'foreign component relative',
    'src/modules/clients/model.ts',
    "import('../journal/components/JournalBoard')",
  ],
  [
    'foreign module private model',
    'src/modules/clients/model.ts',
    "import('../journal/filterModel')",
  ],
  [
    'editor internals',
    'src/modules/journal/JournalPage.tsx',
    "import('./features/appointmentEditor/model')",
  ],
  [
    'editor cannot import parent entry',
    'src/modules/journal/features/appointmentEditor/model.ts',
    "import('../..')",
  ],
  [
    'mock transport from feature',
    'src/modules/journal/model.ts',
    "import('@/mocks/installMockApi')",
  ],
  ['dependency from lib to business', 'src/lib/example.ts', "import('../modules/clients/types')"],
  ['dependency from UI to business', 'src/ui/Button.tsx', "import('@/modules/clients/types')"],
  ['axios outside lib/api', 'src/modules/journal/api/example.ts', "import axios from 'axios'"],
  [
    'view bypasses hook',
    'src/modules/journal/JournalPage.tsx',
    "import { journalApi } from './api/journalApi'",
  ],
  [
    'allow MUI behind wrapper',
    'src/ui/Button.tsx',
    "import Button from '@mui/material/Button'",
    true,
  ],
  [
    'allow wrapper',
    'src/modules/journal/JournalPage.tsx',
    "import { Button } from '@/ui/Button'",
    true,
  ],
  [
    'allow public hook',
    'src/modules/journal/JournalPage.tsx',
    "import { useClients } from '@/modules/clients/hooks/useClients'",
    true,
  ],
  [
    'allow editor entry',
    'src/modules/journal/JournalPage.tsx',
    "import('./features/appointmentEditor')",
    true,
  ],
  [
    'allow own feature',
    'src/modules/journal/features/appointmentEditor/useAppointmentDialog.ts',
    "import('./model')",
    true,
  ],
  [
    'allow routing composition',
    'src/modules/shell/components/AppShell.tsx',
    "import('@/modules/clients/components/ClientsPage')",
    true,
  ],
  ['allow axios in transport', 'src/lib/api/httpClient.ts', "import axios from 'axios'", true],
]

for (const [name, filePath, source, allowed] of cases) {
  test(name, async () => {
    const [result] = await eslint.lintText(source, { filePath })
    assert.deepEqual(
      result.messages.map((message) => message.ruleId),
      allowed ? [] : ['crm/import-boundaries'],
    )
  })
}
