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
      rewardedPlacementId: '2533252167080492_2534065146999194',
      // Meta Audience Network Hub Banner Placement ID ("APPID_PLACEMENTID")
      bannerPlacementId: '2533252167080492_2534066706999038',
      placements: {
        ClutchRevive: '2533252167080492_2534065146999194',
        DoubleRunCoins: '2533252167080492_2534065146999194',
        DailyFreePull: '2533252167080492_2534065146999194',
        StampCardProgress: '2533252167080492_2534065146999194',
      },
    },
    tiktok: {
      appId: '7725422882146306055',
      clientKey: 'aw5gi7wth70gor0e',
      // TikTok Mini Games IAA Rewarded Ad Placement ID (adUnitId)
      rewardedAdUnitId: '',
    },
    youtube: {
      rewardedEnabled: true,
    },
  };
})(window);
