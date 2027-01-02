function parseCookies(cookieHeader) {
  const map = {};
  if (!cookieHeader) return map;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      map[k] = v;
    }
  }
  return map;
}

export default async function handler(req, res) {
  const clearCookie = 'hl_tt_oauth=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0';
  res.setHeader('Set-Cookie', clearCookie);

  const error = req.query?.error;
  if (error) {
    const desc = String(req.query?.error_description || error).slice(0, 120);
    return res.redirect(302, `/#tiktok_error=${encodeURIComponent(desc)}`);
  }

  const code = String(req.query?.code || '').trim();
  const state = String(req.query?.state || '').trim();
  if (!code || !state) {
    return res.redirect(302, '/#tiktok_error=missing_code_or_state');
  }

  const cookies = parseCookies(req.headers.cookie || '');
  let saved = null;
  try {
    if (cookies.hl_tt_oauth) {
      saved = JSON.parse(Buffer.from(cookies.hl_tt_oauth, 'base64url').toString('utf8'));
    }
  } catch (_) {}

  if (!saved || saved.state !== state) {
    return res.redirect(302, '/#tiktok_error=state_mismatch');
  }

  const env = saved.env === 'prod' ? 'prod' : 'sandbox';
  const clientKey =
    env === 'sandbox'
      ? (process.env.TIKTOK_SANDBOX_CLIENT_KEY || '').trim()
      : (process.env.TIKTOK_PROD_CLIENT_KEY || 'aw5gi7wth70gor0e').trim();
  const clientSecret =
    env === 'sandbox'
      ? (process.env.TIKTOK_SANDBOX_CLIENT_SECRET || '').trim()
      : (process.env.TIKTOK_PROD_CLIENT_SECRET || '').trim();

  if (!clientKey || !clientSecret) {
    return res.redirect(302, '/#tiktok_error=server_not_configured');
  }

  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const redirectUri = `${proto}://${host}/api/tiktok/callback`;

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
      return res.redirect(302, `/#tiktok_error=${encodeURIComponent(String(errCode).slice(0, 120))}`);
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
    return res.redirect(302, `/#tiktok_rider=${encoded}`);
  } catch (err) {
    return res.redirect(302, `/#tiktok_error=${encodeURIComponent(String(err?.message || 'oauth_failed').slice(0, 120))}`);
  }
}
