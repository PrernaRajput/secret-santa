import path from 'node:path';
import { access } from 'node:fs/promises';
import type { RequestHandler } from 'express';

/** Serve byte-equivalent build artifacts; the normal static handler remains the fallback. */
export function compressedAssets(distDir: string): RequestHandler {
  return async (req, res, next) => {
    if (!['GET', 'HEAD'].includes(req.method) ||
        !/^\/assets\/[\w.-]+\.(?:js|css)$/.test(req.path)) {
      next();
      return;
    }
    res.vary('Accept-Encoding');
    // Preserve the existing byte-range behavior on the original asset.
    if (req.headers.range) {
      next();
      return;
    }
    const encoding = req.acceptsEncodings('br', 'gzip', 'identity');
    if (encoding !== 'br' && encoding !== 'gzip') {
      next();
      return;
    }
    const file = path.join(distDir, req.path.slice(1)) + (encoding === 'br' ? '.br' : '.gz');
    try {
      await access(file);
    } catch {
      next();
      return;
    }
    res.type(path.extname(req.path));
    res.setHeader('Content-Encoding', encoding);
    res.sendFile(file, (error) => {
      if (error) next(error);
    });
  };
}
