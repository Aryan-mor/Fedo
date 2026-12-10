import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import { createNodeResolver, importX } from 'eslint-plugin-import-x';
import globals from 'globals';

export default defineConfig([
  globalIgnores(['dist/**', 'release/**']),
  js.configs.recommended,

  { files: ['renderer/**/*.js'], languageOptions: { globals: globals.browser } },
  { files: ['electron/**/*.js', 'build/**/*.js'], languageOptions: { sourceType: 'commonjs', globals: globals.node } },
  { files: ['*.mjs'], languageOptions: { globals: globals.node } },

  {
    plugins: { 'import-x': importX },
    settings: { 'import-x/resolver-next': [createNodeResolver()] },
    rules: {
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-var': 'error',
      'prefer-const': 'error',
      'object-shorthand': 'error',
      'no-else-return': 'error',
      'no-console': ['error', { allow: ['info', 'warn', 'error'] }],
      'no-warning-comments': ['error', { terms: ['todo!', 'fixme'], location: 'start' }],
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true, caughtErrors: 'none' }],
      // `catch {}` is used on purpose around optional browser and file APIs
      'no-empty': ['error', { allowEmptyCatch: true }],
      // the Persian/Arabic ranges contain U+FEFF literally
      'no-irregular-whitespace': ['error', { skipRegExps: true }],

      'import-x/first': 'error',
      'import-x/no-cycle': 'error',
      'import-x/no-duplicates': 'error',
      'import-x/no-self-import': 'error',
    },
  },

  // Temporary: pull request #7 rewrites the import block of editor.js. Once it is merged, move the
  // imports to the top, drop the two unused ones and delete this override.
  {
    files: ['renderer/src/editor.js'],
    rules: {
      'import-x/first': 'off',
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^(_|Transaction$|searchKeymap$)', caughtErrors: 'none' }],
    },
  },
]);
