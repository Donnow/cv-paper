import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { createLogger, createServer } from 'vite';

test('cold Vite startup optimizes the Preact JSX runtime without warnings', { timeout: 15000 }, async t => {
  const cacheDir = await mkdtemp(join(tmpdir(), 'cv-paper-vite-'));
  t.after(() => rm(cacheDir, { recursive: true, force: true }));

  const diagnostics = [];
  const logger = createLogger('silent');
  for (const level of ['warn', 'warnOnce', 'error']) {
    logger[level] = message => diagnostics.push(message);
  }

  const server = await createServer({
    cacheDir,
    customLogger: logger,
    server: { host: '127.0.0.1', port: 0, watch: null, ws: false },
  });
  try {
    await server.listen();
    const baseURL = server.resolvedUrls.local[0];
    const page = await fetch(baseURL, { signal: t.signal });
    assert.equal(page.status, 200);
    assert.match(await page.text(), /\/src\/main\.jsx/);

    const component = await fetch(new URL('/src/components/Resume.jsx', baseURL), { signal: t.signal });
    assert.equal(component.status, 200);
    const code = await component.text();
    const runtimePath = code.match(/"([^"]*\/deps\/preact_jsx-dev-runtime\.js[^"]*)"/)?.[1];
    assert.ok(runtimePath, 'Resume.jsx should import the optimized Preact runtime');
    const runtime = await fetch(new URL(runtimePath, baseURL), { signal: t.signal });
    assert.equal(runtime.status, 200);
    assert.match(await runtime.text(), /jsxDEV/);
    assert.deepEqual(diagnostics, []);
  } finally {
    await server.close();
  }
});
