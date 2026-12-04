import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { signSession, verifySession, verifyTotp } from './totp.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(process.env.DIST_DIR || path.join(__dirname, '..', 'dist'));
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(__dirname, '..', 'data'));
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const CONTENT_FILE = path.join(DATA_DIR, 'content.json');

const PORT = Number(process.env.PORT || 3000);
const TOTP_SECRET = (process.env.ADMIN_TOTP_SECRET || '').trim();
const SESSION_SECRET = (process.env.ADMIN_SESSION_SECRET || '').trim();
const SECURE_COOKIE = process.env.COOKIE_SECURE !== 'false';
const SESSION_COOKIE = 'mennovg_admin';
const SESSION_MAX_AGE = 7 * 24 * 3600;
const MAX_JSON_BYTES = 256 * 1024; // 256 KB
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

// Simple in-memory login rate limiter: 5 failed attempts per 15 min per IP.
const loginAttempts = new Map();
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_FAILS = 5;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.ico': 'image/x-icon',
};

const ALLOWED_UPLOAD_SLOTS = {
  'og-image': { filename: 'og-image.png', mime: 'image/png' },
  'favicon-32': { filename: 'favicon-32.png', mime: 'image/png' },
  'apple-touch-icon': { filename: 'apple-touch-icon.png', mime: 'image/png' },
};

/**
 * Client IP for rate limiting. X-Forwarded-For is client-controlled, so it is only trusted when the
 * server sits behind a reverse proxy that sets it (TRUST_PROXY=1, e.g. Caddy). Otherwise anyone could
 * send a fresh fake IP per request and dodge the login rate limit.
 */
const TRUST_PROXY = process.env.TRUST_PROXY === '1';
function getClientIp(req) {
  if (TRUST_PROXY) {
    const fwd = req.headers['x-forwarded-for'];
    const first = typeof fwd === 'string' ? fwd.split(',')[0].trim() : '';
    if (first) return first;
  }
  return req.socket.remoteAddress || 'unknown';
}

/** Parse a JSON request body; returns undefined (caller answers 400) when it is not valid JSON. */
function parseJsonBody(raw, fallback) {
  const text = raw.toString('utf8');
  if (!text && fallback !== undefined) return fallback;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function isRateLimited(ip) {
  const entry = loginAttempts.get(ip);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    loginAttempts.delete(ip);
    return false;
  }
  return entry.count >= RATE_MAX_FAILS;
}

function recordLoginFail(ip) {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

function isAuthenticated(req) {
  if (!SESSION_SECRET) return false;
  const cookies = parseCookies(req);
  return verifySession(cookies[SESSION_COOKIE], SESSION_SECRET);
}

function readBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(body);
}

