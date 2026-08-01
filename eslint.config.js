// Flat config (ESLint 9). Projekt jest CommonJS — brak "type": "module" w package.json.
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier');

module.exports = [
  ...expoConfig,
  prettierConfig,
  {
    ignores: [
      'node_modules/**',
      'dist/**',
      '.expo/**',
      'ios/**',
      'android/**',
      'coverage/**',
      // Plik generowany przez `npm run db:types` — nie podlega regułom stylu.
      'src/types/database.ts',
    ],
  },
  {
    // Reguła architektury nr 1 z CLAUDE.md, egzekwowana maszynowo:
    // pliki tras nie mają prawa dotykać warstwy dostępu do danych.
    files: ['app/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@supabase/supabase-js',
              message:
                'Ekrany nie komunikują się z Supabase bezpośrednio. Użyj hooka z src/features/<domena>/hooks.ts.',
            },
            {
              name: '@/lib/supabase',
              message:
                'Ekrany nie komunikują się z Supabase bezpośrednio. Użyj hooka z src/features/<domena>/hooks.ts.',
            },
          ],
          patterns: [
            {
              group: ['**/lib/supabase', '**/features/*/api'],
              message:
                'Ekran korzysta z hooków (features/<domena>/hooks.ts), nigdy z warstwy api.ts ani z klienta Supabase.',
            },
          ],
        },
      ],
    },
  },
  {
    // Reguła architektury nr 2: klient Supabase jest tworzony i używany
    // wyłącznie w lib/supabase.ts oraz w warstwach api.ts poszczególnych domen.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/lib/supabase.ts', 'src/features/*/api.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@supabase/supabase-js',
              message:
                'Import Supabase dozwolony tylko w src/lib/supabase.ts i src/features/<domena>/api.ts.',
            },
          ],
        },
      ],
    },
  },
];
