module.exports = {
  ci: {
    collect: {
      url: ['http://localhost:8000/'],
      numberOfRuns: 3,
      startServerCommand: 'npm run dev',
      startServerReadyPattern: 'Serving HTTP',
      startServerReadyTimeout: 30000,
      settings: {
        preset: 'desktop',
        throttling: {
          rttMs: 40,
          throughputKbps: 10240,
          cpuSlowdownMultiplier: 1,
        },
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo', 'pwa'],
      },
    },
    assert: {
      assertions: {
        // Performance
        'categories:performance': ['error', { minScore: 0.9 }],
        'first-contentful-paint': ['warn', { maxNumericValue: 2000 }],
        'largest-contentful-paint': ['warn', { maxNumericValue: 2500 }],
        'cumulative-layout-shift': ['warn', { maxNumericValue: 0.1 }],
        'total-blocking-time': ['warn', { maxNumericValue: 300 }],
        'speed-index': ['warn', { maxNumericValue: 3000 }],

        // Accessibility
        'categories:accessibility': ['error', { minScore: 0.9 }],
        'color-contrast': 'error',
        'image-alt': 'error',
        'label': 'error',
        'link-name': 'error',
        'aria-required-attr': 'error',
        'aria-valid-attr': 'error',
        'button-name': 'error',
        'document-title': 'error',
        'html-has-lang': 'error',
        'meta-viewport': 'error',

        // Best Practices
        'categories:best-practices': ['error', { minScore: 0.9 }],
        'no-vulnerable-libraries': 'error',
        'errors-in-console': 'warn',
        'charset': 'error',

        // SEO
        'categories:seo': ['error', { minScore: 0.9 }],
        'meta-description': 'error',
        'http-status-code': 'error',
        'robots-txt': 'warn',

        // PWA (lower threshold as it's optional)
        'categories:pwa': ['warn', { minScore: 0.5 }],
        'viewport': 'error',
        'themed-omnibox': 'warn',
        'content-width': 'error',
      },
    },
    upload: {
      target: 'temporary-public-storage',
    },
  },
};
