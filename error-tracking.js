/**
 * Error Tracking and Monitoring System
 * Supports Sentry and custom error logging
 */

class ErrorTracker {
  constructor(config = {}) {
    this.config = {
      dsn: config.dsn || null,
      environment: config.environment || 'production',
      release: config.release || '1.0.0',
      sampleRate: config.sampleRate || 1.0,
      tracesSampleRate: config.tracesSampleRate || 0.1,
      enableConsoleLogging: config.enableConsoleLogging || false,
      beforeSend: config.beforeSend || null,
      ignoreErrors: config.ignoreErrors || [
        'Non-Error promise rejection',
        'ResizeObserver loop limit exceeded',
        'Script error',
      ],
      denyUrls: config.denyUrls || [
        /extensions\//i,
        /^chrome:\/\//i,
        /^chrome-extension:\/\//i,
      ],
    };

    this.initialized = false;
    this.errorQueue = [];
    this.performanceMetrics = {
      errors: 0,
      warnings: 0,
      infos: 0,
    };

    this.init();
  }

  init() {
    // Set up global error handlers
    this.setupGlobalErrorHandlers();

    // Initialize Sentry if DSN provided
    if (this.config.dsn && window.Sentry) {
      this.initSentry();
    }

    // Set up console interceptors
    if (this.config.enableConsoleLogging) {
      this.setupConsoleInterceptors();
    }

    this.initialized = true;

    // Process queued errors
    this.processErrorQueue();
  }

  initSentry() {
    try {
      window.Sentry.init({
        dsn: this.config.dsn,
        environment: this.config.environment,
        release: `sel-rockstar@${this.config.release}`,
        sampleRate: this.config.sampleRate,
        tracesSampleRate: this.config.tracesSampleRate,

        integrations: [
          new window.Sentry.BrowserTracing(),
          new window.Sentry.Replay({
            maskAllText: true,
            blockAllMedia: true,
          }),
        ],

        beforeSend: (event, hint) => {
          // Filter out ignored errors
          if (this.shouldIgnoreError(event)) {
            return null;
          }

          // Add custom data
          event.extra = event.extra || {};
          event.extra.localStorage = this.getLocalStorageInfo();
          event.extra.userAgent = navigator.userAgent;
          event.extra.timestamp = new Date().toISOString();

          // Call custom beforeSend if provided
          if (this.config.beforeSend) {
            return this.config.beforeSend(event, hint);
          }

          return event;
        },

        ignoreErrors: this.config.ignoreErrors,
        denyUrls: this.config.denyUrls,
      });

      console.log('[ErrorTracker] Sentry initialized');
    } catch (error) {
      console.error('[ErrorTracker] Failed to initialize Sentry:', error);
    }
  }

