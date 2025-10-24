module.exports = {
  env: {
    browser: true,
    es2021: true,
    node: true,
    jest: true,
  },
  extends: [
    'eslint:recommended',
    'plugin:security/recommended',
    'prettier',
  ],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
  plugins: [
    'security',
    'prettier',
  ],
  rules: {
    // Prettier integration
    'prettier/prettier': 'warn',

    // Best practices
    'no-console': ['warn', { allow: ['warn', 'error', 'info'] }],
    'no-debugger': 'warn',
    'no-alert': 'warn',
    'no-var': 'error',
    'prefer-const': 'error',
    'prefer-arrow-callback': 'warn',
    'prefer-template': 'warn',
    'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    'no-duplicate-imports': 'error',

    // Security
    'no-eval': 'error',
    'no-implied-eval': 'error',
    'no-new-func': 'error',
    'no-script-url': 'error',
    'security/detect-object-injection': 'off', // Too many false positives
    'security/detect-non-literal-fs-filename': 'off',

    // Code quality
    'eqeqeq': ['error', 'always'],
    'curly': ['error', 'all'],
    'brace-style': ['error', '1tbs'],
    'indent': ['error', 2, { SwitchCase: 1 }],
    'quotes': ['error', 'single', { avoidEscape: true }],
    'semi': ['error', 'always'],
    'comma-dangle': ['error', 'always-multiline'],
    'no-trailing-spaces': 'error',
    'eol-last': ['error', 'always'],

    // ES6+
    'arrow-spacing': 'error',
    'arrow-parens': ['error', 'always'],
    'template-curly-spacing': ['error', 'never'],
    'object-shorthand': ['error', 'always'],

    // Functions
    'func-style': ['warn', 'declaration', { allowArrowFunctions: true }],
    'max-params': ['warn', 5],
    'max-lines-per-function': ['warn', { max: 100, skipBlankLines: true, skipComments: true }],

    // Complexity
    'complexity': ['warn', 15],
    'max-depth': ['warn', 4],
    'max-nested-callbacks': ['warn', 3],

    // Comments
    'spaced-comment': ['error', 'always'],
    'multiline-comment-style': ['warn', 'starred-block'],

    // Naming conventions
    'camelcase': ['warn', { properties: 'never' }],
    'new-cap': ['error', { newIsCap: true, capIsNew: false }],

    // Arrays
    'array-bracket-spacing': ['error', 'never'],
    'array-callback-return': 'error',

    // Objects
    'object-curly-spacing': ['error', 'always'],
    'key-spacing': ['error', { beforeColon: false, afterColon: true }],
    'no-prototype-builtins': 'error',

    // Promises
    'no-promise-executor-return': 'error',
    'prefer-promise-reject-errors': 'error',

    // Async/Await
    'no-async-promise-executor': 'error',
    'no-await-in-loop': 'warn',
    'require-atomic-updates': 'error',
  },
  overrides: [
    {
      files: ['**/*.test.js', '**/*.spec.js'],
      env: {
        jest: true,
      },
      rules: {
        'no-console': 'off',
        'max-lines-per-function': 'off',
      },
    },
    {
      files: ['service-worker.js', 'pwa-init.js'],
      rules: {
        'no-console': 'off',
      },
    },
  ],
  ignorePatterns: [
    'node_modules/',
    'dist/',
    'build/',
    'coverage/',
    '*.min.js',
    'playwright-report/',
    '.lighthouseci/',
  ],
};
