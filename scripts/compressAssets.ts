import { promisify } from 'node:util';
import { brotliCompress, gzip } from 'node:zlib';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Plugin } from 'vite';

const brotliAsync = promisify(brotliCompress);
const gzipAsync = promisify(gzip);

/** Precompress text assets once at build time, never on the request path. */
export function compressAssets(): Plugin {
  return {
    name: 'precompress-text-assets',
    apply: 'build',
    async writeBundle(options, bundle) {
      if (!options.dir) return;
      for (const asset of Object.values(bundle)) {
        if (!/\.(?:js|css)$/.test(asset.fileName)) continue;
        // Vite can finalize CSS after generateBundle. Read the exact emitted bytes.
        const file = path.resolve(options.dir, asset.fileName);
        const input = await readFile(file);
        const [br, gz] = await Promise.all([brotliAsync(input), gzipAsync(input)]);
        await Promise.all([writeFile(`${file}.br`, br), writeFile(`${file}.gz`, gz)]);
      }
    },
  };
}
