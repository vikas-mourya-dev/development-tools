import { flushSync } from 'react-dom';

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void> };
};

/** Runs a state update inside a cross-fade where the browser supports it. */
export function withViewTransition(update: () => void) {
  const doc = document as ViewTransitionDocument;
  if (!doc.startViewTransition) {
    update();
    return;
  }
  // `ready` rejects when a newer transition replaces this one, which is fine.
  doc.startViewTransition(() => flushSync(update)).ready.catch(() => undefined);
}
