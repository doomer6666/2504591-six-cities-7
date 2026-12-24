import * as matchers from '@testing-library/jest-dom/matchers';
import { expect } from 'vitest';

expect.extend(matchers);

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
