import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

const forbiddenMath = ['random', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2', 'sinh', 'cosh', 'tanh', 'exp', 'log', 'pow', 'sqrt', 'hypot', 'cbrt'].map(
  (property) => ({
    object: 'Math',
    property,
    message: 'src/sim must be deterministic: use integer/fixed-point helpers in src/sim/fixed.ts and the seeded RNG in src/sim/rng.ts.',
  }),
);

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'data-raw', 'reports'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  {
    files: ['src/ui/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: reactHooks.configs.recommended.rules,
  },
  {
    // Architecture rules from CLAUDE.md: the simulation is pure, deterministic TypeScript.
    files: ['src/sim/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['three', 'three/*'], message: 'src/sim may not import Three.js.' },
            { group: ['react', 'react-dom', 'react/*', 'react-dom/*'], message: 'src/sim may not import React.' },
            { group: ['**/render/**', '**/ui/**'], message: 'src/sim may not import render or ui code.' },
          ],
        },
      ],
      'no-restricted-properties': ['error', ...forbiddenMath],
      'no-restricted-globals': [
        'error',
        { name: 'document', message: 'No DOM in src/sim.' },
        { name: 'window', message: 'No DOM in src/sim.' },
        { name: 'performance', message: 'No wall clock in src/sim.' },
      ],
      'no-restricted-syntax': [
        'error',
        { selector: "NewExpression[callee.name='Date'][arguments.length=0]", message: 'No wall clock in src/sim.' },
        { selector: "CallExpression[callee.object.name='Date'][callee.property.name='now']", message: 'No wall clock in src/sim.' },
        { selector: 'ClassDeclaration', message: 'GameState must be plain serializable objects: no classes in src/sim.' },
      ],
    },
  },
  {
    files: ['src/render/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ group: ['**/ui/**'], message: 'render may not import ui.' }] }],
    },
  },
);
