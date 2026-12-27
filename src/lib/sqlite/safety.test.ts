import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect, it } from 'vitest';

// By default the library deletes the whole database when it can't be opened, for example because another tab is just
// closing. It can only be provoked in a browser, so this guards the option that prevents it, on both sides.
it('a failed open never deletes the database', () => {
  const worker = readFileSync('src/lib/sqlite/sqlite.worker.ts', 'utf8');
  expect(worker).toMatch(/const options = \{[^}]*preserveOnInitFailure: true/);
  const library = readFileSync(createRequire(import.meta.url).resolve('@sqlite.org/sqlite-wasm').replace(/node\.mjs$/, 'index.mjs'), 'utf8');
  expect(library).toMatch(/if \(options\.preserveOnInitFailure\) unregisterVfs/);
});
