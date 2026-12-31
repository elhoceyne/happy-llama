/**
 * Production Ad & Platform Placement Configuration for Happy Llama.
 * Populate real platform IDs issued by Meta Monetization Manager and TikTok Developer Portal
 * before packaging final store builds (zero mock ad rewards on public hosts).
 */
(function (global) {
  'use strict';

  global.HAPPY_LLAMA_AD_CONFIG = {
    facebook: {
      appId: '2533252167080492',
      // Meta Audience Network Rewarded Video Placement ID ("APPID_PLACEMENTID")
      rewardedPlacementId: '',
      placements: {
        ClutchRevive: '',
        DoubleRunCoins: '',
        DailyFreePull: '',
        StampCardProgress: '',
      },
    },
    tiktok: {
      appId: '',
      // TikTok Mini Games IAA Rewarded Ad Placement ID (adUnitId)
      rewardedAdUnitId: '',
    },
    youtube: {
      rewardedEnabled: true,
    },
  };
})(window);