async function readContent() {
  try {
    const raw = await fs.readFile(CONTENT_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

async function writeContent(data) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${CONTENT_FILE}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tmp, CONTENT_FILE);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

/** Inject saved SEO/OG/favicon overrides into index.html between SEO_HEAD_START and SEO_HEAD_END. */
async function renderIndexHtml() {
  const template = await fs.readFile(path.join(DIST_DIR, 'index.html'), 'utf8');
  const content = await readContent();
  const seo = content.seo || {};
  const hasOgImage = await fileExists(path.join(UPLOADS_DIR, 'og-image.png'));
  const hasFavicon = await fileExists(path.join(UPLOADS_DIR, 'favicon-32.png'));
  const hasAppleTouch = await fileExists(path.join(UPLOADS_DIR, 'apple-touch-icon.png'));

  const title = seo.title || 'Menno van Ginkel — Solarpunk Maker Studio & Indie Projects';
  const description =
    seo.description ||
    'Menno van Ginkel — second-brain & agentic knowledge architect, indie builder. Creator of GardenLayer, DungeonTracker, and EV Shortlist.';
  const ogTitle = seo.ogTitle || title;
  const ogDescription = seo.ogDescription || description;
  const canonical = seo.canonical || 'https://menno.vg/';
  const twitterHandle = seo.twitterHandle || '@zkMenno';
  const cacheBust = content.updatedAt ? `?v=${encodeURIComponent(String(content.updatedAt))}` : '';
  const ogImageUrl = hasOgImage ? `https://menno.vg/uploads/og-image.png${cacheBust}` : seo.ogImageUrl || '';

  const me = (content.stations && content.stations.me) || {};
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': 'https://menno.vg/#person',
        name: me.title || 'Menno van Ginkel',
        url: canonical,
        email: 'mailto:4440002+zkMenno@users.noreply.github.com',
        jobTitle: me.subtitle || 'Second-Brain & Agentic Knowledge Architect, Indie Builder',
        description: me.description || description,
        sameAs: [
          'https://www.linkedin.com/in/mennovg/',
          'https://github.com/zkMenno',
          'https://substack.com/@zkmenno',
          'https://x.com/zkMenno',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': 'https://menno.vg/#website',
        url: canonical,
        name: title,
        author: { '@id': 'https://menno.vg/#person' },
      },
      {
        '@type': 'SoftwareApplication',
        name: 'GardenLayer',
        applicationCategory: 'DesignApplication',
        operatingSystem: 'Web',
        url: 'https://app.gardenlayer.com',
        author: { '@id': 'https://menno.vg/#person' },
        description:
          'Map-first multi-user garden and permaculture site planner over aerial imagery with guilds, water systems, and shade layers.',
      },
      {
        '@type': 'SoftwareApplication',
        name: 'DungeonTracker',
        applicationCategory: 'GameApplication',
        operatingSystem: 'Web',
        url: 'https://dungeontracker.com',
        author: { '@id': 'https://menno.vg/#person' },
        description: 'Fast, offline-first D&D 5e character sheets, 3D dice, shared party table, and live DM screen.',
      },
      {
        '@type': 'SoftwareApplication',
        name: 'EV Shortlist',
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Web',
        url: 'https://github.com/zkMenno/EV-Shortlist',
        author: { '@id': 'https://menno.vg/#person' },
        description: 'Independent European used-EV finder with real-world range, charging speeds, and traceable data sources.',
      },
    ],
  };

  const headLines = [
    '<!-- SEO_HEAD_START -->',
    `    <title>${escapeHtml(title)}</title>`,
    `    <meta name="description" content="${escapeHtml(description)}" />`,
    `    <link rel="canonical" href="${escapeHtml(canonical)}" />`,
    `    <link rel="alternate" type="text/plain" title="LLMs.txt" href="https://menno.vg/llms.txt" />`,
    hasFavicon ? `    <link rel="icon" type="image/png" sizes="32x32" href="/uploads/favicon-32.png${cacheBust}" />` : '',
    hasAppleTouch
      ? `    <link rel="apple-touch-icon" sizes="180x180" href="/uploads/apple-touch-icon.png${cacheBust}" />`
      : '',
    `    <meta property="og:type" content="website" />`,
    `    <meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `    <meta property="og:site_name" content="Menno van Ginkel" />`,
    `    <meta property="og:title" content="${escapeHtml(ogTitle)}" />`,
    `    <meta property="og:description" content="${escapeHtml(ogDescription)}" />`,
    ogImageUrl ? `    <meta property="og:image" content="${escapeHtml(ogImageUrl)}" />` : '',
    ogImageUrl ? `    <meta property="og:image:width" content="1200" />` : '',
    ogImageUrl ? `    <meta property="og:image:height" content="630" />` : '',
    `    <meta name="twitter:card" content="${ogImageUrl ? 'summary_large_image' : 'summary'}" />`,
    twitterHandle ? `    <meta name="twitter:site" content="${escapeHtml(twitterHandle)}" />` : '',
    `    <meta name="twitter:title" content="${escapeHtml(ogTitle)}" />`,
    `    <meta name="twitter:description" content="${escapeHtml(ogDescription)}" />`,
    ogImageUrl ? `    <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />` : '',
    `    <script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
    '    <!-- SEO_HEAD_END -->',
  ].filter(Boolean);

  return template.replace(
    /<!-- SEO_HEAD_START -->[\s\S]*?<!-- SEO_HEAD_END -->/,
    headLines.join('\n'),
  );
}

