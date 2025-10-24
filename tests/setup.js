/**
 * Jest Test Setup
 * Runs before all tests
 */

// Mock localStorage
const localStorageMock = {
  store: {},
  getItem(key) {
    return this.store[key] || null;
  },
  setItem(key, value) {
    this.store[key] = value.toString();
  },
  removeItem(key) {
    delete this.store[key];
  },
  clear() {
    this.store = {};
  },
  get length() {
    return Object.keys(this.store).length;
  },
  key(index) {
    const keys = Object.keys(this.store);
    return keys[index] || null;
  }
};

global.localStorage = localStorageMock;

// Mock sessionStorage
global.sessionStorage = localStorageMock;

// Mock console methods to reduce noise in tests
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};

// Mock Web Speech API
global.webkitSpeechRecognition = class SpeechRecognition {
  constructor() {
    this.continuous = false;
    this.interimResults = false;
    this.lang = 'en-US';
    this.onresult = null;
    this.onerror = null;
    this.onend = null;
  }

  start() {
    if (this.onresult) {
      setTimeout(() => {
        this.onresult({
          results: [[{ transcript: 'test speech' }]]
        });
      }, 100);
    }
  }

  stop() {
    if (this.onend) {
      setTimeout(() => this.onend(), 50);
    }
  }

  abort() {
    this.stop();
  }
};

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  takeRecords() {
    return [];
  }
  unobserve() {}
};

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
};

// Add custom matchers
expect.extend({
  toBeInLocalStorage(received) {
    const pass = localStorage.getItem(received) !== null;
    return {
      pass,
      message: () =>
        pass
          ? `expected ${received} not to be in localStorage`
          : `expected ${received} to be in localStorage`,
    };
  },
});

// Reset mocks before each test
beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  jest.clearAllMocks();
});

// Cleanup after each test
afterEach(() => {
  document.body.innerHTML = '';
});
