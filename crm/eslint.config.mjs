import tsParser from '@typescript-eslint/parser'

import { importBoundaries } from './scripts/eslint-import-boundaries.mjs'

export default [
  {
    files: ['src/**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'],
    languageOptions: { parser: tsParser },
    linterOptions: { noInlineConfig: true },
    plugins: { crm: { rules: { 'import-boundaries': importBoundaries } } },
    rules: { 'crm/import-boundaries': 'error' },
  },
]