async function renderLlmsTxt() {
  const base = await fs.readFile(path.join(DIST_DIR, 'llms.txt'), 'utf8');
  const content = await readContent();
  const extra = content.seo && typeof content.seo.llmsExtra === 'string' ? content.seo.llmsExtra.trim() : '';
  if (!extra) return base;
  return `${base.trimEnd()}\n\n## Additional Notes\n${extra}\n`;
}

function isPngBuffer(buf) {
  return (
    buf.length > 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  );
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);

    if (pathname === '/healthz') {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('ok');
      return;
    }

    // --- Public content endpoint ---
    if (pathname === '/api/content' && req.method === 'GET') {
      const content = await readContent();
      const hasOgImage = await fileExists(path.join(UPLOADS_DIR, 'og-image.png'));
      const hasFavicon = await fileExists(path.join(UPLOADS_DIR, 'favicon-32.png'));
      sendJson(res, 200, { ...content, assets: { hasOgImage, hasFavicon } });
      return;
    }

    // --- Admin auth endpoints ---
    if (pathname === '/api/admin/me' && req.method === 'GET') {
      sendJson(res, 200, {
        authenticated: isAuthenticated(req),
        configured: Boolean(TOTP_SECRET && SESSION_SECRET),
      });
      return;
    }

    if (pathname === '/api/admin/login' && req.method === 'POST') {
      const ip = getClientIp(req);
      if (isRateLimited(ip)) {
        sendJson(res, 429, { error: 'Too many failed attempts. Please wait 15 minutes.' });
        return;
      }
      if (!TOTP_SECRET || !SESSION_SECRET) {
        sendJson(res, 503, { error: 'Admin TOTP is not configured on the server yet.' });
        return;
      }
      const raw = await readBody(req, 4096);
      const body = parseJsonBody(raw, {});
      if (body === undefined) {
        sendJson(res, 400, { error: 'Invalid JSON' });
        return;
      }
      const code = body && typeof body === 'object' ? body.code : undefined;
      if (!verifyTotp(String(code || ''), TOTP_SECRET, 1)) {
        recordLoginFail(ip);
        sendJson(res, 401, { error: 'Invalid 6-digit code. Check your authenticator app and try again.' });
        return;
      }
      loginAttempts.delete(ip);
      const token = signSession(SESSION_SECRET, SESSION_MAX_AGE);
      const cookieFlags = [
        `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
        'Path=/',
        'HttpOnly',
        'SameSite=Strict',
        `Max-Age=${SESSION_MAX_AGE}`,
        SECURE_COOKIE ? 'Secure' : '',
      ]
        .filter(Boolean)
        .join('; ');
      sendJson(res, 200, { authenticated: true }, { 'Set-Cookie': cookieFlags });
      return;
    }

    if (pathname === '/api/admin/logout' && req.method === 'POST') {
      const clear = `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${SECURE_COOKIE ? '; Secure' : ''}`;
      sendJson(res, 200, { authenticated: false }, { 'Set-Cookie': clear });
      return;
    }

    // --- Admin save content ---
    if (pathname === '/api/admin/content' && req.method === 'PUT') {
      if (!isAuthenticated(req)) {
        sendJson(res, 401, { error: 'Unauthorized' });
        return;
      }
      const raw = await readBody(req, MAX_JSON_BYTES);
      const parsed = parseJsonBody(raw);
      if (parsed === undefined) {
        sendJson(res, 400, { error: 'Invalid JSON' });
        return;
      }
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        sendJson(res, 400, { error: 'Invalid content payload' });
        return;
      }
      const next = {
        hud: parsed.hud && typeof parsed.hud === 'object' ? parsed.hud : {},
        stations: parsed.stations && typeof parsed.stations === 'object' ? parsed.stations : {},
        seo: parsed.seo && typeof parsed.seo === 'object' ? parsed.seo : {},
        updatedAt: Date.now(),
      };
      await writeContent(next);
      sendJson(res, 200, { ok: true, updatedAt: next.updatedAt });
      return;
    }

    // --- Admin upload pre-resized PNG (og-image, favicon-32, apple-touch-icon) ---
    if (pathname === '/api/admin/upload' && req.method === 'POST') {
      if (!isAuthenticated(req)) {
        sendJson(res, 401, { error: 'Unauthorized' });
        return;
      }
      const slot = url.searchParams.get('slot') || '';
      const spec = ALLOWED_UPLOAD_SLOTS[slot];
      if (!spec) {
        sendJson(res, 400, { error: 'Invalid upload slot' });
        return;
      }
      const buf = await readBody(req, MAX_UPLOAD_BYTES);
      if (!isPngBuffer(buf)) {
        sendJson(res, 400, { error: 'Only resized PNG uploads are accepted.' });
        return;
      }
      await fs.mkdir(UPLOADS_DIR, { recursive: true });
      const target = path.join(UPLOADS_DIR, spec.filename);
      const tmp = `${target}.tmp`;
      await fs.writeFile(tmp, buf);
      await fs.rename(tmp, target);

      const content = await readContent();
      content.updatedAt = Date.now();
      await writeContent(content);

      sendJson(res, 200, { ok: true, url: `/uploads/${spec.filename}?v=${content.updatedAt}` });
      return;
    }

    // --- Uploaded assets ---
    if (pathname.startsWith('/uploads/') && (req.method === 'GET' || req.method === 'HEAD')) {
      const name = path.basename(pathname);
      const target = path.join(UPLOADS_DIR, name);
      if (!target.startsWith(UPLOADS_DIR) || !(await fileExists(target))) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const data = await fs.readFile(target);
      const ext = path.extname(name).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Cache-Control': 'public, max-age=300',
      });
      res.end(req.method === 'HEAD' ? undefined : data);
      return;
    }

    // --- Dynamic llms.txt ---
    if (pathname === '/llms.txt' && (req.method === 'GET' || req.method === 'HEAD')) {
      const txt = await renderLlmsTxt();
      res.writeHead(200, {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=300',
      });
      res.end(req.method === 'HEAD' ? undefined : txt);
      return;
    }

    // --- SPA HTML entry (/ and /admin) with server-injected SEO/OG/favicon ---
    if ((pathname === '/' || pathname === '/admin' || pathname === '/admin/') && (req.method === 'GET' || req.method === 'HEAD')) {
      const html = await renderIndexHtml();
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-cache',
      });
      res.end(req.method === 'HEAD' ? undefined : html);
      return;
    }

    // --- Static files from dist/ ---
    const safePath = path.normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, '');
    const filePath = path.join(DIST_DIR, safePath);
    if (filePath.startsWith(DIST_DIR) && (await fileExists(filePath))) {
      const stat = await fs.stat(filePath);
      if (stat.isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        const isHashedAsset = pathname.startsWith('/assets/');
        const data = await fs.readFile(filePath);
        res.writeHead(200, {
          'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
          'Cache-Control': isHashedAsset ? 'public, max-age=31536000, immutable' : 'public, max-age=3600',
        });
        res.end(req.method === 'HEAD' ? undefined : data);
        return;
      }
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  } catch (err) {
    if (err && err.message === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 413, { error: 'Upload too large (max 2 MB).' });
      return;
    }
    console.error('[mennovg-server]', err);
    sendJson(res, 500, { error: 'Internal server error' });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`mennovg server listening on :${PORT} (dist=${DIST_DIR}, data=${DATA_DIR})`);
});
