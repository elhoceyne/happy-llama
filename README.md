# Happy Llama Web & TikTok Login Kit Server

Standalone Dokploy Docker Compose web host for **Happy Llama (`v21`)**, serving:

- `/` — Playable 16-bit 2D pixel-art wilderness runner with visible **Sign in with TikTok** Rider profile badge, **Privacy Policy**, and **Terms of Service** links.
- `/privacy-policy.html`, `/terms-of-service.html`, `/data-deletion.html` — Rendered HTML legal pages.
- `/api/health` — Container health endpoint (`200 OK` JSON).
- `/api/tiktok/login` — TikTok Login Kit v2 Web OAuth authorization redirect (`user.info.basic`, CSRF `state` cookie).
- `/api/tiktok/callback` — Server-side OAuth code-to-token exchange (`open.tiktokapis.com/v2/oauth/token/`) and profile fetch (`open.tiktokapis.com/v2/user/info/?fields=open_id,avatar_url,display_name`).
- `/tiktok<token>.txt` — Instant TikTok Developer URL-prefix ownership verification response (`text/plain`).

## Deploy on Dokploy (Docker Compose)

1. Create a new **Compose** service in Dokploy pointing to GitHub repository `elhoceyne/happy-llama`, branch `main`, Compose Path `./docker-compose.yml`.
2. Paste the environment variables from `.env.example` into Dokploy's **Environment** tab, setting `FRONTEND_DOMAIN`, `PUBLIC_BASE_URL`, `TIKTOK_PROD_CLIENT_SECRET`, and `TIKTOK_SANDBOX_CLIENT_SECRET`.
3. Click **Deploy** and verify `https://<FRONTEND_DOMAIN>/api/health` returns `{"ok":true,...}`.
