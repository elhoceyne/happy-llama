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
      this._fbRewardedSupported = false;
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
      this._fbPreloading[placementId] = true;
      global.FBInstant.getRewardedVideoAsync(placementId)
        .then((ad) => ad.loadAsync().then(() => ad))
        .then((loadedAd) => {
          this._fbPreloadedAds[placementId] = loadedAd;
          this._fbPreloading[placementId] = false;
        })
        .catch(() => {
          this._fbPreloading[placementId] = false;
        });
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
            ad = await global.FBInstant.getRewardedVideoAsync(pid);
            await ad.loadAsync();
          }
          await ad.showAsync();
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
