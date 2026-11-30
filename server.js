import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { timingSafeEqual } from 'node:crypto';

const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
]);

function authorized(request) {
  const user = process.env.DASHBOARD_USER;
  const pass = process.env.DASHBOARD_PASSWORD;
  // Authentication is enabled when either credential is configured; require both.
  if (!user && !pass) return true;
  if (!user || !pass) return false;
  const header = request.headers.authorization || '';
  if (!header.startsWith('Basic ')) return false;
  let decoded;
  try { decoded = Buffer.from(header.slice(6), 'base64').toString('utf8'); } catch { return false; }
  const split = decoded.indexOf(':');
  if (split < 0) return false;
  const gotUser = Buffer.from(decoded.slice(0, split));
  const gotPass = Buffer.from(decoded.slice(split + 1));
  const expectedUser = Buffer.from(user);
  const expectedPass = Buffer.from(pass);
  return gotUser.length === expectedUser.length && gotPass.length === expectedPass.length &&
    timingSafeEqual(gotUser, expectedUser) && timingSafeEqual(gotPass, expectedPass);
}

export function createApi(store, { host = '0.0.0.0', port = 3000 } = {}) {
  const server = createServer(async (request, response) => {
    response.setHeader('cache-control', 'no-store');
    response.setHeader('x-content-type-options', 'nosniff');
    response.setHeader('referrer-policy', 'no-referrer');
    const url = new URL(request.url, 'http://localhost');
    const send = (code, data, type = 'application/json; charset=utf-8') => {
      response.statusCode = code;
      response.setHeader('content-type', type);
      response.end(type.startsWith('application/json') ? JSON.stringify(data) : data);
    };

    // Railway's internal health probe must work without dashboard credentials.
    if (url.pathname === '/healthz') return send(200, { ok: true, service: 'sunwin-dashboard' });
    if (!authorized(request)) {
      response.setHeader('www-authenticate', 'Basic realm="Sunwin Dashboard"');
      return send(401, { error: 'Authentication required' });
    }
    if (request.method !== 'GET') return send(405, { error: 'Read-only API: GET only' });

    const asset = assets.get(url.pathname);
    if (asset) {
      try {
        const body = await readFile(new URL(`../public/${asset[0]}`, import.meta.url));
        response.statusCode = 200;
        response.setHeader('content-type', asset[1]);
        return response.end(body);
      } catch { return send(500, { error: 'Dashboard asset unavailable' }); }
    }

    const parts = url.pathname.split('/').filter(Boolean);
    if (url.pathname === '/health') return send(200, { games: store.list(), storageError: store.error?.message || null });
    if (url.pathname === '/games') return send(200, store.list());
    if (parts[0] !== 'games' || !parts[1]) return send(404, { error: 'Unknown endpoint' });
    const state = store.games.get(parts[1]);
    if (!state) return send(404, { error: 'Unknown game' });
    if (parts.length === 2) return send(200, state);
    if (!['history', 'results', 'latest', 'snapshot'].includes(parts[2])) return send(404, { error: 'Unknown endpoint' });
    let value = state[parts[2]];
    if (Array.isArray(value)) {
      const limit = Number(url.searchParams.get('limit') || 100);
      if (!Number.isInteger(limit) || limit < 1 || limit > 2000) return send(400, { error: 'limit must be an integer from 1 to 2000' });
      value = value.slice(-limit);
    }
    return send(200, { game: state.key, status: state.status, lastDataAt: state.lastDataAt, data: value });
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => { server.off('error', reject); resolve(server); });
  });
}
