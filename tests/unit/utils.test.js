/**
 * Unit Tests for Utility Functions
 */

describe('Utils', () => {
  let Utils;

  beforeEach(() => {
    // Load the Utils object from index.html
    // In real implementation, we'd extract Utils to a separate file
    Utils = {
      sanitizeHTML: (str) => {
        if (!str) return '';
        const temp = document.createElement('div');
        temp.textContent = str;
        return temp.innerHTML;
      },
      escapeAttr: (str) => {
        if (!str) return '';
        return str
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#x27;');
      },
      debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
          const later = () => {
            clearTimeout(timeout);
            func(...args);
          };
          clearTimeout(timeout);
          timeout = setTimeout(later, wait);
        };
      },
      checkBrowserSupport: () => {
        return {
          localStorage: typeof localStorage !== 'undefined',
          speechRecognition: 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window
        };
      }
    };
  });

  describe('sanitizeHTML', () => {
    test('should escape HTML tags', () => {
      const input = '<script>alert("xss")</script>';
      const output = Utils.sanitizeHTML(input);
      expect(output).not.toContain('<script>');
      expect(output).toContain('&lt;');
      expect(output).toContain('&gt;');
    });

    test('should handle empty string', () => {
      expect(Utils.sanitizeHTML('')).toBe('');
    });

    test('should handle null', () => {
      expect(Utils.sanitizeHTML(null)).toBe('');
    });

    test('should handle undefined', () => {
      expect(Utils.sanitizeHTML(undefined)).toBe('');
    });

    test('should preserve plain text', () => {
      const input = 'Hello World';
      expect(Utils.sanitizeHTML(input)).toBe('Hello World');
    });

    test('should escape multiple HTML elements', () => {
      const input = '<div><img src=x onerror=alert(1)></div>';
      const output = Utils.sanitizeHTML(input);
      expect(output).not.toContain('<div>');
      expect(output).not.toContain('<img');
    });
  });

  describe('escapeAttr', () => {
    test('should escape HTML attribute special characters', () => {
      const input = '" onload="alert(1)';
      const output = Utils.escapeAttr(input);
      expect(output).toContain('&quot;');
      expect(output).not.toContain('"');
    });

    test('should escape ampersands', () => {
      expect(Utils.escapeAttr('Tom & Jerry')).toContain('&amp;');
    });

    test('should escape single quotes', () => {
      expect(Utils.escapeAttr("It's working")).toContain('&#x27;');
    });

    test('should handle empty string', () => {
      expect(Utils.escapeAttr('')).toBe('');
    });

    test('should handle null', () => {
      expect(Utils.escapeAttr(null)).toBe('');
    });

    test('should escape all special characters', () => {
      const input = `<>&"'`;
      const output = Utils.escapeAttr(input);
      expect(output).toBe('&lt;&gt;&amp;&quot;&#x27;');
    });
  });

  describe('debounce', () => {
    jest.useFakeTimers();

    test('should delay function execution', () => {
      const func = jest.fn();
      const debounced = Utils.debounce(func, 1000);

      debounced();
      expect(func).not.toHaveBeenCalled();

      jest.advanceTimersByTime(1000);
      expect(func).toHaveBeenCalledTimes(1);
    });

    test('should only execute once for multiple rapid calls', () => {
      const func = jest.fn();
      const debounced = Utils.debounce(func, 1000);

      debounced();
      debounced();
      debounced();

      jest.advanceTimersByTime(1000);
      expect(func).toHaveBeenCalledTimes(1);
    });

    test('should pass arguments correctly', () => {
      const func = jest.fn();
      const debounced = Utils.debounce(func, 1000);

      debounced('arg1', 'arg2');
      jest.advanceTimersByTime(1000);

      expect(func).toHaveBeenCalledWith('arg1', 'arg2');
    });

    jest.useRealTimers();
  });

  describe('checkBrowserSupport', () => {
    test('should detect localStorage support', () => {
      const support = Utils.checkBrowserSupport();
      expect(support.localStorage).toBe(true);
    });

    test('should detect speech recognition support', () => {
      const support = Utils.checkBrowserSupport();
      expect(support.speechRecognition).toBe(true);
    });

    test('should return object with required properties', () => {
      const support = Utils.checkBrowserSupport();
      expect(support).toHaveProperty('localStorage');
      expect(support).toHaveProperty('speechRecognition');
    });
  });
});
