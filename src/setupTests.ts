import * as matchers from '@testing-library/jest-dom/matchers';
import { expect } from 'vitest';

expect.extend(matchers);

//В Node 22+ глобальный localStorage самого Node может быть недоступен
const isStorageWorking = (storage: unknown): boolean =>
  typeof (storage as Storage | undefined)?.getItem === 'function';

if (!isStorageWorking(globalThis.localStorage)) {
  const items = new Map<string, string>();
  const memoryStorage: Storage = {
    get length() {
      return items.size;
    },
    key: (index: number) => [...items.keys()][index] ?? null,
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => {
      items.set(key, String(value));
    },
    removeItem: (key: string) => {
      items.delete(key);
    },
    clear: () => {
      items.clear();
    },
  };

  Object.defineProperty(globalThis, 'localStorage', {
    value: memoryStorage,
    configurable: true,
    writable: true,
  });
}

const NodeRequest = globalThis.Request;

if (typeof NodeRequest === 'function') {
  class RequestWithJsdomSignal extends NodeRequest {
    constructor(input: RequestInfo | URL, init?: RequestInit) {
      if (init?.signal) {
        const { signal, ...rest } = init;
        super(input, rest);
        Object.defineProperty(this, 'signal', {
          value: signal,
          writable: false,
          configurable: true,
        });
      } else {
        super(input, init);
      }
    }
  }

  globalThis.Request = RequestWithJsdomSignal;
}
