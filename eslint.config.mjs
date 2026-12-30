import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// Import boundaries of the web app (apps/web/docs/folder-structure.md).
// Each block replaces the previous one for the same files, so each repeats the full list.
const TANSTACK = {
  name: '@tanstack/react-query',
  message: 'Hooks are built from @/shared/query.',
};
const AXIOS = { name: 'axios', message: 'axios is imported only inside src/shared/api.' };
const API_CLIENT = {
  name: '@/shared/api',
  importNames: ['apiClient'],
  message: 'Only *.action.ts files call apiClient.',
};
const DTO = {
  group: ['ops-shared/dto'],
  allowTypeImports: true,
  message: 'Import DTO classes with `import type` only.',
};
const UI_LIBRARIES = {
  group: ['radix-ui', '@radix-ui/*', 'sonner', '@/shared/ui/*'],
  message: 'Import components from @/shared/ui.',
};
const DEEP = {
  group: ['@/features/*/*/*'],
  message: 'Import another feature through its index: @/features/<area>/<name>.',
};
const ACTIONS = {
  group: ['**/api/*.action'],
  message: 'Views and components read data through a hook, never an action.',
};
const AUTH = {
  group: ['@/features/common/auth'],
  message: 'Only app/ imports auth. Read the session through @/shared/access.',
};
const NO_FEATURES = {
  group: ['@/features', '@/features/**'],
  message: 'src/shared must not import from features.',
};

const rule = (paths, patterns) => ({
  'no-restricted-imports': ['error', { paths, patterns: [DTO, ...patterns] }],
});
const w = (glob) => [`apps/web/src/${glob}/**/*.{ts,tsx}`];
const webBlocks = [
  {
    files: w('app'),
    rules: rule([TANSTACK, AXIOS, API_CLIENT], [UI_LIBRARIES, DEEP, ACTIONS]),
  },
  {
    files: w('features'),
    rules: rule([TANSTACK, AXIOS, API_CLIENT], [UI_LIBRARIES, DEEP, AUTH, ACTIONS]),
  },
  {
    files: w('features/*/*/hooks'),
    rules: rule([TANSTACK, AXIOS, API_CLIENT], [UI_LIBRARIES, DEEP, AUTH]),
  },
  { files: w('features/*/*/api'), rules: rule([TANSTACK, AXIOS], [UI_LIBRARIES, DEEP, AUTH]) },
  { files: w('shared'), rules: rule([TANSTACK, AXIOS, API_CLIENT], [UI_LIBRARIES, NO_FEATURES]) },
  { files: w('shared/ui'), rules: rule([TANSTACK, AXIOS, API_CLIENT], [NO_FEATURES]) },
  { files: w('shared/query'), rules: rule([AXIOS, API_CLIENT], [UI_LIBRARIES, NO_FEATURES]) },
  { files: w('shared/api'), rules: rule([TANSTACK], [UI_LIBRARIES, NO_FEATURES]) },
  {
    files: ['apps/web/src/shared/access/*.action.ts'],
    rules: rule([TANSTACK, AXIOS], [UI_LIBRARIES, NO_FEATURES]),
  },
  {
    files: ['apps/web/src/**/__tests__/**', 'apps/web/src/**/testing/**'],
    rules: { 'no-restricted-imports': 'off' },
  },
];

export default tseslint.config(
  {
    ignores: [
      '**/dist/**',
      '**/node_modules/**',
      '**/.next*/**',
      '**/next-env.d.ts',
      '**/playwright-report/**',
      '**/test-results/**',
      'apps/web/src/shared/ui/shadcn/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  prettier,
  {
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: ['apps/web/src/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: { 'react-hooks/rules-of-hooks': 'error', 'react-hooks/exhaustive-deps': 'error' },
  },
  ...webBlocks,
);
