import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, 'public');

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.mp4': 'video/mp4',
  '.wav': 'audio/wav',
};

function getPublicOrigin(req) {
  const configured = (process.env.PUBLIC_BASE_URL || '').trim().replace(/\/+$/, '');
  if (configured) return configured;
  const domain = (process.env.FRONTEND_DOMAIN || '').trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  const forwardedHost = String(req.headers['x-forwarded-host'] || '').split(',')[0].trim();
  const host = forwardedHost || req.headers.host || domain || `127.0.0.1:${PORT}`;
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host);
  const proto = forwardedProto || (isLocal ? 'http' : 'https');
  return `${proto}://${host}`;
}

function parseCookies(cookieHeader) {
  const map = {};
  if (!cookieHeader) return map;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      map[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
    }
  }
  return map;
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
}

function redirect(res, location, setCookie = null) {
  const headers = {
    Location: location,
    'Cache-Control': 'no-store',
  };
  if (setCookie) headers['Set-Cookie'] = setCookie;
  res.writeHead(302, headers);
  res.end();
}

function getTikTokCreds(env) {
  if (env === 'prod') {
    return {
      clientKey: (process.env.TIKTOK_PROD_CLIENT_KEY || 'aw5gi7wth70gor0e').trim(),
      clientSecret: (process.env.TIKTOK_PROD_CLIENT_SECRET || '').trim(),
    };
  }
  return {
    clientKey: (process.env.TIKTOK_SANDBOX_CLIENT_KEY || '').trim(),
    clientSecret: (process.env.TIKTOK_SANDBOX_CLIENT_SECRET || '').trim(),
  };
}

function handleTikTokLogin(req, res, urlObj) {
  const requestedEnv = String(
    urlObj.searchParams.get('env') || process.env.TIKTOK_ACTIVE_ENV || 'sandbox',
  ).toLowerCase();
  const env = requestedEnv === 'prod' || requestedEnv === 'production' ? 'prod' : 'sandbox';
  const { clientKey } = getTikTokCreds(env);

  if (!clientKey) {
    return redirect(res, '/#tiktok_error=missing_client_key');
  }

  const origin = getPublicOrigin(req);
  const redirectUri = `${origin}/api/tiktok/callback`;
  const state = crypto.randomBytes(16).toString('hex');
  const cookiePayload = Buffer.from(JSON.stringify({ state, env }), 'utf8').toString('base64url');
  const secureFlag = origin.startsWith('https://') ? '; Secure' : '';
  const cookie = `hl_tt_oauth=${cookiePayload}; HttpOnly${secureFlag}; SameSite=Lax; Path=/; Max-Age=600`;

  const authUrl = new URL('https://www.tiktok.com/v2/auth/authorize/');
  authUrl.searchParams.set('client_key', clientKey);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', 'user.info.basic');
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('state', state);

  return redirect(res, authUrl.toString(), cookie);
}

