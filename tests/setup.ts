import '@testing-library/jest-dom/vitest';

// jsdom lacks layout; give the board a real size so pieces render, and polyfill ResizeObserver.
class RO {
  constructor(private cb: ResizeObserverCallback) {}
  observe() {
    this.cb([], this as unknown as ResizeObserver);
  }
  unobserve() {}
  disconnect() {}
}
(globalThis as unknown as { ResizeObserver: typeof RO }).ResizeObserver ??= RO;

const original = Element.prototype.getBoundingClientRect;
Element.prototype.getBoundingClientRect = function () {
  if ((this as HTMLElement).dataset?.testid === 'chessboard') {
    return { x: 0, y: 0, left: 0, top: 0, right: 640, bottom: 640, width: 640, height: 640, toJSON() {} } as DOMRect;
  }
  return original.call(this);
};

window.HTMLElement.prototype.scrollIntoView ??= function () {};
