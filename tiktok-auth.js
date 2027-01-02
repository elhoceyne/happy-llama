/**
 * Standalone Web TikTok Login Kit (v2, user.info.basic) Rider Profile Badge & Legal Links Controller.
 * Strictly no-ops inside embedded platform containers (YouTube Playables, Facebook Instant Games, TikTok Mini Games).
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'happy_llama_tiktok_rider_v1';

  function isEmbeddedPlatform() {
    return Boolean(global.ytgame || global.FBInstant || global.TTMinis || global.tt);
  }

  function decodeBase64Url(str) {
    try {
      const norm = str.replace(/-/g, '+').replace(/_/g, '/');
      const pad = norm.length % 4 === 0 ? '' : '='.repeat(4 - (norm.length % 4));
      const bin = global.atob(norm + pad);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder().decode(bytes);
    } catch (_) {
      return '';
    }
  }

  function readStoredRider() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && (parsed.displayName || parsed.openId)) return parsed;
    } catch (_) {}
    return null;
  }

  function saveRider(rider) {
    try {
      if (!rider) global.localStorage.removeItem(STORAGE_KEY);
      else global.localStorage.setItem(STORAGE_KEY, JSON.stringify(rider));
    } catch (_) {}
  }

  function consumeHashCallback() {
    const hash = (global.location && global.location.hash) || '';
    if (!hash || hash.length < 2) return { rider: null, error: '' };
    const params = new URLSearchParams(hash.slice(1));
    let rider = null;
    let error = '';

    const encoded = params.get('tiktok_rider');
    if (encoded) {
      const jsonStr = decodeBase64Url(encoded);
      try {
        const parsed = JSON.parse(jsonStr);
        if (parsed && (parsed.displayName || parsed.openId)) {
          rider = {
            openId: String(parsed.openId || ''),
            displayName: String(parsed.displayName || 'TikTok Rider'),
            avatarUrl: String(parsed.avatarUrl || ''),
            env: String(parsed.env || 'prod'),
          };
          saveRider(rider);
        }
      } catch (_) {}
    }

    const errParam = params.get('tiktok_error');
    if (errParam) {
      error = String(errParam).slice(0, 140);
    }

    if (encoded || errParam) {
      try {
        const cleanUrl = global.location.pathname + global.location.search;
        global.history.replaceState(null, '', cleanUrl);
      } catch (_) {}
    }

    return { rider, error };
  }

  function showToast(msg) {
    const el = document.getElementById('social-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    global.clearTimeout(el._ttTimer);
    el._ttTimer = global.setTimeout(() => el.classList.add('hidden'), 3200);
  }

  function buildLoginUrl() {
    const qs = new URLSearchParams(global.location.search || '');
    const env = qs.get('env');
    return env ? `/api/tiktok/login?env=${encodeURIComponent(env)}` : '/api/tiktok/login';
  }

  function initTikTokWebAuth() {
    if (isEmbeddedPlatform()) return;

    const bar = document.getElementById('tiktok-rider-bar');
    const legal = document.getElementById('web-legal-links');
    const btnLogin = document.getElementById('btn-tiktok-login');
    const card = document.getElementById('tiktok-rider-card');
    const avatarImg = document.getElementById('tiktok-rider-avatar');
    const avatarFallback = document.getElementById('tiktok-rider-fallback');
    const nameEl = document.getElementById('tiktok-rider-name');
    const btnSignout = document.getElementById('btn-tiktok-signout');
    const hostBadge = document.getElementById('web-host-badge');

    if (legal) legal.classList.remove('hidden');
    if (hostBadge && global.location && global.location.hostname) {
      hostBadge.textContent = global.location.hostname;
    }
    if (!bar || !btnLogin || !card) return;
    bar.classList.remove('hidden');

    const cb = consumeHashCallback();
    let rider = cb.rider || readStoredRider();

    function render() {
      if (rider && rider.displayName) {
        btnLogin.classList.add('hidden');
        card.classList.remove('hidden');
        if (nameEl) nameEl.textContent = rider.displayName;
        if (avatarImg && rider.avatarUrl) {
          avatarImg.src = rider.avatarUrl;
          avatarImg.alt = rider.displayName;
          avatarImg.classList.remove('hidden');
          if (avatarFallback) avatarFallback.classList.add('hidden');
          avatarImg.onerror = () => {
            avatarImg.classList.add('hidden');
            if (avatarFallback) {
              avatarFallback.textContent = rider.displayName.charAt(0).toUpperCase();
              avatarFallback.classList.remove('hidden');
            }
          };
        } else {
          if (avatarImg) avatarImg.classList.add('hidden');
          if (avatarFallback) {
            avatarFallback.textContent = rider.displayName.charAt(0).toUpperCase();
            avatarFallback.classList.remove('hidden');
          }
        }
      } else {
        card.classList.add('hidden');
        btnLogin.classList.remove('hidden');
      }
    }

    btnLogin.addEventListener('click', () => {
      global.location.assign(buildLoginUrl());
    });

    if (btnSignout) {
      btnSignout.addEventListener('click', () => {
        rider = null;
        saveRider(null);
        render();
        showToast('Signed out of TikTok Rider profile');
      });
    }

    render();
    if (cb.rider) {
      showToast(`Signed in as ${cb.rider.displayName}`);
    } else if (cb.error) {
      showToast(`TikTok login cancelled: ${cb.error}`);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTikTokWebAuth);
  } else {
    initTikTokWebAuth();
  }
})(window);
