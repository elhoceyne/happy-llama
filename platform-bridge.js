/**
 * Zero-hack, Production-Compliant Platform Bridge for Happy Llama WebRelease:
 * - YouTube Playables (window.ytgame via https://www.youtube.com/game_api/v1):
 *   firstFrameReady -> loadData -> gameReady, onPause/onResume, onAudioEnabledChange,
 *   engagement.sendScore, and native ytgame.ads.requestRewardedAd.
 * - Meta / Facebook Instant Games (window.FBInstant via fbinstant.8.0.js):
 *   initializeAsync -> startGameAsync, player.getDataAsync/setDataAsync, and post-TTI
 *   preloaded Meta Audience Network Rewarded Video (real Placement ID required).
 * - TikTok Mini Games (window.TTMinis?.game || window.tt):
 *   onHide/onShow, getStorageSync/setStorageSync, and post-TTI createRewardedVideoAd
 *   with strict onClose(res.isEnded) reward verification (real adUnitId required).
 * - Local Dev Preview (localhost / RFC-1918 LAN only): opt-in mock flow for testing.
 */
(function (global) {
  'use strict';

  const SAVE_KEY = 'happy_llama_profile_v1';
  const MAX_SAVE_BYTES = 65536;
  const FB_MAX_AD_INSTANCES = 3;
  const FB_RETRY_DELAYS_MS = [15000, 30000, 60000];
  const FB_BANNER_MIN_REFRESH_MS = 45000;
  const FB_PLAY_URL = 'https://www.facebook.com/gaming/play/2533252167080492/';

  function isLocalDevHost() {
    try {
      const h = (global.location && global.location.hostname) || '';
      if (!h || h === 'localhost' || h === '127.0.0.1' || h === '[::1]') return true;
      if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
      if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
      if (/^172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
      return false;
    } catch (_) {
      return false;
    }
  }

  function getAdConfig() {
    return global.HAPPY_LLAMA_AD_CONFIG || {
      facebook: { appId: '', rewardedPlacementId: '', placements: {} },
      tiktok: { appId: '', rewardedAdUnitId: '' },
      youtube: { rewardedEnabled: true },
    };
  }

  function getTikTokSdk() {
    if (global.TTMinis && global.TTMinis.game) return global.TTMinis.game;
    if (global.tt) return global.tt;
    return null;
  }

  class PlatformBridge {
    constructor() {
      this.kind = 'standalone';
      this.isReady = false;
      this.cloudLoaded = false;
      this.isPaused = false;
      this.audioEnabled = true;
      this._pauseListeners = [];
      this._audioListeners = [];
      this._adsUnlockedPostTti = false;
      this._fbPreloadedAds = {};
      this._fbPreloading = {};
      this._fbRetryCounts = {};
      this._fbRetryTimers = {};
      this._fbRewardedSupported = false;
      this._fbBannerSupported = false;
      this._bannerVisible = false;
      this._lastBannerLoadMs = 0;
      this._ttAdInstance = null;
      this._ttAdUnitId = '';
    }

    onPauseChange(cb) { this._pauseListeners.push(cb); }
    onAudioChange(cb) { this._audioListeners.push(cb); }

    _emitPause(paused) {
      this.isPaused = Boolean(paused);
      for (const cb of this._pauseListeners) cb(this.isPaused);
    }

    _emitAudio(enabled) {
      this.audioEnabled = Boolean(enabled);
      for (const cb of this._audioListeners) cb(this.audioEnabled);
    }

    _resolveFacebookPlacementId(logicalPlacement) {
      const fbCfg = getAdConfig().facebook || {};
      const byName = fbCfg.placements && logicalPlacement ? fbCfg.placements[logicalPlacement] : '';
      const raw = (byName || fbCfg.rewardedPlacementId || '').trim();
      return raw;
    }

    _resolveFacebookBannerPlacementId() {
      const fbCfg = getAdConfig().facebook || {};
      return (fbCfg.bannerPlacementId || '').trim();
    }

    _countFbActiveAdInstances() {
      const loaded = Object.keys(this._fbPreloadedAds).length;
      const loading = Object.keys(this._fbPreloading).filter((k) => this._fbPreloading[k]).length;
      return loaded + loading;
    }

    _resolveTikTokAdUnitId() {
      const ttCfg = getAdConfig().tiktok || {};
      return (ttCfg.rewardedAdUnitId || '').trim();
    }

    async init() {
      const ttSdk = getTikTokSdk();

      if (global.ytgame && global.ytgame.game) {
        this.kind = 'youtube';
        if (global.ytgame.system) {
          if (typeof global.ytgame.system.isAudioEnabled === 'function') {
            this.audioEnabled = global.ytgame.system.isAudioEnabled();
          }
          global.ytgame.system.onAudioEnabledChange?.((on) => this._emitAudio(on));
          global.ytgame.system.onPause?.(() => this._emitPause(true));
          global.ytgame.system.onResume?.(() => this._emitPause(false));
        }
      } else if (global.FBInstant) {
        this.kind = 'facebook';
        try {
          await global.FBInstant.initializeAsync();
          global.FBInstant.setLoadingProgress(75);
          global.FBInstant.onPause?.(() => this._emitPause(true));
          const apis = typeof global.FBInstant.getSupportedAPIs === 'function'
            ? (global.FBInstant.getSupportedAPIs() || [])
            : [];
          this._fbRewardedSupported =
            typeof global.FBInstant.getRewardedVideoAsync === 'function' &&
            (apis.length === 0 || apis.includes('getRewardedVideoAsync'));
          this._fbBannerSupported =
            typeof global.FBInstant.loadBannerAdAsync === 'function' &&
            (apis.length === 0 || apis.includes('loadBannerAdAsync'));
        } catch (_) {
          // Graceful fallback if opened outside FB shell
        }
      } else if (ttSdk) {
        this.kind = 'tiktok';
        try {
          ttSdk.onHide?.(() => this._emitPause(true));
          ttSdk.onShow?.(() => this._emitPause(false));
        } catch (_) {}
      } else {
        this.kind = 'standalone';
      }

      document.addEventListener('visibilitychange', () => {
        this._emitPause(document.hidden);
      });
    }

    signalFirstFrameReady() {
      try {
        if (this.kind === 'youtube') global.ytgame.game.firstFrameReady();
        else if (this.kind === 'facebook') global.FBInstant.setLoadingProgress(90);
      } catch (_) {}
    }

    async loadCloudData() {
      let cloudStr = '';
      try {
        if (this.kind === 'youtube' && global.ytgame.game.loadData) {
          cloudStr = (await global.ytgame.game.loadData()) || '';
        } else if (this.kind === 'facebook' && global.FBInstant.player?.getDataAsync) {
          const obj = await global.FBInstant.player.getDataAsync([SAVE_KEY]);
          cloudStr = (obj && obj[SAVE_KEY]) || '';
        } else if (this.kind === 'tiktok') {
          const ttSdk = getTikTokSdk();
          if (ttSdk && typeof ttSdk.getStorageSync === 'function') {
            cloudStr = ttSdk.getStorageSync(SAVE_KEY) || '';
          }
        }
      } catch (_) {}

      let localStr = '';
      try {
        localStr = global.localStorage?.getItem(SAVE_KEY) || '';
      } catch (_) {}

      this.cloudLoaded = true;
      return { cloudStr, localStr };
    }

    _preloadFacebookRewarded(placementId) {
      if (this.kind !== 'facebook' || !this._fbRewardedSupported || !placementId) return;
      if (this._fbPreloadedAds[placementId] || this._fbPreloading[placementId]) return;
      if (this._countFbActiveAdInstances() >= FB_MAX_AD_INSTANCES) return;
      if (this._fbRetryTimers[placementId]) {
        global.clearTimeout(this._fbRetryTimers[placementId]);
        delete this._fbRetryTimers[placementId];
      }
      this._fbPreloading[placementId] = true;
      global.FBInstant.getRewardedVideoAsync(placementId)
        .then((ad) => ad.loadAsync().then(() => ad))
        .then((loadedAd) => {
          this._fbPreloadedAds[placementId] = loadedAd;
          this._fbPreloading[placementId] = false;
          this._fbRetryCounts[placementId] = 0;
        })
        .catch(() => {
          this._fbPreloading[placementId] = false;
          const retries = this._fbRetryCounts[placementId] || 0;
          if (retries < FB_RETRY_DELAYS_MS.length) {
            const delayMs = FB_RETRY_DELAYS_MS[retries];
            this._fbRetryCounts[placementId] = retries + 1;
            this._fbRetryTimers[placementId] = global.setTimeout(() => {
              delete this._fbRetryTimers[placementId];
              this._preloadFacebookRewarded(placementId);
            }, delayMs);
          }
        });
    }

    showBanner() {
      if (!this.isReady || !this._adsUnlockedPostTti) return;
      if (this.kind !== 'facebook' || !this._fbBannerSupported) return;
      const bannerPid = this._resolveFacebookBannerPlacementId();
      if (!bannerPid) return;
      const now = Date.now();
      if (this._bannerVisible && (now - this._lastBannerLoadMs) < FB_BANNER_MIN_REFRESH_MS) return;
      if ((now - this._lastBannerLoadMs) < FB_BANNER_MIN_REFRESH_MS && this._lastBannerLoadMs > 0) return;
      this._lastBannerLoadMs = now;
      try {
        global.FBInstant.loadBannerAdAsync(bannerPid)
          .then(() => { this._bannerVisible = true; })
          .catch(() => { this._bannerVisible = false; });
      } catch (_) {
        this._bannerVisible = false;
      }
    }

    hideBanner() {
      if (this.kind !== 'facebook' || !this._bannerVisible) return;
      this._bannerVisible = false;
      try {
        if (typeof global.FBInstant?.hideBannerAdAsync === 'function') {
          global.FBInstant.hideBannerAdAsync().catch(() => {});
        }
      } catch (_) {}
    }

    captureShareImageBase64(sourceCanvas) {
      try {
        const out = document.createElement('canvas');
        out.width = 600;
        out.height = 315;
        const g = out.getContext('2d');
        g.fillStyle = '#24150e';
        g.fillRect(0, 0, out.width, out.height);
        if (sourceCanvas && sourceCanvas.width > 0 && sourceCanvas.height > 0) {
          const scale = Math.max(out.width / sourceCanvas.width, out.height / sourceCanvas.height);
          const dw = sourceCanvas.width * scale;
          const dh = sourceCanvas.height * scale;
          g.drawImage(sourceCanvas, (out.width - dw) / 2, (out.height - dh) / 2, dw, dh);
        }
        g.fillStyle = 'rgba(20, 12, 8, 0.72)';
        g.fillRect(0, out.height - 56, out.width, 56);
        g.fillStyle = '#ffe047';
        g.font = 'bold 28px Impact, sans-serif';
        g.textAlign = 'center';
        g.fillText('HAPPY LLAMA — WILD TRAIL RUNNER', out.width / 2, out.height - 19);
        return out.toDataURL('image/jpeg', 0.82);
      } catch (_) {
        return '';
      }
    }

    async shareProgress({ score = 0, canvas = null } = {}) {
      const safeScore = Math.max(0, Math.floor(score || 0));
      const text = safeScore > 0
        ? `Can you beat my ${safeScore}m trail run in Happy Llama?`
        : 'Ride the wild trails with me in Happy Llama!';
      if (this.kind === 'facebook' && typeof global.FBInstant?.shareAsync === 'function') {
        try {
          const image = this.captureShareImageBase64(canvas);
          await global.FBInstant.shareAsync({
            intent: 'CHALLENGE',
            image,
            text,
            data: { challengeScore: safeScore },
            aiDisclosure: 'NOT_AI_GENERATED',
          });
          return { ok: true, method: 'fb_share' };
        } catch (_) {
          return { ok: false, method: 'fb_share' };
        }
      }
      if (global.navigator && typeof global.navigator.share === 'function') {
        try {
          await global.navigator.share({ title: 'Happy Llama', text, url: FB_PLAY_URL });
          return { ok: true, method: 'web_share' };
        } catch (_) {}
      }
      if (global.navigator?.clipboard && typeof global.navigator.clipboard.writeText === 'function') {
        try {
          await global.navigator.clipboard.writeText(`${text} ${FB_PLAY_URL}`);
          return { ok: true, method: 'clipboard' };
        } catch (_) {}
      }
      return { ok: false, method: 'none' };
    }

    async inviteFriend({ score = 0, canvas = null } = {}) {
      const safeScore = Math.max(0, Math.floor(score || 0));
      const text = safeScore > 0
        ? `Join me on Happy Llama! My best trail run is ${safeScore}m.`
        : 'Ride with me in Happy Llama!';
      if (this.kind === 'facebook') {
        const image = this.captureShareImageBase64(canvas);
        if (typeof global.FBInstant?.inviteAsync === 'function') {
          try {
            await global.FBInstant.inviteAsync({
              image,
              text,
              data: { inviteScore: safeScore },
              aiDisclosure: 'NOT_AI_GENERATED',
            });
            return { ok: true, method: 'fb_invite' };
          } catch (_) {}
        }
        if (typeof global.FBInstant?.context?.chooseAsync === 'function') {
          try {
            await global.FBInstant.context.chooseAsync();
            return { ok: true, method: 'fb_context' };
          } catch (_) {}
        }
      }
      return this.shareProgress({ score: safeScore, canvas });
    }

    _initTikTokRewardedPostTti() {
      if (this.kind !== 'tiktok') return;
      const ttSdk = getTikTokSdk();
      const adUnitId = this._resolveTikTokAdUnitId();
      if (!ttSdk || !adUnitId || typeof ttSdk.createRewardedVideoAd !== 'function') return;
      if (this._ttAdInstance && this._ttAdUnitId === adUnitId) return;
      try {
        this._ttAdUnitId = adUnitId;
        this._ttAdInstance = ttSdk.createRewardedVideoAd({ adUnitId });
      } catch (_) {
        this._ttAdInstance = null;
      }
    }

    async signalGameReady() {
      if (this.isReady) return;
      this.isReady = true;
      try {
        if (this.kind === 'youtube') {
          global.ytgame.game.gameReady();
        } else if (this.kind === 'facebook') {
          global.FBInstant.setLoadingProgress(100);
          await global.FBInstant.startGameAsync();
        }
      } catch (_) {}

      // Strictly defer any ad initialization/preload until post-TTI
      this._adsUnlockedPostTti = true;
      if (this.kind === 'facebook') {
        const defaultPid = this._resolveFacebookPlacementId('ClutchRevive');
        if (defaultPid) this._preloadFacebookRewarded(defaultPid);
      } else if (this.kind === 'tiktok') {
        this._initTikTokRewardedPostTti();
      }
    }

    saveLocalImmediate(jsonStr) {
      if (!this.cloudLoaded) throw new Error('Must await loadCloudData() before saving.');
      const bytes = new TextEncoder().encode(jsonStr).length;
      if (bytes > MAX_SAVE_BYTES) throw new Error(`Save payload ${bytes} exceeds 64 KB cap.`);
      try {
        global.localStorage?.setItem(SAVE_KEY, jsonStr);
      } catch (_) {}
    }

    async saveCloudData(jsonStr) {
      if (!this.cloudLoaded) return;
      const bytes = new TextEncoder().encode(jsonStr).length;
      if (bytes > MAX_SAVE_BYTES) return;
      try {
        if (this.kind === 'youtube' && global.ytgame.game.saveData) {
          await global.ytgame.game.saveData(jsonStr);
        } else if (this.kind === 'facebook' && global.FBInstant.player?.setDataAsync) {
          await global.FBInstant.player.setDataAsync({ [SAVE_KEY]: jsonStr });
        } else if (this.kind === 'tiktok') {
          const ttSdk = getTikTokSdk();
          if (ttSdk && typeof ttSdk.setStorageSync === 'function') {
            ttSdk.setStorageSync(SAVE_KEY, jsonStr);
          }
        }
      } catch (_) {}
    }

    isRewardedAvailable(logicalPlacement) {
      if (!this.isReady || !this._adsUnlockedPostTti) return false;
      const cfg = getAdConfig();

      if (this.kind === 'facebook') {
        const pid = this._resolveFacebookPlacementId(logicalPlacement);
        return Boolean(this._fbRewardedSupported && pid);
      }
      if (this.kind === 'youtube') {
        return Boolean(
          cfg.youtube?.rewardedEnabled !== false &&
          global.ytgame?.ads &&
          typeof global.ytgame.ads.requestRewardedAd === 'function',
        );
      }
      if (this.kind === 'tiktok') {
        const ttSdk = getTikTokSdk();
        const adUnitId = this._resolveTikTokAdUnitId();
        return Boolean(ttSdk && adUnitId && typeof ttSdk.createRewardedVideoAd === 'function');
      }
      // Standalone local dev preview only (never grants fake rewards on public domains)
      return this.kind === 'standalone' && isLocalDevHost();
    }

    async showRewarded(logicalPlacement) {
      if (!this.isRewardedAvailable(logicalPlacement)) return false;

      if (this.kind === 'youtube' && global.ytgame?.ads?.requestRewardedAd) {
        try {
          this._emitPause(true);
          let res;
          try {
            res = await global.ytgame.ads.requestRewardedAd(logicalPlacement || 'rewarded');
          } catch (firstErr) {
            if (typeof global.ytgame.ads.requestRewardedAd === 'function' && global.ytgame.ads.requestRewardedAd.length === 0) {
              res = await global.ytgame.ads.requestRewardedAd();
            } else {
              throw firstErr;
            }
          }
          this._emitPause(false);
          return res === true || Boolean(res && res.rewarded);
        } catch (_) {
          this._emitPause(false);
          return false;
        }
      }

      if (this.kind === 'facebook' && global.FBInstant?.getRewardedVideoAsync) {
        const pid = this._resolveFacebookPlacementId(logicalPlacement);
        if (!pid) return false;
        try {
          this._emitPause(true);
          let ad = this._fbPreloadedAds[pid];
          delete this._fbPreloadedAds[pid];
          if (!ad) {
            if (this._countFbActiveAdInstances() >= FB_MAX_AD_INSTANCES) {
              this._emitPause(false);
              return false;
            }
            ad = await global.FBInstant.getRewardedVideoAsync(pid);
            await ad.loadAsync();
          }
          await ad.showAsync();
          this._fbRetryCounts[pid] = 0;
          this._emitPause(false);
          // Warm next impression asynchronously for snappy future opt-ins
          this._preloadFacebookRewarded(pid);
          return true;
        } catch (_) {
          this._emitPause(false);
          this._preloadFacebookRewarded(pid);
          return false;
        }
      }

      if (this.kind === 'tiktok') {
        this._initTikTokRewardedPostTti();
        const ad = this._ttAdInstance;
        if (!ad) return false;
        return new Promise((resolve) => {
          let settled = false;
          const finish = (rewarded) => {
            if (settled) return;
            settled = true;
            try { ad.offClose?.(onClose); } catch (_) {}
            try { ad.offError?.(onError); } catch (_) {}
            this._emitPause(false);
            resolve(Boolean(rewarded));
          };
          const onClose = (res) => {
            finish(Boolean(res && res.isEnded));
          };
          const onError = () => {
            finish(false);
          };

          this._emitPause(true);
          try {
            ad.onClose(onClose);
            ad.onError?.(onError);
            const showNow = () => ad.show().catch(() => finish(false));
            if (typeof ad.load === 'function') {
              ad.load().then(showNow).catch(() => finish(false));
            } else {
              showNow();
            }
          } catch (_) {
            finish(false);
          }
        });
      }

      // Local dev preview only (never runs on public production hosts)
      return this.kind === 'standalone' && isLocalDevHost();
    }

    sendHighScore(score) {
      if (!score || score <= 0) return;
      try {
        if (this.kind === 'youtube' && global.ytgame?.engagement?.sendScore) {
          global.ytgame.engagement.sendScore({ value: Math.floor(score) });
        }
      } catch (_) {}
    }
  }

  global.HappyLlamaPlatform = new PlatformBridge();
})(window);
