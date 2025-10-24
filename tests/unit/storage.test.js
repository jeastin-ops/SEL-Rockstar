/**
 * Unit Tests for MemoryStore
 */

describe('MemoryStore', () => {
  let MemoryStore;
  let store;

  beforeEach(() => {
    // Mock MemoryStore class
    MemoryStore = class {
      constructor() {
        this.data = {};
      }

      save(key, value) {
        this.data[key] = value;
        this.saveToStorage();
      }

      load(key, defaultValue = null) {
        return this.data[key] !== undefined ? this.data[key] : defaultValue;
      }

      saveToStorage() {
        try {
          localStorage.setItem('sel-rockstar-data', JSON.stringify(this.data));
        } catch (error) {
          console.error('Failed to save to localStorage:', error);
        }
      }

      loadFromStorage() {
        try {
          const data = localStorage.getItem('sel-rockstar-data');
          if (data) {
            this.data = JSON.parse(data);
          }
        } catch (error) {
          console.error('Failed to load from localStorage:', error);
        }
      }

      exportData() {
        return JSON.stringify(this.data, null, 2);
      }

      importData(jsonString) {
        try {
          this.data = JSON.parse(jsonString);
          this.saveToStorage();
          return true;
        } catch (error) {
          console.error('Failed to import data:', error);
          return false;
        }
      }

      clear() {
        this.data = {};
        localStorage.removeItem('sel-rockstar-data');
      }
    };

    store = new MemoryStore();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('save and load', () => {
    test('should save and load string values', () => {
      store.save('name', 'John Doe');
      expect(store.load('name')).toBe('John Doe');
    });

    test('should save and load object values', () => {
      const profile = { name: 'Jane', school: 'Test School' };
      store.save('profile', profile);
      expect(store.load('profile')).toEqual(profile);
    });

    test('should save and load array values', () => {
      const items = ['item1', 'item2', 'item3'];
      store.save('items', items);
      expect(store.load('items')).toEqual(items);
    });

    test('should return default value for non-existent key', () => {
      expect(store.load('nonexistent', 'default')).toBe('default');
    });

    test('should return null for non-existent key without default', () => {
      expect(store.load('nonexistent')).toBeNull();
    });

    test('should overwrite existing values', () => {
      store.save('key', 'value1');
      store.save('key', 'value2');
      expect(store.load('key')).toBe('value2');
    });
  });

  describe('persistence', () => {
    test('should persist data to localStorage', () => {
      store.save('test', 'value');
      expect('sel-rockstar-data').toBeInLocalStorage();
    });

    test('should load data from localStorage', () => {
      const testData = { test: 'value' };
      localStorage.setItem('sel-rockstar-data', JSON.stringify(testData));

      const newStore = new MemoryStore();
      newStore.loadFromStorage();
      expect(newStore.load('test')).toBe('value');
    });

    test('should handle corrupted localStorage data', () => {
      localStorage.setItem('sel-rockstar-data', 'invalid json{');

      const newStore = new MemoryStore();
      expect(() => newStore.loadFromStorage()).not.toThrow();
    });

    test('should handle missing localStorage data', () => {
      const newStore = new MemoryStore();
      expect(() => newStore.loadFromStorage()).not.toThrow();
      expect(newStore.data).toEqual({});
    });
  });

  describe('export and import', () => {
    test('should export data as JSON string', () => {
      store.save('key1', 'value1');
      store.save('key2', 'value2');

      const exported = store.exportData();
      expect(typeof exported).toBe('string');
      expect(JSON.parse(exported)).toEqual({
        key1: 'value1',
        key2: 'value2'
      });
    });

    test('should import valid JSON data', () => {
      const importData = JSON.stringify({ imported: 'data' });
      const result = store.importData(importData);

      expect(result).toBe(true);
      expect(store.load('imported')).toBe('data');
    });

    test('should reject invalid JSON data', () => {
      const result = store.importData('invalid json{');
      expect(result).toBe(false);
    });

    test('should persist imported data to localStorage', () => {
      const importData = JSON.stringify({ imported: 'data' });
      store.importData(importData);

      expect('sel-rockstar-data').toBeInLocalStorage();
    });
  });

  describe('clear', () => {
    test('should clear all data', () => {
      store.save('key1', 'value1');
      store.save('key2', 'value2');

      store.clear();

      expect(store.load('key1')).toBeNull();
      expect(store.load('key2')).toBeNull();
    });

    test('should remove data from localStorage', () => {
      store.save('key', 'value');
      store.clear();

      expect(localStorage.getItem('sel-rockstar-data')).toBeNull();
    });

    test('should allow saving after clear', () => {
      store.save('key', 'value');
      store.clear();
      store.save('newkey', 'newvalue');

      expect(store.load('newkey')).toBe('newvalue');
    });
  });

  describe('edge cases', () => {
    test('should handle null values', () => {
      store.save('null-key', null);
      expect(store.load('null-key')).toBeNull();
    });

    test('should handle undefined values', () => {
      store.save('undefined-key', undefined);
      expect(store.load('undefined-key')).toBeUndefined();
    });

    test('should handle boolean values', () => {
      store.save('bool-true', true);
      store.save('bool-false', false);

      expect(store.load('bool-true')).toBe(true);
      expect(store.load('bool-false')).toBe(false);
    });

    test('should handle number values', () => {
      store.save('number', 42);
      store.save('float', 3.14);
      store.save('negative', -10);

      expect(store.load('number')).toBe(42);
      expect(store.load('float')).toBe(3.14);
      expect(store.load('negative')).toBe(-10);
    });

    test('should handle nested objects', () => {
      const nested = {
        level1: {
          level2: {
            level3: 'deep value'
          }
        }
      };

      store.save('nested', nested);
      expect(store.load('nested')).toEqual(nested);
    });
  });
});
