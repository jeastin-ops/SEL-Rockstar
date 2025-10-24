module.exports = {
  // JavaScript files
  '*.{js,jsx}': [
    'eslint --fix',
    'prettier --write',
    'git add',
  ],

  // JSON files
  '*.json': [
    'prettier --write',
    'git add',
  ],

  // HTML files
  '*.html': [
    'prettier --write',
    'npm run validate:html',
    'git add',
  ],

  // Markdown files
  '*.md': [
    'prettier --write',
    'git add',
  ],

  // CSS files
  '*.css': [
    'prettier --write',
    'git add',
  ],

  // YAML files
  '*.{yml,yaml}': [
    'prettier --write',
    'git add',
  ],

  // Configuration files
  '*.config.{js,json}': [
    'prettier --write',
    'git add',
  ],
};