async function handleTikTokCallback(req, res, urlObj) {
  const origin = getPublicOrigin(req);
  const secureFlag = origin.startsWith('https://') ? '; Secure' : '';
  const clearCookie = `hl_tt_oauth=; HttpOnly${secureFlag}; SameSite=Lax; Path=/; Max-Age=0`;

  const oauthError = urlObj.searchParams.get('error');
  if (oauthError) {
    const desc = String(urlObj.searchParams.get('error_description') || oauthError).slice(0, 120);
    return redirect(res, `/#tiktok_error=${encodeURIComponent(desc)}`, clearCookie);
  }

  const code = String(urlObj.searchParams.get('code') || '').trim();
  const state = String(urlObj.searchParams.get('state') || '').trim();
  if (!code || !state) {
    return redirect(res, '/#tiktok_error=missing_code_or_state', clearCookie);
  }

  const cookies = parseCookies(req.headers.cookie || '');
  let saved = null;
  try {
    if (cookies.hl_tt_oauth) {
      saved = JSON.parse(Buffer.from(cookies.hl_tt_oauth, 'base64url').toString('utf8'));
    }
  } catch (_) {}

  if (!saved || saved.state !== state) {
    return redirect(res, '/#tiktok_error=state_mismatch', clearCookie);
  }

  const env = saved.env === 'prod' ? 'prod' : 'sandbox';
  const { clientKey, clientSecret } = getTikTokCreds(env);
  if (!clientKey || !clientSecret) {
    return redirect(res, '/#tiktok_error=server_not_configured', clearCookie);
  }

  const redirectUri = `${origin}/api/tiktok/callback`;

  try {
    const tokenBody = new URLSearchParams({
      client_key: clientKey,
      client_secret: clientSecret,
      code,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
    });

    const tokenResp = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Cache-Control': 'no-cache',
      },
      body: tokenBody.toString(),
    });
    const tokenJson = await tokenResp.json();
    const accessToken = tokenJson.access_token || tokenJson.data?.access_token;
    const openId = tokenJson.open_id || tokenJson.data?.open_id || '';

    if (!accessToken) {
      const errCode = tokenJson.error || tokenJson.error_description || 'token_exchange_failed';
      return redirect(res, `/#tiktok_error=${encodeURIComponent(String(errCode).slice(0, 120))}`, clearCookie);
    }

    const userResp = await fetch(
      'https://open.tiktokapis.com/v2/user/info/?fields=open_id,avatar_url,display_name',
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );
    const userJson = await userResp.json();
    const user = userJson?.data?.user || {};

    const riderPayload = {
      openId: String(user.open_id || openId || ''),
      displayName: String(user.display_name || 'TikTok Rider'),
      avatarUrl: String(user.avatar_url || ''),
      env,
    };
    const encoded = Buffer.from(JSON.stringify(riderPayload), 'utf8').toString('base64url');
    return redirect(res, `/#tiktok_rider=${encoded}`, clearCookie);
  } catch (err) {
    const msg = String(err?.message || 'oauth_failed').slice(0, 120);
    return redirect(res, `/#tiktok_error=${encodeURIComponent(msg)}`, clearCookie);
  }
}

function serveStaticFile(req, res, pathname) {
  let relPath = pathname === '/' ? '/index.html' : pathname;
  try {
    relPath = decodeURIComponent(relPath);
  } catch (_) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  const normalized = path.normalize(relPath).replace(/^(\.\.[/\\])+/, '');
  const fullPath = path.join(PUBLIC_DIR, normalized);
  if (!fullPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(fullPath, (err, stat) => {
    if (!err && stat.isFile()) {
      const ext = path.extname(fullPath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      const cacheControl = ext === '.html' || ext === '.txt' ? 'public, max-age=60' : 'public, max-age=3600';
      res.writeHead(200, {
        'Content-Type': contentType,
        'Content-Length': stat.size,
        'Cache-Control': cacheControl,
        'X-Content-Type-Options': 'nosniff',
      });
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      fs.createReadStream(fullPath).pipe(res);
      return;
    }

    // Dynamic TikTok Developer URL-prefix signature file response for verified domain ownership
    const ttMatch = pathname.match(/^\/tiktok([A-Za-z0-9_-]{16,80})\.txt$/);
    if (ttMatch) {
      const body = `tiktok-developers-site-verification=${ttMatch[1]}`;
      res.writeHead(200, {
        'Content-Type': 'text/plain; charset=utf-8',
        'Content-Length': Buffer.byteLength(body, 'utf8'),
        'Cache-Control': 'public, max-age=60',
        'X-Content-Type-Options': 'nosniff',
      });
      res.end(req.method === 'HEAD' ? undefined : body);
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  });
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = urlObj.pathname;

  if (pathname === '/api/health') {
    const prod = getTikTokCreds('prod');
    const sandbox = getTikTokCreds('sandbox');
    return sendJson(res, 200, {
      ok: true,
      service: 'happy-llama-web',
      tiktokActiveEnv: (process.env.TIKTOK_ACTIVE_ENV || 'sandbox').toLowerCase(),
      hasProdKey: Boolean(prod.clientKey),
      hasProdSecret: Boolean(prod.clientSecret),
      hasSandboxKey: Boolean(sandbox.clientKey),
      hasSandboxSecret: Boolean(sandbox.clientSecret),
    });
  }

  if (pathname === '/api/tiktok/login' && req.method === 'GET') {
    return handleTikTokLogin(req, res, urlObj);
  }

  if (pathname === '/api/tiktok/callback' && req.method === 'GET') {
    return handleTikTokCallback(req, res, urlObj);
  }

  if (req.method === 'GET' || req.method === 'HEAD') {
    return serveStaticFile(req, res, pathname);
  }

  res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Method Not Allowed');
});

server.listen(PORT, HOST, () => {
  console.log(`Happy Llama Web & TikTok OAuth server listening on http://${HOST}:${PORT}`);
});
