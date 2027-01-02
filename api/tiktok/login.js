import crypto from 'node:crypto';

export default function handler(req, res) {
  const requestedEnv = String(req.query?.env || process.env.TIKTOK_ACTIVE_ENV || 'sandbox').toLowerCase();
  const env = requestedEnv === 'prod' || requestedEnv === 'production' ? 'prod' : 'sandbox';

  const clientKey =
    env === 'sandbox'
      ? (process.env.TIKTOK_SANDBOX_CLIENT_KEY || '').trim()
      : (process.env.TIKTOK_PROD_CLIENT_KEY || 'aw5gi7wth70gor0e').trim();

  if (!clientKey) {
    return res.redirect(302, '/#tiktok_error=missing_client_key');
  }

  const state = crypto.randomBytes(16).toString('hex');
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const redirectUri = `${proto}://${host}/api/tiktok/callback`;

  const cookiePayload = Buffer.from(JSON.stringify({ state, env }), 'utf8').toString('base64url');
  res.setHeader(
    'Set-Cookie',
    `hl_tt_oauth=${cookiePayload}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600`,
  );

  const authUrl = new URL('https://www.tiktok.com/v2/auth/authorize/');
  authUrl.searchParams.set('client_key', clientKey);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', 'user.info.basic');
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('state', state);

  return res.redirect(302, authUrl.toString());
}
