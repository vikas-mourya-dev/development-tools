// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';
import { TextDecoder, TextEncoder } from 'util';
import { webcrypto } from 'crypto';

// Browser APIs the app uses that this version of jsdom does not provide.
Object.assign(global, { TextDecoder, TextEncoder });
Object.defineProperty(global, 'crypto', { value: webcrypto });
window.matchMedia = window.matchMedia || ((query: string) => ({ matches: false, media: query }) as MediaQueryList);
window.scrollTo = () => undefined;
HTMLCanvasElement.prototype.getContext = (() => ({ measureText: () => ({ width: 50 }) })) as any;