  setupGlobalErrorHandlers() {
    // Handle uncaught errors
    window.addEventListener('error', (event) => {
      this.captureError(event.error || new Error(event.message), {
        type: 'uncaught_error',
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
      });
    });

    // Handle unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.captureError(
        event.reason instanceof Error ? event.reason : new Error(String(event.reason)),
        {
          type: 'unhandled_promise_rejection',
          promise: event.promise,
        }
      );
    });

    // Handle console errors (if enabled)
    const originalConsoleError = console.error;
    console.error = (...args) => {
      this.captureMessage(args.join(' '), 'error');
      originalConsoleError.apply(console, args);
    };
  }

  setupConsoleInterceptors() {
    const levels = ['log', 'warn', 'error', 'info'];

    levels.forEach((level) => {
      const original = console[level];

      console[level] = (...args) => {
        // Log to our system
        this.logToServer(level, args);

        // Call original
        original.apply(console, args);
      };
    });
  }

  captureError(error, context = {}) {
    if (!this.initialized) {
      this.errorQueue.push({ type: 'error', error, context });
      return;
    }

    // Update metrics
    this.performanceMetrics.errors++;

    // Log to console in development
    if (this.config.environment === 'development') {
      console.error('[ErrorTracker]', error, context);
    }

    // Send to Sentry
    if (window.Sentry) {
      window.Sentry.captureException(error, {
        contexts: {
          custom: context,
        },
        tags: {
          type: context.type || 'error',
        },
      });
    }

    // Send to custom endpoint
    this.sendToServer({
      type: 'error',
      error: this.serializeError(error),
      context,
      timestamp: Date.now(),
      url: window.location.href,
      userAgent: navigator.userAgent,
    });
  }

  captureMessage(message, level = 'info') {
    if (!this.initialized) {
      this.errorQueue.push({ type: 'message', message, level });
      return;
    }

    // Update metrics
    this.performanceMetrics[level + 's']++;

    // Send to Sentry
    if (window.Sentry) {
      window.Sentry.captureMessage(message, level);
    }

    // Send to custom endpoint
    this.sendToServer({
      type: 'message',
      message,
      level,
      timestamp: Date.now(),
      url: window.location.href,
    });
  }

  capturePerformance(metric) {
    if (window.Sentry) {
      window.Sentry.captureMessage(`Performance: ${metric.name}`, {
        level: 'info',
        extra: metric,
      });
    }

    this.sendToServer({
      type: 'performance',
      metric,
      timestamp: Date.now(),
    });
  }

  setUser(user) {
    if (window.Sentry) {
      window.Sentry.setUser({
        id: user.id || 'anonymous',
        email: user.email || undefined,
        username: user.name || undefined,
      });
    }
  }

  setContext(name, context) {
    if (window.Sentry) {
      window.Sentry.setContext(name, context);
    }
  }

  addBreadcrumb(breadcrumb) {
    if (window.Sentry) {
      window.Sentry.addBreadcrumb({
        message: breadcrumb.message,
        category: breadcrumb.category || 'default',
        level: breadcrumb.level || 'info',
        data: breadcrumb.data || {},
      });
    }
  }

  // Utility methods

  shouldIgnoreError(event) {
    if (!event.exception || !event.exception.values) {
      return false;
    }

    const errorMessage = event.exception.values[0].value;

    return this.config.ignoreErrors.some((pattern) => {
      if (typeof pattern === 'string') {
        return errorMessage.includes(pattern);
      }
      if (pattern instanceof RegExp) {
        return pattern.test(errorMessage);
      }
      return false;
    });
  }

  serializeError(error) {
    if (!(error instanceof Error)) {
      return { message: String(error) };
    }

    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
      cause: error.cause ? this.serializeError(error.cause) : undefined,
    };
  }

  getLocalStorageInfo() {
    try {
      return {
        used: JSON.stringify(localStorage).length,
        itemCount: localStorage.length,
      };
    } catch {
      return { error: 'Unable to access localStorage' };
    }
  }

  logToServer(level, args) {
    this.sendToServer({
      type: 'console',
      level,
      message: args.map(String).join(' '),
      timestamp: Date.now(),
    });
  }

  sendToServer(data) {
    // Send to custom logging endpoint
    const endpoint = '/api/logs'; // Configure your endpoint

    // Only send in production or if configured
    if (this.config.environment !== 'production') {
      return;
    }

    // Use sendBeacon for reliability
    if (navigator.sendBeacon) {
      navigator.sendBeacon(endpoint, JSON.stringify(data));
    } else {
      // Fallback to fetch
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        keepalive: true,
      }).catch(() => {
        // Ignore fetch errors
      });
    }
  }

  processErrorQueue() {
    while (this.errorQueue.length > 0) {
      const item = this.errorQueue.shift();

      if (item.type === 'error') {
        this.captureError(item.error, item.context);
      } else if (item.type === 'message') {
        this.captureMessage(item.message, item.level);
      }
    }
  }

  getMetrics() {
    return {
      ...this.performanceMetrics,
      initialized: this.initialized,
      sentryActive: !!window.Sentry,
    };
  }

  // Performance monitoring
  startTransaction(name, op = 'custom') {
    if (window.Sentry) {
      return window.Sentry.startTransaction({ name, op });
    }

    // Fallback: use Performance API
    return {
      name,
      startTime: performance.now(),
      finish: () => {
        const duration = performance.now() - this.startTime;
        this.capturePerformance({
          name,
          duration,
          op,
        });
      },
    };
  }

  // Clean up
  destroy() {
    if (window.Sentry) {
      window.Sentry.close();
    }
    this.initialized = false;
  }
}

// Export for use
window.ErrorTracker = ErrorTracker;

// Auto-initialize with defaults
window.errorTracker = new ErrorTracker({
  environment: window.location.hostname === 'localhost' ? 'development' : 'production',
  release: '1.0.0',
  enableConsoleLogging: false,
  // dsn: 'YOUR_SENTRY_DSN_HERE', // Uncomment and add your Sentry DSN
});

// Monitor Core Web Vitals
if ('PerformanceObserver' in window) {
  try {
    // Largest Contentful Paint (LCP)
    const lcpObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1];

      window.errorTracker.capturePerformance({
        name: 'LCP',
        value: lastEntry.renderTime || lastEntry.loadTime,
        rating: lastEntry.renderTime < 2500 ? 'good' : lastEntry.renderTime < 4000 ? 'needs-improvement' : 'poor',
      });
    });

    lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

    // First Input Delay (FID)
    const fidObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry) => {
        window.errorTracker.capturePerformance({
          name: 'FID',
          value: entry.processingStart - entry.startTime,
          rating: entry.processingStart - entry.startTime < 100 ? 'good' : entry.processingStart - entry.startTime < 300 ? 'needs-improvement' : 'poor',
        });
      });
    });

    fidObserver.observe({ entryTypes: ['first-input'] });

    // Cumulative Layout Shift (CLS)
    let clsValue = 0;
    const clsObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) {
          clsValue += entry.value;
        }
      }
    });

    clsObserver.observe({ entryTypes: ['layout-shift'] });

    // Report CLS on page unload
    window.addEventListener('beforeunload', () => {
      window.errorTracker.capturePerformance({
        name: 'CLS',
        value: clsValue,
        rating: clsValue < 0.1 ? 'good' : clsValue < 0.25 ? 'needs-improvement' : 'poor',
      });
    });
  } catch (error) {
    console.warn('[ErrorTracker] Failed to set up performance monitoring:', error);
  }
}

console.log('[ErrorTracker] Error tracking initialized');
