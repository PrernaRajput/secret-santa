import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import express from 'express';
import { createServer, request, type Server } from 'node:http';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { brotliCompressSync, brotliDecompressSync, gzipSync, gunzipSync } from 'node:zlib';
import { compressedAssets } from '../../../server/staticAssets';
import { compressAssets } from '../../../scripts/compressAssets';

describe('production asset delivery', () => {
  let dir: string;
  let server: Server;
  let port: number;
  const source = 'export const greeting = "Merry Christmas!";\n'.repeat(100);

  beforeAll(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'santa-assets-'));
    await mkdir(path.join(dir, 'assets'));
    for (const name of ['app-abc.js', 'app-abc.css']) {
      await writeFile(path.join(dir, 'assets', name), source);
      await writeFile(path.join(dir, 'assets', `${name}.br`), brotliCompressSync(source));
      await writeFile(path.join(dir, 'assets', `${name}.gz`), gzipSync(source));
    }
    await writeFile(path.join(dir, 'assets', 'legacy.js'), source);
    const app = express();
    app.use(compressedAssets(dir));
    app.use(express.static(dir));
    app.get('/api/health', (_req, res) => res.json({ ok: true }));
    server = createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    port = (server.address() as { port: number }).port;
  });

  afterAll(async () => {
    if (server?.listening) await new Promise<void>((resolve, reject) => server.close(e => e ? reject(e) : resolve()));
    if (dir) await rm(dir, { recursive: true, force: true });
  });

  function get(url: string, headers: Record<string, string | undefined> = {}, method = 'GET') {
    return new Promise<{ status: number; headers: import('node:http').IncomingHttpHeaders; body: Buffer }>((resolve, reject) => {
      const req = request({ host: '127.0.0.1', port, path: url, headers, method }, res => {
        const chunks: Buffer[] = [];
        res.on('data', chunk => chunks.push(chunk));
        res.on('end', () => resolve({ status: res.statusCode!, headers: res.headers, body: Buffer.concat(chunks) }));
      });
      req.on('error', reject);
      req.end();
    });
  }

  it.each(['br', 'gzip'])('serves identical JavaScript using %s', async encoding => {
    const res = await get('/assets/app-abc.js?v=1', { 'Accept-Encoding': encoding });
    expect(res.status).toBe(200);
    expect(res.headers['content-encoding']).toBe(encoding);
    expect(res.headers.vary).toContain('Accept-Encoding');
    expect(res.headers['content-type']).toContain('javascript');
    expect((encoding === 'br' ? brotliDecompressSync(res.body) : gunzipSync(res.body)).toString()).toBe(source);
  });

  it('preserves CSS MIME type and HEAD semantics', async () => {
    const res = await get('/assets/app-abc.css', { 'Accept-Encoding': 'br' }, 'HEAD');
    expect(res.headers['content-type']).toContain('text/css');
    expect(res.headers['content-encoding']).toBe('br');
    expect(Number(res.headers['content-length'])).toBeGreaterThan(0);
    expect(res.body.length).toBe(0);
  });

  it.each([{}, { 'Accept-Encoding': 'identity' }, { 'Accept-Encoding': 'br;q=0,gzip;q=0' }])('supports uncompressed requests: %j', async headers => {
    const res = await get('/assets/app-abc.js', headers);
    expect(res.headers['content-encoding']).toBeUndefined();
    expect(res.body.toString()).toBe(source);
  });

  it('retains byte ranges and conditional requests', async () => {
    const range = await get('/assets/app-abc.js', { Range: 'bytes=0-9', 'Accept-Encoding': 'br' });
    expect(range.status).toBe(206);
    expect(range.headers['content-encoding']).toBeUndefined();
    expect(range.body.toString()).toBe(source.slice(0, 10));
    const first = await get('/assets/app-abc.js', { 'Accept-Encoding': 'br' });
    const cached = await get('/assets/app-abc.js', { 'Accept-Encoding': 'br', 'If-None-Match': first.headers.etag! });
    expect(cached.status).toBe(304);
    expect(cached.body.length).toBe(0);
  });

  it('falls back for older builds, missing files and APIs', async () => {
    const legacy = await get('/assets/legacy.js', { 'Accept-Encoding': 'br' });
    expect(legacy.headers['content-encoding']).toBeUndefined();
    expect(legacy.body.toString()).toBe(source);
    expect((await get('/assets/missing.js', { 'Accept-Encoding': 'br' })).status).toBe(404);
    const api = await get('/api/health', { 'Accept-Encoding': 'br' });
    expect(api.headers['content-encoding']).toBeUndefined();
    expect(JSON.parse(api.body.toString())).toEqual({ ok: true });
  });

  it('compresses finalized files, including CSS changed by later build hooks', async () => {
    const hook = compressAssets().writeBundle;
    if (typeof hook !== 'function') throw new Error('Missing compression build hook');
    await hook.call({} as never, { dir } as never, {
      'app-abc.css': { type: 'asset', fileName: 'assets/app-abc.css', source: 'stale in-memory CSS' },
    } as never);
    expect(brotliDecompressSync(await readFile(path.join(dir, 'assets/app-abc.css.br'))).toString()).toBe(source);
    expect(gunzipSync(await readFile(path.join(dir, 'assets/app-abc.css.gz'))).toString()).toBe(source);
  });
});
