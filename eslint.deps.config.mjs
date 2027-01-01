import tsParser from '@typescript-eslint/parser';
import { dependencyUsage } from './libraries/runtime/src/project/dependency-rule.mjs';

export default [
  { ignores: ['**/node_modules/**', '**/.next/**', '**/.generated/**', '**/dist/**', '**/coverage/**', '**/next-env.d.ts'] },
  {
    files: ['{host,applications/*}/**/*.{ts,tsx,js,jsx,mjs,cjs,mts,cts}'],
    languageOptions: { parser: tsParser, parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { voyzu: { rules: { 'dependency-usage': dependencyUsage } } },
    rules: { 'voyzu/dependency-usage': ['error', {}] },
  },
  {
    files: ['{host,applications/*}/**/*.{tsx,jsx}'],
    rules: { 'voyzu/dependency-usage': ['error', { implicitDependencies: ['react'] }] },
  },
  {
    files: ['host/**/*'],
    rules: { 'voyzu/dependency-usage': ['error', {
      implicitDependencies: ['@voyzu/cli', 'next', 'typescript', '@types/node', '@types/react', '@types/react-dom', 'react', 'react-dom'],
    }] },
  },
];
