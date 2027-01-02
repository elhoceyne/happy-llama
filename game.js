/**
 * Happy Llama — Natural Wilderness Mounted Riders Edition (Zero Sci-Fi / Zero Futuristic Elements!)
 * - 4 Natural Animal Mounts with Respectful Folkloric Human Riders & Unique Thrown Weapons:
 *   1. Highland Llama + Highland Scout (Feathered Spear — Starter)
 *   2. Wild Mustang + Frontier Cowboy (Spinning Hatchet — Unlocks after Great Condor @ 90m + 35 Coins)
 *   3. Timber Dire-Wolf + Woodland Archer (Bamboo Bow — Unlocks after Razor-Tusk Boar @ 210m + 95 Coins)
 *   4. Tundra Grizzly + Northern Tracker (Flint Harpoon — Unlocks after Glacier Mammoth @ 360m + 220 Coins)
 * - 100% Natural Biome-Blended Obstacles (Rocks, Breakable Timber Barricades, Rooted Branch/Icicle/Rock Overhangs,
 *   Tall Rock Spires / Totems, Bouncy Forest Toadstools, Swooping Mountain Hawks, Rolling Boulders)
 * - Scarce Low-Number Economy (PX_PER_METER = 32.0, 0 starter coins, single skill-placed trail coins, hard-earned unlocks)
 * - Natural Second-Wind Golden Wind-Gust Revive + Totem Draw + 4 Wild Apex Beast Boss Hunts
 */
(function (global) {
  'use strict';

  const platform = global.HappyLlamaPlatform;
  const audio = global.HappyLlamaAudio;
  const sprites = global.HappyLlamaSprites;
  const biomes = global.HappyLlamaBiomes;
  const icons = global.HappyLlamaIcons;
  const modalsUi = global.HappyLlamaUI;

  function iconSvg(name, cls) {
    return icons && typeof icons.svg === 'function' ? icons.svg(name, cls) : '';
  }

  function paintTotem(canvasEl, kind, isWin) {
    if (icons && typeof icons.paintTotemReel === 'function') {
      icons.paintTotemReel(canvasEl, kind, Boolean(isWin));
    }
  }

  const MOUNTS_CATALOG = [
    {
      id: 'llama',
      name: 'HIGHLAND LLAMA',
      rider: 'Highland Scout',
      weapon: 'spear',
      weaponLabel: 'SPEAR',
      dmg: 1.0,
      cd: 0.50,
      speedMult: 1.0,
      duckDur: 1.05,
      armorCd: 0,
      reqBoss: null,
      reqBossLabel: 'STARTER',
      cost: 0,
    },
    {
      id: 'horse',
      name: 'WILD MUSTANG',
      rider: 'Frontier Cowboy',
      weapon: 'hatchet',
      weaponLabel: 'HATCHET',
      dmg: 1.35,
      cd: 0.55,
      speedMult: 1.10,
      duckDur: 1.05,
      armorCd: 0,
      reqBoss: 'andean',
      reqBossLabel: 'CONDOR 90M',
      cost: 35,
    },
    {
      id: 'wolf',
      name: 'TIMBER WOLF',
      rider: 'Woodland Archer',
      weapon: 'arrow',
      weaponLabel: 'BOW',
      dmg: 1.20,
      cd: 0.40,
      speedMult: 1.14,
      duckDur: 1.25,
      armorCd: 0,
      reqBoss: 'sakura',
      reqBossLabel: 'BOAR 210M',
      cost: 95,
    },
    {
      id: 'bear',
      name: 'TUNDRA GRIZZLY',
      rider: 'Northern Tracker',
      weapon: 'harpoon',
      weaponLabel: 'HARPOON',
      dmg: 1.75,
      cd: 0.60,
      speedMult: 1.06,
      duckDur: 1.05,
      armorCd: 18.0,
      reqBoss: 'tundra',
      reqBossLabel: 'MAMMOTH 360M',
      cost: 220,
    },
  ];

  // 100% Natural Wilderness Cosmetics (Zero futuristic/neon items!)
  const COSMETICS = [
    { id: 'hat_cap_pixel', name: 'Straw Hat', slot: 'Head', rarity: 'Common', color: '#e6c26e' },
    { id: 'hat_bucket_sun', name: 'Woven Chullo', slot: 'Head', rarity: 'Common', color: '#d9483b' },
    { id: 'hat_beanie_noir', name: 'Wool Cap', slot: 'Head', rarity: 'Common', color: '#594236' },
    { id: 'face_shades_retro', name: 'Red Bandana', slot: 'Face', rarity: 'Common', color: '#c92a42' },
    { id: 'face_visor_mint', name: 'Pine Scarf', slot: 'Face', rarity: 'Common', color: '#3b8c52' },
    { id: 'face_glasses_cozy', name: 'Dust Goggles', slot: 'Face', rarity: 'Common', color: '#c9884f' },
    { id: 'back_pack_school', name: 'Leather Pack', slot: 'Back', rarity: 'Common', color: '#8c5328' },
    { id: 'back_float_duck', name: 'Hide Canteen', slot: 'Back', rarity: 'Common', color: '#b57647' },
    { id: 'back_cape_shadow', name: 'Wool Poncho', slot: 'Back', rarity: 'Common', color: '#9e3838' },
    { id: 'trail_spark_basic', name: 'Gold Dust', slot: 'Trail', rarity: 'Common', color: '#f5c242' },
    { id: 'trail_smoke_puff', name: 'Trail Dirt', slot: 'Trail', rarity: 'Common', color: '#d8c0a0' },
    { id: 'aura_bubble_soft', name: 'Warm Glow', slot: 'Aura', rarity: 'Common', color: '#ffd49e' },
    { id: 'hat_headphones_neon', name: 'Feather Crown', slot: 'Head', rarity: 'Rare', color: '#e6324b' },
    { id: 'face_mask_oni', name: 'Carved Mask', slot: 'Face', rarity: 'Rare', color: '#d97706' },
    { id: 'back_surf_holo', name: 'Bamboo Quiver', slot: 'Back', rarity: 'Rare', color: '#6b8c42' },
    { id: 'trail_pixel_dash', name: 'Leaf Breeze', slot: 'Trail', rarity: 'Rare', color: '#5ac476' },
    { id: 'aura_glitch_ring', name: 'Mist Halo', slot: 'Aura', rarity: 'Rare', color: '#b8e8ff' },
    { id: 'hat_crown_sunburst', name: 'Sun Plume', slot: 'Head', rarity: 'Rare', color: '#ffe047' },
    { id: 'back_cape_turbo', name: 'Wolf Pelt', slot: 'Back', rarity: 'Epic', color: '#9aa8b5' },
    { id: 'trail_rainbow_arcade', name: 'Petal Wind', slot: 'Trail', rarity: 'Epic', color: '#ff94c2' },
    { id: 'aura_eclipse_flame', name: 'Ember Aura', slot: 'Aura', rarity: 'Epic', color: '#f58f4f' },
    { id: 'face_hud_holo', name: 'Tracker Paint', slot: 'Face', rarity: 'Epic', color: '#ffe047' },
    { id: 'back_wings_gold_dragon', name: 'Condor Cloak', slot: 'Back', rarity: 'Legendary', color: '#f5c242' },
    { id: 'hat_crown_cyber_llama', name: 'Sun Chief Crown', slot: 'Head', rarity: 'Legendary', color: '#ffe047' },
  ];

  // Low, Gritty, Meaningful Trail Hunts (+2 Gold per Hunt, +5 Gold on Hunter Rank-Up!)
  const MISSION_POOL = [
    { type: 'dist', icon: 'mount', label: 'RIDE {t}M', base: 60, step: 25 },
    { type: 'coins', icon: 'coin', label: 'FIND {t} GOLD', base: 4, step: 2 },
    { type: 'duck', icon: 'duckDown', label: 'DUCK {t} ARCHES', base: 3, step: 1 },
    { type: 'smash', icon: 'target', label: 'BREAK {t} LOGS', base: 3, step: 1 },
    { type: 'hawks', icon: 'condor', label: 'FEND {t} HAWKS', base: 2, step: 1 },
    { type: 'boss', icon: 'trophy', label: 'SLAY {t} BEAST', base: 1, step: 1 },
  ];

  // Long-Run Wild Apex Beast Schedule (Hard-earned Boss Trophy Seals!)
  const BOSS_SCHEDULE = [
    { m: 90,  id: 'andean', icon: 'condor', name: 'GREAT CONDOR',    hp: 6,  bounty: 4 },
    { m: 210, id: 'sakura', icon: 'boar', name: 'RAZOR-TUSK BOAR', hp: 9,  bounty: 7 },
    { m: 360, id: 'tundra', icon: 'mammoth', name: 'GLACIER MAMMOTH', hp: 13, bounty: 12 },
    { m: 540, id: 'canyon', icon: 'scorpion', name: 'CANYON SCORPION', hp: 17, bounty: 18 },
  ];

  const TOTEM_KINDS = (icons && icons.TOTEM_KINDS) || ['herb', 'mount', 'coin', 'wind'];

  const PACK_COST = 15;
  const HERB_COST = 12;
  const AD_COOLDOWN_SEC = 300;
  const MIN_RUNS_BETWEEN_ADS = 3;
  const MAX_SESSION_AD_PROMPTS = 3;
  const MIN_RUN_SEC_FOR_REVIVE = 30;
  const BIOME_SPAN_PX = 2900;
  const PX_PER_METER = 32.0; // Very slow, weighty, earned distance (~4.5m/sec)!

  function hashRoll(seed, bannerId, rollIndex) {
    let h = (seed ^ (bannerId * 0x9e3779b1) ^ (rollIndex * 0x85ebca6b)) >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d) >>> 0;
    h = Math.imul(h ^ (h >>> 15), 0x846ca68b) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  }

  function makeMissionFromTemplate(tpl, rank, seedIdx) {
    const scale = Math.max(0, (rank || 1) - 1);
    const target = tpl.base + Math.min(4, scale) * tpl.step;
    return {
      id: `${tpl.type}_${Date.now()}_${seedIdx}`,
      type: tpl.type,
      icon: tpl.icon,
      label: tpl.label.replace('{t}', String(target)),
      target,
      progress: 0,
      done: false,
    };
  }

  function generateInitialMissions(rank) {
    return [MISSION_POOL[0], MISSION_POOL[2], MISSION_POOL[3]].map((tpl, i) =>
      makeMissionFromTemplate(tpl, rank || 1, i),
    );
  }

  function createFreshProfile() {
    return {
      schemaVersion: 4,
      prngSeed: (Date.now() & 0x7fffffff) || 133742,
      rollIndex: 0,
      epicPity: 0,
      legendaryPity: 0,
      coins: 0, // Scarce low-number start — earn every single gold piece on the trail!
      reviveHearts: 1,
      headstarts: 0,
      stars: 0,
      rank: 1,
      unlockedMounts: { llama: true },
      selectedMount: 'llama',
      defeatedBosses: {},
      missions: generateInitialMissions(1),
      stampProgress: 0,
      lastAdSec: 0,
      lastDailyDayUtc: -1,
      dailyStreak: 0,
      lastActiveDayUtc: -1,
      lastDailyBountyDayUtc: -1,
      lastRewardDay: -1,
      coachDuckDone: false,
      coachThrowDone: false,
      preferredBiome: 0,
      equipped: { Head: '', Face: '', Back: '', Aura: '', Trail: '' },
      owned: {},
      telemetry: {
        totalAttempts: 0,
        rollingEma: 0,
        recentScores: [],
        personalBest: 0,
        consecutiveFailures: 0,
        winStreak: 0,
        lastDifficulty: 0,
        lastTier: 0,
        runsSinceAdPrompt: 3,
      },
    };
  }

  function getActiveMountCfg() {
    return MOUNTS_CATALOG.find((m) => m.id === profile.selectedMount) || MOUNTS_CATALOG[0];
  }

  const canvas = document.getElementById('game-canvas');
  const displayCtx = canvas.getContext('2d');
  const pixelBuf = document.createElement('canvas');
  const pCtx = pixelBuf.getContext('2d');

  const view = { isPortrait: false, vw: 480, vh: 270, groundY: 220, hubGroundY: 176, corridorH: 144, llamaX: 72 };

  function syncViewportMetrics() {
    const w = Math.max(1, canvas.clientWidth);
    const h = Math.max(1, canvas.clientHeight);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    const aspect = w / h;
    view.isPortrait = aspect < 0.85;
    if (view.isPortrait) {
      view.vw = 220;
      view.vh = Math.max(280, Math.min(440, Math.round(220 / Math.max(0.42, aspect))));
      view.groundY = Math.round(view.vh * 0.72);
      view.hubGroundY = Math.round(view.vh * 0.61);
      view.corridorH = 156;
      view.llamaX = 32;
    } else {
      view.vh = 270;
      view.vw = Math.max(240, Math.min(640, Math.round(270 * aspect)));
      view.groundY = 220;
      view.hubGroundY = 176;
      view.corridorH = 144;
      view.llamaX = 72;
    }

    if (pixelBuf.width !== view.vw || pixelBuf.height !== view.vh) {
      pixelBuf.width = view.vw;
      pixelBuf.height = view.vh;
    }
    sim.llamaX = view.llamaX;
  }

  const ui = {
    hub: document.getElementById('hub-screen'),
    hud: document.getElementById('hud-screen'),
    store: document.getElementById('store-modal'),
    stables: document.getElementById('stables-modal'),
    slot: document.getElementById('slot-modal'),
    wardrobe: document.getElementById('wardrobe-modal'),
    gacha: document.getElementById('gacha-modal'),
    pause: document.getElementById('pause-modal'),
    gameover: document.getElementById('gameover-modal'),
    hubCoins: document.getElementById('hub-coins'),
    hubBest: document.getElementById('hub-best'),
    hubHeartsPill: document.getElementById('hub-hearts-pill'),
    hubHearts: document.getElementById('hub-hearts'),
    hubHeartPlus: document.getElementById('hub-heart-plus'),
    hubWorldBadge: document.getElementById('hub-world-badge'),
    hubFirstSubtitle: document.getElementById('hub-first-subtitle'),
    hubMissionsCard: document.getElementById('hub-missions-card'),
    hubRank: document.getElementById('hub-rank'),
    hubRankStars: document.getElementById('hub-rank-stars'),
    hubStreakPill: document.getElementById('hub-streak-pill'),
    hubStreakText: document.getElementById('hub-streak-text'),
    hubDailyBounty: document.getElementById('hub-daily-bounty'),
    btnMissionsToggle: document.getElementById('btn-missions-toggle'),
    hubMissionsList: document.getElementById('hub-missions-list'),
    hubStampDots: document.getElementById('hub-stamp-dots'),
    badgeStables: document.getElementById('badge-stables'),
    badgeStore: document.getElementById('badge-store'),
    badgePack: document.getElementById('badge-pack'),
    wardrobeCount: document.getElementById('wardrobe-count'),
    icSoundOn: document.getElementById('ic-sound-on'),
    icSoundOff: document.getElementById('ic-sound-off'),
    btnInvite: document.getElementById('btn-invite'),
    btnBiome: document.getElementById('btn-biome'),
    btnMute: document.getElementById('btn-mute'),
    btnPlay: document.getElementById('btn-play'),
    btnStables: document.getElementById('btn-stables'),
    btnStablesClose: document.getElementById('btn-stables-close'),
    stablesGrid: document.getElementById('stables-grid'),
    btnStore: document.getElementById('btn-store'),
    btnStoreClose: document.getElementById('btn-store-close'),
    btnStoreOdds: document.getElementById('btn-store-odds'),
    storeOddsDrawer: document.getElementById('store-odds-drawer'),
    btnBuyHerb: document.getElementById('btn-buy-herb'),
    btnPack: document.getElementById('btn-pack'),
    btnWardrobe: document.getElementById('btn-wardrobe'),
    btnDaily: document.getElementById('btn-daily'),
    btnOddsInfo: document.getElementById('btn-odds-info'),
    oddsDrawer: document.getElementById('odds-drawer'),
    pityInline: document.getElementById('pity-inline'),
    btnWardrobeClose: document.getElementById('btn-wardrobe-close'),
    wardrobeTabs: document.getElementById('wardrobe-tabs'),
    wardrobeGrid: document.getElementById('wardrobe-grid'),
    hudScore: document.getElementById('hud-score'),
    hudMilestone: document.getElementById('hud-milestone'),
    hudMilestoneIcon: document.getElementById('hud-milestone-icon'),
    hudMilestoneText: document.getElementById('hud-milestone-text'),
    bossHud: document.getElementById('boss-hud'),
    bossIcon: document.getElementById('boss-icon'),
    bossName: document.getElementById('boss-name'),
    bossHpFill: document.getElementById('boss-hp-fill'),
    hudFever: document.getElementById('hud-fever'),
    hudFeverIcon: document.getElementById('hud-fever-icon'),
    hudFeverText: document.getElementById('hud-fever-text'),
    hudTokensPill: document.getElementById('hud-tokens-pill'),
    hudTokens: document.getElementById('hud-tokens'),
    hudCoins: document.getElementById('hud-coins'),
    hudBoostFill: document.getElementById('hud-boost-fill'),
    btnDuck: document.getElementById('btn-duck'),
    btnThrow: document.getElementById('btn-throw'),
    btnThrowIcon: document.getElementById('btn-throw-icon'),
    btnThrowLabel: document.getElementById('btn-throw-label'),
    throwCdFill: document.getElementById('throw-cd-fill'),
    missionToast: document.getElementById('mission-toast'),
    missionToastText: document.getElementById('mission-toast-text'),
    tapHint: document.getElementById('tap-hint'),
    btnBoost: document.getElementById('btn-boost'),
    btnPause: document.getElementById('btn-pause'),
    btnResume: document.getElementById('btn-resume'),
    btnQuitHub: document.getElementById('btn-quit-hub'),
    slotTokensLeft: document.getElementById('slot-tokens-left'),
    slotReelWraps: [
      document.getElementById('reel-wrap-0'),
      document.getElementById('reel-wrap-1'),
      document.getElementById('reel-wrap-2'),
    ],
    slotReels: [
      document.getElementById('reel-0'),
      document.getElementById('reel-1'),
      document.getElementById('reel-2'),
    ],
    slotPrizeBanner: document.getElementById('slot-prize-banner'),
    btnSlotSpin: document.getElementById('btn-slot-spin'),
    btnSlotSkip: document.getElementById('btn-slot-skip'),
    gachaRarity: document.getElementById('gacha-rarity'),
    gachaTitle: document.getElementById('gacha-title'),
    gachaSlotTag: document.getElementById('gacha-slot-tag'),
    gachaStars: document.getElementById('gacha-stars'),
    gachaPreviewCanvas: document.getElementById('gacha-preview-canvas'),
    btnGachaEquip: document.getElementById('btn-gacha-equip'),
    btnGachaClose: document.getElementById('btn-gacha-close'),
    goNewBest: document.getElementById('go-new-best'),
    goScoreBig: document.getElementById('go-score-big'),
    goNearmiss: document.getElementById('go-nearmiss'),
    goCoinsEarned: document.getElementById('go-coins-earned'),
    goBestVal: document.getElementById('go-best-val'),
    goMissionsSummary: document.getElementById('go-missions-summary'),
    btnRevive: document.getElementById('btn-revive'),
    btnReviveLabel: document.getElementById('btn-revive-label'),
    btnPostOffer: document.getElementById('btn-post-offer'),
    btnPostOfferLabel: document.getElementById('btn-post-offer-label'),
    btnShareRun: document.getElementById('btn-share-run'),
    btnRestart: document.getElementById('btn-restart'),
    btnGoHub: document.getElementById('btn-go-hub'),
    socialToast: document.getElementById('social-toast'),
  };

  let profile = createFreshProfile();
  let cloudSaveTimer = null;
  let toastTimer = null;
  let socialToastTimer = null;
  let slotSpinning = false;
  let state = 'hub';
  let sessionAdPromptsShown = 0;
  let lastPostOffer = null;
  let lastRunResult = null;
  let lastRevealedPull = null;
  let activeReviveMode = null;
  let activeWardrobeSlot = 'All';
  let hubMissionsExpanded = false;
  let runMissionStart = {};
  let lastHudMilestoneKey = '';
  let lastBossIconKey = '';
  let lastFeverIconKey = '';
  let activeDda = { scalar: 0, tier: 0, spawnScale: 1, forgiveness: 1 };

  const sim = {
    llamaX: 72,
    y: 0,
    vy: 0,
    onGround: true,
    jumpsRemaining: 2,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    duckTimer: 0,
    duckHeld: false,
    pendingDuckOnLand: false,
    landSquashTimer: 0,
    hitstopTimer: 0,
    hasJumpedOnce: false,
    runAnimTime: 0,
    strideDustTimer: 0,
    scrollDist: 0,
    biomeDist: 0,
    biomeIndex: 0,
    transition: { active: false, style: 'cloud_torii', timer: 0, duration: 2.3, swapped: false, progress01: 0 },
    alive: false,
    distanceMeters: 0,
    bestSignMeters: -1,
    bestSignPassed: false,
    score: 0,
    coins: 0,
    runTotemTokens: 0,
    elapsed: 0,
    vaultStreak: 0,
    feverTier: 0,
    boostMeter: 0,
    boostRem: 0,
    invulnRem: 0,
    throwCooldown: 0,
    throwAnimTimer: 0,
    bearArmorCd: 0,
    chunkCount: 0,
    reviveUsed: false,
    spawnCursorX: 240,
    hawkCooldown: 7.5,
    boulderCooldown: 12.0,
    skidSpeed: 0,
    reviveAnim: { active: false, timer: 0, duration: 1.15, boomed: false, startY: 0 },
    nextBossIdx: 0,
    nextBossMeters: BOSS_SCHEDULE[0].m,
    boss: {
      active: false, id: 'andean', icon: 'condor', name: 'GREAT CONDOR',
      hp: 6, maxHp: 6, bounty: 4, phase: 'intro',
      x: 300, targetX: 170, y: 40, targetY: 40,
      timer: 0, attackStep: 0, telegraphTimer: 0, nextLane: 12,
      flashTimer: 0, recoilX: 0,
    },
    thrownWeapons: [],
    bossProjectiles: [],
    overhangs: [],
    tallSpires: [],
    obstacles: [],
    pads: [],
    hawks: [],
    boulders: [],
    totemTokens: [],
    coinEntities: [],
    shockwaves: [],
    particles: [],
    popups: [],
    trail: [],
    shakeTimer: 0,
    shakeMag: 0,
    rng: 1337,
  };

  function nextSimRand() {
    let x = sim.rng >>> 0;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    sim.rng = x >>> 0;
    return (sim.rng & 0xffffff) / 16777216;
  }

  function persistImmediate() {
    platform.saveLocalImmediate(JSON.stringify(profile));
    clearTimeout(cloudSaveTimer);
    cloudSaveTimer = setTimeout(() => {
      platform.saveCloudData(JSON.stringify(profile));
    }, 500);
  }

  // =========================================================================
  // DAILY CAMPFIRE STREAK & 3-HUNT MISSION PROGRESSION
  // =========================================================================
  function getTodayUtcDay() {
    return Math.floor(Date.now() / 86400000);
  }

  function syncDailyCampfireStreak() {
    const todayUtc = getTodayUtcDay();
    const lastDay = typeof profile.lastActiveDayUtc === 'number' ? profile.lastActiveDayUtc : -1;
    if (lastDay === todayUtc) {
      profile.dailyStreak = Math.max(1, profile.dailyStreak || 1);
      return;
    }
    if (lastDay === todayUtc - 1) {
      profile.dailyStreak = (profile.dailyStreak || 0) + 1;
      profile.lastActiveDayUtc = todayUtc;
      let giftMsg = '';
      if (profile.dailyStreak === 3) {
        profile.reviveHearts = (profile.reviveHearts || 0) + 1;
        giftMsg = 'DAY 3 CAMPFIRE STREAK! +1 HERB';
      } else if (profile.dailyStreak % 5 === 0) {
        profile.coins += 3;
        giftMsg = `DAY ${profile.dailyStreak} CAMPFIRE STREAK! +3 GOLD`;
      } else if (profile.dailyStreak >= 2) {
        profile.coins += 2;
        giftMsg = `DAY ${profile.dailyStreak} CAMPFIRE STREAK! +2 GOLD`;
      }
      persistImmediate();
      if (giftMsg) showSocialToast(giftMsg);
    } else {
      profile.dailyStreak = 1;
      profile.lastActiveDayUtc = todayUtc;
      persistImmediate();
    }
  }

  function showMissionToast(text) {
    if (!ui.missionToast || !ui.missionToastText) return;
    ui.missionToastText.textContent = text;
    ui.missionToast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      ui.missionToast.classList.add('hidden');
    }, 2200);
  }

  function advanceMission(type, amount) {
    if (!amount || amount <= 0 || !Array.isArray(profile.missions)) return;
    let changed = false;
    for (const m of profile.missions) {
      if (m.done || m.type !== type) continue;
      m.progress = Math.min(m.target, m.progress + amount);
      changed = true;
      if (m.progress >= m.target) {
        m.done = true;
        profile.coins += 2;
        profile.stars = (profile.stars || 0) + 1;
        audio.play('mission_complete');

        const todayUtc = getTodayUtcDay();
        const prevBountyDay = Math.max(
          typeof profile.lastDailyBountyDayUtc === 'number' ? profile.lastDailyBountyDayUtc : -1,
          typeof profile.lastRewardDay === 'number' ? profile.lastRewardDay : -1,
        );
        let dailyBountyAwarded = false;
        if (prevBountyDay !== todayUtc) {
          profile.lastDailyBountyDayUtc = todayUtc;
          profile.lastRewardDay = todayUtc;
          profile.coins += 3;
          dailyBountyAwarded = true;
        }

        if (profile.stars >= 3) {
          profile.stars -= 3;
          profile.rank = (profile.rank || 1) + 1;
          profile.coins += 5;
          audio.play('fanfare');
          showMissionToast(
            dailyBountyAwarded
              ? `RANK LV.${profile.rank}! +5 GOLD · DAILY BOUNTY +3`
              : `RANK LV.${profile.rank}! +5 GOLD`,
          );
        } else if (dailyBountyAwarded) {
          showMissionToast('DAILY BOUNTY +3 GOLD (+5 TOTAL)');
        } else {
          showMissionToast(`${m.label} +2 GOLD`);
        }
      }
    }
    if (changed) persistImmediate();
  }

  function rotateCompletedMissions() {
    if (!Array.isArray(profile.missions) || profile.missions.length !== 3) {
      profile.missions = generateInitialMissions(profile.rank || 1);
      return;
    }
    const activeTypes = new Set(profile.missions.filter((m) => !m.done).map((m) => m.type));
    for (let i = 0; i < profile.missions.length; i++) {
      if (!profile.missions[i].done) continue;
      const candidates = MISSION_POOL.filter((tpl) => !activeTypes.has(tpl.type));
      const pick = candidates[Math.floor(Math.random() * candidates.length)] || MISSION_POOL[0];
      activeTypes.add(pick.type);
      profile.missions[i] = makeMissionFromTemplate(pick, profile.rank || 1, i);
    }
    persistImmediate();
  }

  function renderMissionsInto(container, options) {
    if (!container || !Array.isArray(profile.missions)) return 0;
    const opts = options || {};
    let list = profile.missions;

    if (opts.spotlightOnly && !hubMissionsExpanded) {
      const incomplete = list.filter((m) => !m.done);
      if (incomplete.length > 0) {
        let best = incomplete[0];
        let bestRatio = best.progress / Math.max(1, best.target);
        for (let i = 1; i < incomplete.length; i++) {
          const r = incomplete[i].progress / Math.max(1, incomplete[i].target);
          if (r > bestRatio) {
            bestRatio = r;
            best = incomplete[i];
          }
        }
        list = [best];
      } else if (list.length > 0) {
        list = [list[0]];
      }
    } else if (opts.progressedOnly) {
      list = list.filter((m) => m.done || m.progress > (runMissionStart[m.id] || 0));
    }

    container.innerHTML = '';
    for (const m of list) {
      const pct = Math.min(100, Math.round((m.progress / Math.max(1, m.target)) * 100));
      const iconKey = icons && typeof icons.missionIcon === 'function' ? icons.missionIcon(m.type) : 'star';
      const countHtml = m.done
        ? `${iconSvg('check', 'ic-xs')}<span>+2</span>`
        : `${Math.floor(m.progress)}/${m.target}`;
      const row = document.createElement('div');
      row.className = `mission-row${m.done ? ' done' : ''}`;
      row.innerHTML =
        `<span class="mission-icon">${iconSvg(iconKey, 'ic-sm')}</span>` +
        `<div class="mission-info">` +
          `<div class="mission-top"><span>${m.label}</span><span class="mission-count">${countHtml}</span></div>` +
          `<div class="mission-bar"><div class="mission-bar-fill" style="width:${pct}%"></div></div>` +
        `</div>`;
      container.appendChild(row);
    }
    return list.length;
  }

  // =========================================================================
  // STABILIZED DDA, LOW-NUMBER GEAR PACKS & MARATHON-RESPECTFUL AD PACING
  // =========================================================================
  function evaluateDda() {
    const t = profile.telemetry;
    if (t.totalAttempts < 2) return { scalar: 0, tier: 0, spawnScale: 1, forgiveness: 1 };
    const par = 75;
    const sorted = [...t.recentScores].sort((a, b) => a - b);
    const med = sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0;
    const ref = t.totalAttempts < 5 ? par : Math.max(par, 0.7 * t.personalBest + 0.3 * med);
    const ratio = ref > 0 ? t.rollingEma / ref : 1;

    let nextTier = 0;
    if (t.lastTier === -1) nextTier = (ratio > 0.65 && t.consecutiveFailures === 0) ? (ratio >= 0.85 ? 1 : 0) : -1;
    else if (t.consecutiveFailures >= 3 || ratio < 0.45) nextTier = -1;
    else if (t.winStreak >= 3 || ratio >= 0.85) nextTier = 1;

    const target = nextTier === -1 ? -0.30 : (nextTier === 1 ? 0.35 : 0);
    const delta = Math.max(-0.10, Math.min(0.10, target - t.lastDifficulty));
    const scalar = Math.max(-0.30, Math.min(0.35, t.lastDifficulty + delta));
    t.lastDifficulty = scalar;
    t.lastTier = nextTier;

    return {
      scalar,
      tier: nextTier,
      spawnScale: 1 + scalar * 0.30,
      forgiveness: 1 - scalar * 0.30,
    };
  }

  function recordRunTelemetry(result) {
    const t = profile.telemetry;
    t.totalAttempts++;
    t.runsSinceAdPrompt++;
    if (result.score > t.personalBest) t.personalBest = result.score;
    t.recentScores.push(result.score);
    if (t.recentScores.length > 5) t.recentScores.shift();
    t.rollingEma = t.totalAttempts === 1 ? result.score : (0.35 * result.score + 0.65 * t.rollingEma);
    if (result.score >= 85) { t.winStreak++; t.consecutiveFailures = 0; }
    else { t.consecutiveFailures++; t.winStreak = 0; }
  }

  function executeGachaRoll(bannerId, minRarity) {
    const hR = hashRoll(profile.prngSeed, bannerId, profile.rollIndex);
    const hI = hashRoll(profile.prngSeed ^ 0xa5a5a5a5, bannerId, profile.rollIndex);
    profile.rollIndex++;
    profile.epicPity++;
    profile.legendaryPity++;

    const order = { Common: 0, Rare: 1, Epic: 2, Legendary: 3 };
    let rarity = 'Common';
    if (profile.legendaryPity >= 35) rarity = 'Legendary';
    else if (profile.epicPity >= 10) rarity = 'Epic';
    else {
      const r = hR % 10000;
      if (r < 6000) rarity = 'Common';
      else if (r < 8500) rarity = 'Rare';
      else if (r < 9700) rarity = 'Epic';
      else rarity = 'Legendary';
    }

    if (order[rarity] < order[minRarity]) rarity = minRarity;
    if (rarity === 'Legendary') { profile.legendaryPity = 0; profile.epicPity = 0; }
    else if (rarity === 'Epic') { profile.epicPity = 0; }

    const pool = COSMETICS.filter((c) => c.rarity === rarity);
    const item = pool[hI % pool.length];
    const currentLv = profile.owned[item.id] || 0;
    let overflowCoins = 0;
    let newLevel = 1;
    const isDupe = currentLv > 0;
    if (!isDupe) profile.owned[item.id] = 1;
    else if (currentLv < 3) { profile.owned[item.id] = currentLv + 1; newLevel = currentLv + 1; }
    else { newLevel = 3; overflowCoins = 4; profile.coins += overflowCoins; }

    persistImmediate();
    return { item, rarity, isDupe, newLevel, overflowCoins };
  }

  function inAdCooldown() {
    const nowSec = Math.floor(Date.now() / 1000);
    return profile.lastAdSec > 0 && (nowSec - profile.lastAdSec) < AD_COOLDOWN_SEC;
  }

  function canOfferDailyPull() {
    if (!platform.isRewardedAvailable()) return false;
    return profile.lastDailyDayUtc !== Math.floor(Date.now() / 86400000);
  }

  function evaluatePostRunOffer(result, isNewBest) {
    const t = profile.telemetry;
    if (
      !platform.isRewardedAvailable() ||
      t.totalAttempts <= 2 ||
      sessionAdPromptsShown >= MAX_SESSION_AD_PROMPTS ||
      inAdCooldown() ||
      t.runsSinceAdPrompt < MIN_RUNS_BETWEEN_ADS ||
      result.duration >= 90 ||
      isNewBest
    ) {
      return null;
    }
    const nextStamp = Math.min(3, profile.stampProgress + 1);
    if (nextStamp >= 3) return { placement: 'StampCardProgress', btnText: 'EPIC GEAR!' };
    if (result.coins >= 2) return { placement: 'DoubleRunCoins', btnText: `2X (+${result.coins})` };
    return null;
  }

  function recordAdWatched(placement) {
    sessionAdPromptsShown++;
    profile.lastAdSec = Math.floor(Date.now() / 1000);
    profile.telemetry.runsSinceAdPrompt = 0;
    if (placement === 'DailyFreePull') profile.lastDailyDayUtc = Math.floor(Date.now() / 86400000);
    else if (placement === 'DoubleRunCoins' || placement === 'StampCardProgress') profile.stampProgress++;
    persistImmediate();
  }

  function hasAnyMountReadyToUnlock() {
    for (const m of MOUNTS_CATALOG) {
      if (profile.unlockedMounts[m.id]) continue;
      const bossOk = !m.reqBoss || Boolean(profile.defeatedBosses[m.reqBoss]);
      if (bossOk && profile.coins >= m.cost) return true;
    }
    return false;
  }

  // =========================================================================
  // NATURAL BIOME-BLENDED TRAIL SPAWNER & SCARCE SINGLE-COIN PLACEMENT
  // =========================================================================
  function maybeSpawnScarceCoin(x, y) {
    // Scarce low-number economy: ONLY 1 single Gold Coin in ~45% of trail sectors, placed in daring spots!
    if (nextSimRand() < 0.46) {
      sim.coinEntities.push({ x, y: Math.max(9, Math.min(view.corridorH - 18, y)), collected: false });
    }
  }

  function spawnTrailSector() {
    const biome = biomes.getBiome(sim.biomeIndex);
    const speedFactor = 1 + (1 - Math.exp(-sim.elapsed / 105)) * 0.24;
    // Strict kinematic recovery spacing (>= 148px) so every jump & duck feels 100% logical!
    const gap = Math.max(148, (164 * speedFactor) / Math.max(0.90, activeDda.spawnScale));
    const cx = sim.spawnCursorX;

    let archetype;
    if (sim.chunkCount === 0) archetype = 0;      // Rooted Natural Overhang Arch -> Breakable Wooden Barricade!
    else if (sim.chunkCount === 1) archetype = 2; // Tall Natural Spire + Bouncy Toadstool!
    else archetype = Math.floor(nextSimRand() * 5);
    sim.chunkCount++;

    if (archetype === 0) {
      // 1. ROOTED NATURAL BRANCH/ICICLE/ROCK OVERHANG (DUCK UNDER!) -> Breakable Wooden Barricade (THROW OR JUMP!)
      sim.overhangs.push({ x: cx + 16, w: 48, clearanceY: 25, biomeId: biome.id, ducked: false, smashed: false });
      maybeSpawnScarceCoin(cx + 40, 9); // Single precious coin tucked right underneath!
      const nextX = cx + 64 + gap;
      sim.obstacles.push({ x: nextX, variant: 1, breakable: true, biomeId: biome.id, w: 26, h: 22, smashed: false });
      sim.spawnCursorX = nextX + 28 + gap;
    } else if (archetype === 1) {
      // 2. NATURAL BOULDER HOP -> BREAKABLE WOOD FENCE
      sim.obstacles.push({ x: cx + 18, variant: 0, breakable: false, biomeId: biome.id, w: 26, h: 22, smashed: false });
      maybeSpawnScarceCoin(cx + 31, 56);
      const nextX = cx + 44 + gap;
      sim.obstacles.push({ x: nextX, variant: 1, breakable: true, biomeId: biome.id, w: 26, h: 22, smashed: false });
      sim.spawnCursorX = nextX + 28 + gap;
    } else if (archetype === 2) {
      // 3. TALL ROOTED ROCK SPIRE / TRAIL TOTEM (DOUBLE-LEAP!)
      sim.tallSpires.push({ x: cx + 26, w: 24, h: 45, biomeId: biome.id, vaulted: false, smashed: false });
      maybeSpawnScarceCoin(cx + 38, 76);
      if (sim.totemTokens.length === 0 && sim.distanceMeters > 35 && nextSimRand() < 0.28) {
        sim.totemTokens.push({ x: cx + 122, baseY: 54, y: 54, phase: nextSimRand() * 6.28, collected: false });
      }
      sim.spawnCursorX = cx + 52 + gap;
    } else if (archetype === 3) {
      // 4. BOUNCY FOREST TOADSTOOL VAULT OVER TALL SPIRE + BOULDER
      sim.pads.push({ x: cx + 12, used: false, springTimer: 0 });
      sim.tallSpires.push({ x: cx + 64, w: 24, h: 45, biomeId: biome.id, vaulted: false, smashed: false });
      sim.obstacles.push({ x: cx + 92, variant: 0, breakable: false, biomeId: biome.id, w: 26, h: 22, smashed: false });
      maybeSpawnScarceCoin(cx + 76, 86);
      sim.spawnCursorX = cx + 120 + gap;
    } else {
      // 5. BREAKABLE LOG BARRICADE -> CLEAR GAP -> ROOTED OVERHANG ARCH
      sim.obstacles.push({ x: cx + 16, variant: 1, breakable: true, biomeId: biome.id, w: 26, h: 22, smashed: false });
      const nextX = cx + 44 + gap;
      sim.overhangs.push({ x: nextX, w: 48, clearanceY: 25, biomeId: biome.id, ducked: false, smashed: false });
      maybeSpawnScarceCoin(nextX + 24, 9);
      sim.spawnCursorX = nextX + 48 + gap;
    }
  }

  // =========================================================================
  // ACTIVE RIDER WEAPON THROWING (Spear / Cowboy Hatchet / Bow / Harpoon!)
  // =========================================================================
  function throwRiderWeapon() {
    if (state !== 'playing' || !sim.alive) return;
    if (sim.throwCooldown > 0) return;

    if (!profile.coachThrowDone) {
      profile.coachThrowDone = true;
      persistImmediate();
    }

    const mCfg = getActiveMountCfg();
    sim.throwCooldown = mCfg.cd;
    sim.throwAnimTimer = 0.22;
    audio.play('throw_weapon');

    const startX = sim.llamaX + 34;
    const startY = sim.y + (sim.duckTimer > 0 ? 15 : 26);

    if (mCfg.weapon === 'arrow') {
      sim.thrownWeapons.push({ kind: 'arrow', dmg: mCfg.dmg, x: startX, y: startY, vx: 375, vy: 14, grav: 55, rot: 0, pierce: false });
    } else if (mCfg.weapon === 'hatchet') {
      sim.thrownWeapons.push({ kind: 'hatchet', dmg: mCfg.dmg, x: startX, y: startY, vx: 290, vy: 92, grav: 290, rot: 0, pierce: false });
    } else if (mCfg.weapon === 'harpoon') {
      sim.thrownWeapons.push({ kind: 'harpoon', dmg: mCfg.dmg, x: startX, y: startY, vx: 335, vy: 46, grav: 165, rot: 0, pierce: true });
    } else {
      sim.thrownWeapons.push({ kind: 'spear', dmg: mCfg.dmg, x: startX, y: startY, vx: 325, vy: 56, grav: 195, rot: 0, pierce: false });
    }
    spawnPixelBurst(startX, view.groundY - startY, '#ffe082', 3);
  }

  // =========================================================================
  // WILD APEX BEAST BOSS HUNTS (90m, 210m, 360m, 540m!)
  // =========================================================================
  function startBossHunt(def) {
    const targetX = view.isPortrait ? (view.vw - 56) : Math.min(view.vw - 68, sim.llamaX + 245);
    const safeCutX = view.vw * 0.55;
    sim.obstacles = sim.obstacles.filter((o) => o.x < safeCutX);
    sim.overhangs = sim.overhangs.filter((o) => o.x < safeCutX);
    sim.tallSpires = sim.tallSpires.filter((o) => o.x < safeCutX);
    sim.hawks = [];
    sim.boulders = [];
    sim.bossProjectiles = [];

    sim.boss = {
      active: true,
      id: def.id,
      icon: def.icon,
      name: def.name,
      hp: def.hp,
      maxHp: def.hp,
      bounty: def.bounty,
      phase: 'intro',
      x: view.vw + 58,
      targetX,
      y: def.id === 'andean' ? 38 : 0,
      targetY: def.id === 'andean' ? 38 : 0,
      timer: 0,
      attackStep: 0,
      telegraphTimer: 0,
      nextLane: 12,
      flashTimer: 0,
      recoilX: 0,
    };

    audio.play('boss_siren');
    audio.setBossBgm(true);
    sim.shakeTimer = 0.28;
    sim.shakeMag = 3.2;
    addPopup(view.vw * 0.5, view.groundY - 96, `${def.name}!`, '#ffe066');
    addPopup(view.vw * 0.5, view.groundY - 74, `THROW ${getActiveMountCfg().weaponLabel}!`, '#ffe066');
    refreshHud();
  }

  function damageBoss(amount) {
    const b = sim.boss;
    if (!b.active || b.phase !== 'fight') return;
    b.hp = Math.max(0, b.hp - amount);
    b.flashTimer = 0.20;
    b.recoilX = 14;
    sim.hitstopTimer = 0.04;
    sim.shakeTimer = 0.18;
    sim.shakeMag = 3.4;
    audio.play('boss_hit');
    spawnPixelBurst(b.x + 18, view.groundY - b.y - 22, '#ffe066', 10);
    spawnPixelBurst(b.x + 18, view.groundY - b.y - 22, '#d9483b', 8);

    if (b.hp <= 0) {
      b.phase = 'defeat';
      b.timer = 0;
      sim.bossProjectiles = [];
      audio.play('boss_explode');
      sim.shakeTimer = 0.45;
      sim.shakeMag = 5.0;
    }
    refreshHud();
  }

  function updateBoss(dt, llamaL, llamaR, llamaB, llamaT) {
    const b = sim.boss;
    if (!b.active) return;

    b.targetX = view.isPortrait ? (view.vw - 56) : Math.min(view.vw - 68, sim.llamaX + 245);
    if (b.flashTimer > 0) b.flashTimer = Math.max(0, b.flashTimer - dt);
    if (b.recoilX > 0) b.recoilX = Math.max(0, b.recoilX - 58 * dt);

    if (b.phase === 'intro') {
      b.timer += dt;
      const p = Math.min(1, b.timer / 1.0);
      b.x = (view.vw + 58) + (b.targetX - (view.vw + 58)) * (1 - Math.pow(1 - p, 2.5));
      if (b.timer >= 1.0) {
        b.phase = 'fight';
        b.timer = 0.85;
        b.attackStep = 0;
        b.telegraphTimer = 0;
      }
      return;
    }

    if (b.phase === 'defeat') {
      b.timer += dt;
      b.y = Math.max(0, b.y - 22 * dt);
      if (Math.random() < 0.65) {
        spawnPixelBurst(b.x + 14 + Math.random() * 24, view.groundY - b.y - 12 - Math.random() * 22, Math.random() < 0.5 ? '#ffe066' : '#d98657', 4);
      }
      if (b.timer >= 1.05) {
        const bx = b.x + 22;
        const by = view.groundY - b.y - 22;
        const slainId = b.id;
        const bounty = b.bounty;
        b.active = false;
        audio.setBossBgm(false);

        // Permanently record Boss Trophy Seal for Stables Mount Unlocks!
        profile.defeatedBosses[slainId] = true;
        persistImmediate();

        // Schedule next long-run Boss Hunt
        sim.nextBossIdx++;
        if (sim.nextBossIdx < BOSS_SCHEDULE.length) {
          sim.nextBossMeters = BOSS_SCHEDULE[sim.nextBossIdx].m;
        } else {
          sim.nextBossMeters = Math.floor(sim.distanceMeters) + 200;
        }

        clearTrailWithEarthTremor(bx, by, '#ffe066', '#f59e0b');
        for (let k = 0; k < bounty; k++) {
          sim.coinEntities.push({
            x: bx + (Math.random() - 0.5) * 34,
            y: Math.max(14, b.y + 14 + (Math.random() - 0.5) * 26),
            collected: false,
            magnet: true,
          });
        }
        sim.runTotemTokens++;
        gainBoostCharge(42);
        advanceMission('boss', 1);
        addPopup(view.vw * 0.5, view.groundY - 96, `BEAST SLAIN! +${bounty}`, '#ffe066', sprites.coinFrames[0]);

        sim.spawnCursorX = Math.max(view.vw + 165, sim.spawnCursorX);
        if (!sim.transition.active) triggerBiomePortalTransition();
        refreshHud();
      }
      return;
    }

    // FIGHT PHASE: Natural wild beast pacing & telegraphed Low (Jump) / Head (Duck) attacks!
    b.x += (b.targetX + b.recoilX - b.x) * Math.min(1, dt * 7);
    const hoverOffset = b.id === 'andean' ? Math.sin(sim.elapsed * 4) * 8 : 0;
    b.y += ((b.targetY + hoverOffset) - b.y) * Math.min(1, dt * 6);

    if (b.telegraphTimer > 0) {
      b.telegraphTimer -= dt;
      if (b.telegraphTimer <= 0) {
        const distSpan = Math.max(96, b.x - sim.llamaX);
        sim.bossProjectiles.push({
          x: b.x - 4,
          y: b.nextLane,
          vx: -(distSpan / 0.88),
        });
        audio.play('boss_shot');
        b.attackStep++;
        b.timer = 1.65;
      }
    } else {
      b.timer -= dt;
      if (b.timer <= 0) {
        b.nextLane = (b.attackStep % 2 === 0) ? 12 : 30;
        b.targetY = b.id === 'andean' ? (b.nextLane + 14) : 0;
        b.telegraphTimer = 0.65;
        audio.play('rock_rumble');
      }
    }

    for (let i = sim.bossProjectiles.length - 1; i >= 0; i--) {
      const p = sim.bossProjectiles[i];
      p.x += p.vx * dt;
      const hitX = llamaR > p.x - 7 && llamaL < p.x + 7;
      const hitY = llamaB < p.y + 6 && llamaT > p.y - 6;
      if (hitX && hitY) {
        sim.bossProjectiles.splice(i, 1);
        if (sim.boostRem > 0) {
          audio.play('impact');
          spawnPixelBurst(p.x, view.groundY - p.y, '#ffe066', 8);
        } else {
          if (handleHazardHit()) return;
        }
        continue;
      }
      if (p.x < -30) sim.bossProjectiles.splice(i, 1);
    }
  }

  // =========================================================================
  // RUN LIFECYCLE, NATURAL SECOND-WIND REVIVE & TOTEM DRAW
  // =========================================================================
  function clearTrailWithEarthTremor(cx, cy, col1, col2) {
    sim.shockwaves.push({ x: cx, y: cy, r: 6, maxR: Math.max(view.vw, view.vh) * 1.15, color: col1, life: 0.55, maxLife: 0.55 });
    sim.shockwaves.push({ x: cx, y: cy, r: 2, maxR: Math.max(view.vw, view.vh) * 0.90, color: col2, life: 0.45, maxLife: 0.45 });

    for (const o of sim.overhangs) { if (!o.smashed) { o.smashed = true; spawnPixelBurst(o.x + 24, view.groundY - 26, col1, 8); } }
    for (const s of sim.tallSpires) { if (!s.smashed) { s.smashed = true; spawnPixelBurst(s.x + 12, view.groundY - 24, col1, 8); } }
    for (const o of sim.obstacles) { if (!o.smashed) { o.smashed = true; spawnPixelBurst(o.x + 14, view.groundY - 12, col1, 8); } }
    sim.hawks = [];
    sim.boulders = [];
    sim.bossProjectiles = [];
  }

  function startNewRun() {
    syncViewportMetrics();
    audio.unlock();
    audio.startBgm();
    audio.setTurboBgm(false);
    audio.setBossBgm(false);

    const mCfg = getActiveMountCfg();
    activeDda = evaluateDda();
    sim.rng = ((profile.rollIndex + profile.telemetry.totalAttempts + 1337) * 2654435761) >>> 0 || 999;
    sim.biomeIndex = profile.preferredBiome || 0;
    sim.scrollDist = 0;
    sim.biomeDist = 0;
    sim.transition.active = false;
    sim.transition.timer = 0;
    sim.transition.swapped = false;
    sim.transition.progress01 = 0;

    sim.y = 0;
    sim.vy = 0;
    sim.onGround = true;
    sim.jumpsRemaining = 2;
    sim.coyoteTimer = 0.11;
    sim.jumpBufferTimer = 0;
    sim.duckTimer = 0;
    sim.duckHeld = false;
    sim.pendingDuckOnLand = false;
    if (ui.btnDuck) ui.btnDuck.classList.remove('held');
    sim.landSquashTimer = 0;
    sim.hitstopTimer = 0;
    sim.hasJumpedOnce = profile.telemetry.totalAttempts > 0;
    sim.alive = true;

    sim.distanceMeters = 0;
    sim.bestSignMeters = profile.telemetry.personalBest > 15 ? profile.telemetry.personalBest : -1;
    sim.bestSignPassed = false;
    sim.score = 0;
    sim.coins = 0;
    sim.runTotemTokens = 0;
    sim.elapsed = 0;
    sim.vaultStreak = 0;
    sim.feverTier = 0;
    sim.boostMeter = 0;
    sim.boostRem = 0;
    sim.invulnRem = 0.6;
    sim.invulnBlink = false;
    sim.throwCooldown = 0;
    sim.throwAnimTimer = 0;
    sim.bearArmorCd = 0;
    sim.chunkCount = 0;
    sim.reviveUsed = false;
    sim.hawkCooldown = 7.5;
    sim.boulderCooldown = 12.0;
    sim.skidSpeed = 0;
    sim.reviveAnim.active = false;
    sim.nextBossIdx = 0;
    sim.nextBossMeters = BOSS_SCHEDULE[0].m;
    sim.boss.active = false;

    sim.thrownWeapons = [];
    sim.bossProjectiles = [];
    sim.overhangs = [];
    sim.tallSpires = [];
    sim.obstacles = [];
    sim.pads = [];
    sim.hawks = [];
    sim.boulders = [];
    sim.totemTokens = [];
    sim.coinEntities = [];
    sim.shockwaves = [];
    sim.particles = [];
    sim.popups = [];
    sim.trail = [];

    sim.spawnCursorX = Math.max(view.vw * 0.85, 195);
    for (let i = 0; i < 4; i++) spawnTrailSector();

    // Wooden Corral Gate Breakout Intro!
    audio.play('breakout');
    sim.shakeTimer = 0.22;
    sim.shakeMag = 3.4;
    spawnPixelBurst(sim.llamaX + 34, view.groundY - 18, '#b87644', 12);
    spawnPixelBurst(sim.llamaX + 34, view.groundY - 18, '#ffe082', 8);
    addPopup(sim.llamaX + 44, view.groundY - 46, 'RIDE OUT!', '#ffe066');

    if ((profile.headstarts || 0) > 0) {
      profile.headstarts--;
      persistImmediate();
      triggerWildSprint(true, 'WILD STAMPEDE!');
    }

    runMissionStart = {};
    if (Array.isArray(profile.missions)) {
      for (const m of profile.missions) runMissionStart[m.id] = m.progress || 0;
    }

    if (ui.btnThrowIcon) {
      const wKey = icons && typeof icons.weaponIcon === 'function' ? icons.weaponIcon(mCfg.weapon) : 'spear';
      ui.btnThrowIcon.innerHTML = iconSvg(wKey, 'ic-sm');
    }
    ui.btnThrowLabel.textContent = mCfg.weaponLabel;
    if (ui.btnBoost) ui.btnBoost.classList.add('hidden');
    if (ui.hudMilestone) ui.hudMilestone.classList.add('hidden');
    if (ui.btnDuck) ui.btnDuck.classList.remove('btn-coach-pulse');
    if (ui.btnThrow) ui.btnThrow.classList.remove('btn-coach-pulse');
    lastHudMilestoneKey = '';
    lastBossIconKey = '';
    lastFeverIconKey = '';

    audio.setFeverTier(0);
    state = 'playing';
    showOnly('hud');
    ui.tapHint.classList.toggle('hidden', sim.hasJumpedOnce);
    refreshHud();
  }

  function triggerBiomePortalTransition() {
    const cur = biomes.getBiome(sim.biomeIndex);
    sim.transition.active = true;
    sim.transition.style = cur.transitionStyle || 'cloud_torii';
    sim.transition.timer = 0;
    sim.transition.duration = 2.3;
    sim.transition.swapped = false;
    sim.transition.progress01 = 0;
    sim.spawnCursorX = Math.max(sim.spawnCursorX, view.vw + 165);
  }

  function requestJump() {
    if (state !== 'playing' || !sim.alive) return;
    if (!sim.hasJumpedOnce) {
      sim.hasJumpedOnce = true;
      ui.tapHint.classList.add('hidden');
    }
    sim.duckTimer = 0;
    sim.duckHeld = false;
    sim.pendingDuckOnLand = false;
    if (ui.btnDuck) ui.btnDuck.classList.remove('held');
    sim.jumpBufferTimer = 0.13;
    tryConsumeJump();
  }

  function releaseJump() {
    if (sim.vy > 170) sim.vy *= 0.56;
  }

  function triggerFastDropOrDuck() {
    if (state !== 'playing' || !sim.alive) return;
    const mCfg = getActiveMountCfg();
    if (sim.onGround) {
      const wasDucking = sim.duckTimer > 0;
      sim.duckTimer = Math.max(sim.duckTimer, mCfg.duckDur);
      if (!wasDucking) {
        audio.play('slide');
        spawnPixelBurst(sim.llamaX + 12, view.groundY - 2, '#d8c0a0', 5);
      }
    } else {
      sim.vy = Math.min(sim.vy, -540);
      sim.pendingDuckOnLand = true;
    }
  }

  function startDuckInput(cancelRecentHop) {
    sim.duckHeld = true;
    if (ui.btnDuck) ui.btnDuck.classList.add('held');
    if (state !== 'playing' || !sim.alive) return;
    if (!profile.coachDuckDone) {
      profile.coachDuckDone = true;
      persistImmediate();
    }
    if (cancelRecentHop && !sim.onGround && sim.y < 38) {
      sim.y = 0;
      sim.vy = 0;
      sim.onGround = true;
      sim.jumpsRemaining = 2;
      sim.jumpBufferTimer = 0;
    }
    triggerFastDropOrDuck();
  }

  function endDuckInput() {
    sim.duckHeld = false;
    if (ui.btnDuck) ui.btnDuck.classList.remove('held');
  }

  function tryConsumeJump() {
    if (sim.jumpBufferTimer <= 0) return;
    if (sim.onGround || sim.coyoteTimer > 0) {
      sim.onGround = false;
      sim.coyoteTimer = 0;
      sim.jumpBufferTimer = 0;
      sim.jumpsRemaining = 1;
      sim.vy = 328;
      audio.play('flap');
      spawnPixelBurst(sim.llamaX + 16, view.groundY - sim.y - 2, biomes.getBiome(sim.biomeIndex).groundHi, 6);
    } else if (sim.jumpsRemaining > 0) {
      sim.jumpBufferTimer = 0;
      sim.jumpsRemaining = 0;
      sim.vy = 290;
      audio.play('flap');
      spawnPixelBurst(sim.llamaX + 18, view.groundY - sim.y - 4, '#ffe082', 7);
    }
  }

  function gainBoostCharge(baseGain) {
    if (sim.boostRem > 0 || sim.boostMeter >= 100) return;
    const prev = sim.boostMeter;
    const fill01 = Math.max(0, Math.min(1, prev / 100));
    // Brisk early progress (1.0x at 0%), tightening mid-bar (~0.42x at 75%),
    // and tense inch-by-inch climax in the final stretch (~0.18x at 85%..99%)!
    const curveMult = Math.max(0.18, Math.pow(1 - fill01 * 0.84, 1.85));
    const scaled = Math.max(2.2, baseGain * curveMult);
    sim.boostMeter = Math.min(100, Math.round((prev + scaled) * 10) / 10);

    if (prev < 100 && sim.boostMeter >= 100) {
      sim.boostMeter = 100;
      audio.play('fanfare');
      sim.shakeTimer = Math.max(sim.shakeTimer, 0.16);
      sim.shakeMag = Math.max(sim.shakeMag, 2.4);
      spawnPixelBurst(sim.llamaX + 24, view.groundY - sim.y - 22, '#ffe066', 12);
      addPopup(sim.llamaX + 36, view.groundY - sim.y - 46, 'STAMPEDE READY!', '#ffe066');
    } else if (prev < 85 && sim.boostMeter >= 85) {
      addPopup(sim.llamaX + 32, view.groundY - sim.y - 42, 'ALMOST FULL!', '#ffd166');
    }
  }

  function triggerWildSprint(forceFree, customText) {
    if (state !== 'playing' || !sim.alive) return;
    if (!forceFree && (sim.boostRem > 0 || sim.boostMeter < 100)) return;
    if (!forceFree) sim.boostMeter = 0;
    sim.boostRem = Math.max(sim.boostRem, forceFree ? 4.4 : 4.0);
    sim.shakeTimer = 0.22;
    sim.shakeMag = 3.0;
    audio.play('rainbow');
    audio.setTurboBgm(true);
    addPopup(sim.llamaX + 44, view.groundY - sim.y - 44, customText || 'STAMPEDE!', '#ffe066');
    if (sim.boss.active && sim.boss.phase === 'fight') damageBoss(2);
    refreshHud();
  }

  function handleHazardHit() {
    if (sim.invulnRem > 0 || sim.boostRem > 0) return false;

    // Grizzly Bear natural thick-hide shoulder charge (auto-shrugs 1 hit every 18s!)
    const mCfg = getActiveMountCfg();
    if (mCfg.armorCd > 0 && sim.bearArmorCd <= 0) {
      sim.bearArmorCd = mCfg.armorCd;
      sim.invulnRem = 1.1;
      sim.invulnBlink = true;
      sim.shakeTimer = 0.22;
      sim.shakeMag = 3.6;
      audio.play('weapon_hit');
      spawnPixelBurst(sim.llamaX + 26, view.groundY - sim.y - 16, '#b87644', 12);
      addPopup(sim.llamaX + 34, view.groundY - sim.y - 42, 'GRIZZLY HIDE!', '#ffe066');
      return false;
    }

    // Natural dirt tumble & friction skid!
    sim.alive = false;
    state = 'dying';
    audio.stopBgm();
    audio.setFeverTier(0);
    audio.play('impact');
    sim.skidSpeed = 160;
    sim.vy = 135;
    sim.onGround = false;
    sim.duckTimer = 0;
    sim.shakeTimer = 0.28;
    sim.shakeMag = 4.2;
    spawnPixelBurst(sim.llamaX + 20, view.groundY - sim.y - 14, '#c9884f', 14);
    return true;
  }

  function enterTotemDraw() {
    state = 'slot';
    slotSpinning = false;
    ui.slotTokensLeft.textContent = String(sim.runTotemTokens);
    ui.slotPrizeBanner.classList.add('hidden');
    ui.btnSlotSpin.disabled = false;
    ui.btnSlotSkip.disabled = false;
    ui.slotReels.forEach((canvasEl, i) => {
      paintTotem(canvasEl, TOTEM_KINDS[i % TOTEM_KINDS.length], false);
      if (ui.slotReelWraps[i]) ui.slotReelWraps[i].classList.remove('spinning', 'win');
    });
    showOnly('slot');
  }

  function spinTotemStones() {
    if (slotSpinning || sim.runTotemTokens <= 0) return;
    slotSpinning = true;
    sim.runTotemTokens--;
    ui.slotTokensLeft.textContent = String(sim.runTotemTokens);
    ui.btnSlotSpin.disabled = true;
    ui.btnSlotSkip.disabled = true;
    ui.slotPrizeBanner.classList.add('hidden');

    const r = Math.random();
    let prize;
    if (!sim.reviveUsed && r < 0.30) prize = { symbol: 'herb', kind: 'revive', label: 'SECOND WIND!' };
    else if (r < 0.58) prize = { symbol: 'mount', kind: 'surge', label: 'FINAL SURGE +15M!' };
    else if (r < 0.84) prize = { symbol: 'coin', kind: 'coins', label: '+3 GOLD COINS!' };
    else prize = { symbol: 'wind', kind: 'headstart', label: 'NEXT RUN STAMPEDE!' };

    ui.slotReelWraps.forEach((wrap) => {
      if (!wrap) return;
      wrap.classList.remove('win');
      wrap.classList.add('spinning');
    });

    const lockTimes = [440, 660, 880];
    const startMs = performance.now();
    const tickInterval = global.setInterval(() => {
      const elapsed = performance.now() - startMs;
      let anySpinning = false;
      for (let i = 0; i < 3; i++) {
        const wrap = ui.slotReelWraps[i];
        const canvasEl = ui.slotReels[i];
        if (elapsed < lockTimes[i]) {
          anySpinning = true;
          paintTotem(canvasEl, TOTEM_KINDS[Math.floor(Math.random() * TOTEM_KINDS.length)], false);
        } else if (wrap && wrap.classList.contains('spinning')) {
          wrap.classList.remove('spinning');
          wrap.classList.add('win');
          paintTotem(canvasEl, prize.symbol, true);
          audio.play('tap');
        }
      }
      if (anySpinning) {
        audio.play('slot_tick');
      } else {
        global.clearInterval(tickInterval);
        audio.play('slot_win');
        ui.slotPrizeBanner.textContent = prize.label;
        ui.slotPrizeBanner.classList.remove('hidden');

        global.setTimeout(() => {
          if (prize.kind === 'revive') {
            startSecondWindRevive();
          } else if (prize.kind === 'surge') {
            state = 'dying';
            showOnly('hud');
            sim.skidSpeed = 340;
            sim.vy = 240;
            sim.onGround = false;
            audio.play('rainbow');
            addPopup(sim.llamaX + 34, view.groundY - 50, 'FINAL SURGE!', '#ffe066');
          } else {
            if (prize.kind === 'coins') {
              profile.coins += 3;
              sim.coins += 3;
            } else if (prize.kind === 'headstart') {
              profile.headstarts = (profile.headstarts || 0) + 1;
            }
            persistImmediate();
            slotSpinning = false;
            if (sim.runTotemTokens > 0) {
              ui.btnSlotSpin.disabled = false;
              ui.btnSlotSkip.disabled = false;
            } else {
              presentGameOverModal();
            }
          }
        }, 600);
      }
    }, 55);
  }

  function startSecondWindRevive() {
    sim.reviveUsed = true;
    sim.alive = true;
    sim.skidSpeed = 0;
    sim.reviveAnim = { active: true, timer: 0, duration: 1.15, boomed: false, startY: sim.y };
    state = 'reviving';
    showOnly('hud');
    audio.play('second_wind');
    addPopup(sim.llamaX + 26, view.groundY - 56, 'SECOND WIND!', '#a3f7b5');
    refreshHud();
  }

  function computeNearMissCallout(finalMeters, prevBest, isNewBest) {
    // 1. Next Wild Apex Boss within 20m
    const bossGap = Math.ceil(sim.nextBossMeters - finalMeters);
    if (bossGap > 0 && bossGap <= 20) {
      const bossDef = BOSS_SCHEDULE[sim.nextBossIdx % BOSS_SCHEDULE.length];
      return `${bossGap}M FROM ${bossDef.name}`;
    }

    // 2. Personal Best within 15m
    if (!isNewBest && prevBest > 0) {
      const bestGap = prevBest - finalMeters;
      if (bestGap > 0 && bestGap <= 15) {
        return `${bestGap}M SHY OF BEST`;
      }
    }

    // 3. Almost-complete active hunt (within 25% of target)
    if (Array.isArray(profile.missions)) {
      let bestMission = null;
      let bestRem = Infinity;
      for (const m of profile.missions) {
        if (m.done || m.progress <= 0) continue;
        const rem = Math.ceil(m.target - m.progress);
        const threshold = Math.max(1, Math.ceil(m.target * 0.25));
        if (rem > 0 && rem <= threshold && rem < bestRem) {
          bestRem = rem;
          bestMission = m;
        }
      }
      if (bestMission) {
        return `${bestRem} MORE FOR ${bestMission.label}`;
      }
    }

    // 4. Affordable unlock within 4 Gold
    for (const m of MOUNTS_CATALOG) {
      if (profile.unlockedMounts[m.id]) continue;
      const bossOk = !m.reqBoss || Boolean(profile.defeatedBosses[m.reqBoss]);
      const need = m.cost - profile.coins;
      if (bossOk && need > 0 && need <= 4) {
        return `${need} GOLD FROM ${m.name}`;
      }
    }
    const packNeed = PACK_COST - profile.coins;
    if (packNeed > 0 && packNeed <= 4) {
      return `${packNeed} GOLD FROM TRAIL PACK`;
    }
    const herbNeed = HERB_COST - profile.coins;
    if (herbNeed > 0 && herbNeed <= 4) {
      return `${herbNeed} GOLD FROM REVIVE HERB`;
    }

    return '';
  }

  function presentGameOverModal() {
    state = 'gameover';
    audio.stopBgm();
    if (ui.btnDuck) ui.btnDuck.classList.remove('btn-coach-pulse');
    if (ui.btnThrow) ui.btnThrow.classList.remove('btn-coach-pulse');

    const finalMeters = Math.floor(sim.distanceMeters);
    sim.score = finalMeters;

    const prevBest = profile.telemetry.personalBest || 0;
    const isNewBest = finalMeters > prevBest;
    lastRunResult = { score: finalMeters, coins: sim.coins, duration: sim.elapsed, reviveUsed: sim.reviveUsed };
    recordRunTelemetry(lastRunResult);
    profile.coins += sim.coins;
    persistImmediate();
    platform.sendHighScore(finalMeters);

    activeReviveMode = null;
    if (!sim.reviveUsed) {
      if ((profile.reviveHearts || 0) > 0) {
        activeReviveMode = 'heart';
        ui.btnReviveLabel.textContent = `SECOND WIND (x${profile.reviveHearts})`;
      } else if (profile.coins >= HERB_COST) {
        activeReviveMode = 'coins';
        ui.btnReviveLabel.textContent = `SECOND WIND (${HERB_COST} GOLD)`;
      } else if (
        profile.telemetry.totalAttempts > 2 &&
        sim.elapsed >= MIN_RUN_SEC_FOR_REVIVE &&
        sessionAdPromptsShown < MAX_SESSION_AD_PROMPTS &&
        platform.isRewardedAvailable() &&
        !inAdCooldown()
      ) {
        activeReviveMode = 'ad';
        ui.btnReviveLabel.textContent = 'SECOND WIND (FREE)';
      }
    }

    lastPostOffer = evaluatePostRunOffer(lastRunResult, isNewBest);

    ui.goNewBest.classList.toggle('hidden', !isNewBest);
    ui.goScoreBig.textContent = `${finalMeters}m`;
    if (ui.goNearmiss) {
      const nmText = computeNearMissCallout(finalMeters, prevBest, isNewBest);
      ui.goNearmiss.textContent = nmText;
      ui.goNearmiss.classList.toggle('hidden', !nmText);
    }
    ui.goCoinsEarned.textContent = `+${sim.coins}`;
    ui.goBestVal.textContent = `${profile.telemetry.personalBest}m`;
    const progressedCount = renderMissionsInto(ui.goMissionsSummary, { progressedOnly: true });
    if (ui.goMissionsSummary) {
      ui.goMissionsSummary.classList.toggle('hidden', progressedCount === 0);
    }

    ui.btnRevive.classList.toggle('hidden', !activeReviveMode);
    ui.btnPostOffer.classList.toggle('hidden', !lastPostOffer);
    if (lastPostOffer) ui.btnPostOfferLabel.textContent = lastPostOffer.btnText;

    showOnly('gameover');
    rotateCompletedMissions();
    refreshHubMeta();
  }

  function addPopup(x, y, text, color, iconSprite) {
    sim.popups.push({ x, y, text, color, iconSprite: iconSprite || null, life: 0.88 });
  }

  function spawnPixelBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 34 + Math.random() * 92;
      sim.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 40,
        size: (i % 2 === 0) ? 2 : 3,
        color,
        life: 0.34 + Math.random() * 0.28,
      });
    }
  }

  // =========================================================================
  // MAIN SIMULATION STEP
  // =========================================================================
  function stepSimulation(dt) {
    const activeBiome = biomes.getBiome(sim.biomeIndex);
    if (sim.shakeTimer > 0) sim.shakeTimer = Math.max(0, sim.shakeTimer - dt);

    for (let i = sim.shockwaves.length - 1; i >= 0; i--) {
      const sw = sim.shockwaves[i];
      sw.life -= dt;
      const p = 1 - Math.max(0, sw.life / sw.maxLife);
      sw.r = 4 + (sw.maxR - 4) * (1 - Math.pow(1 - p, 2.2));
      if (sw.life <= 0) sim.shockwaves.splice(i, 1);
    }

    if (state === 'hub') {
      sim.scrollDist += 54 * dt;
      sim.biomeDist = (sim.biomeDist + 22 * dt) % BIOME_SPAN_PX;
      sim.runAnimTime += dt * 10.0;
      biomes.updateWeather(dt, view.vw, view.vh, view.hubGroundY, activeBiome, 0.72);
      sim.strideDustTimer -= dt;
      if (sim.strideDustTimer <= 0) {
        sim.strideDustTimer = 0.22;
        spawnPixelBurst(Math.floor(view.vw * 0.5) - 10, view.hubGroundY - 1, activeBiome.groundHi, 3);
      }
      updateParticlesAndPopups(dt);
      return;
    }

    // NATURAL GOLDEN WIND-SPIRIT SECOND-WIND REVIVE (1.15s)
    if (state === 'reviving') {
      const ra = sim.reviveAnim;
      ra.timer += dt;
      if (ra.timer < 0.42) {
        const p = ra.timer / 0.42;
        sim.y = ra.startY + (42 - ra.startY) * p;
        if (Math.random() < 0.65) {
          spawnPixelBurst(sim.llamaX + 20, view.groundY - sim.y - 16, Math.random() < 0.5 ? '#ffe066' : '#a3f7b5', 2);
        }
      } else {
        if (!ra.boomed) {
          ra.boomed = true;
          audio.play('defib_boom');
          sim.shakeTimer = 0.34;
          sim.shakeMag = 4.8;
          clearTrailWithEarthTremor(sim.llamaX + 22, view.groundY - 42, '#ffe066', '#5ac476');
          spawnPixelBurst(sim.llamaX + 22, view.groundY - 42, '#ffe066', 18);
          addPopup(sim.llamaX + 42, view.groundY - 76, 'RISE AGAIN!', '#a3f7b5');
          if (sim.boss.active && sim.boss.phase === 'fight') damageBoss(1.5);
        }
        const p2 = Math.min(1, (ra.timer - 0.42) / (ra.duration - 0.42));
        const timeScale = 0.25 + 0.75 * p2;
        sim.scrollDist += 144 * timeScale * dt;
        sim.y = Math.max(0, 42 * (1 - p2));
      }
      updateParticlesAndPopups(dt);
      if (ra.timer >= ra.duration) {
        ra.active = false;
        sim.y = 0;
        sim.vy = 0;
        sim.onGround = true;
        sim.jumpsRemaining = 2;
        sim.invulnRem = 2.6;
        sim.invulnBlink = true;
        sim.spawnCursorX = Math.max(sim.spawnCursorX, view.vw + 150);
        state = 'playing';
        audio.startBgm();
        audio.setTurboBgm(false);
        audio.setBossBgm(sim.boss.active);
        refreshHud();
      }
      return;
    }

    // NATURAL DIRT TUMBLE & FRICTION SKID
    if (state === 'dying') {
      const dx = sim.skidSpeed * dt;
      sim.scrollDist += dx;
      const gainedM = dx / PX_PER_METER;
      sim.distanceMeters += gainedM;
      advanceMission('dist', gainedM);
      sim.score = Math.floor(sim.distanceMeters);

      for (const o of sim.overhangs) o.x -= dx;
      for (const s of sim.tallSpires) s.x -= dx;
      for (const o of sim.obstacles) o.x -= dx;
      for (const c of sim.coinEntities) c.x -= dx;
      for (const p of sim.pads) p.x -= dx;

      if (!sim.onGround || sim.y > 0) {
        sim.vy -= 860 * dt;
        sim.y += sim.vy * dt;
        if (sim.y <= 0) {
          sim.y = 0;
          if (Math.abs(sim.vy) > 90) {
            sim.vy = -sim.vy * 0.36;
            audio.play('impact');
            spawnPixelBurst(sim.llamaX + 18, view.groundY - 2, activeBiome.groundHi, 8);
          } else {
            sim.vy = 0;
            sim.onGround = true;
          }
        }
      } else {
        sim.skidSpeed = Math.max(0, sim.skidSpeed - 210 * dt);
        if (sim.skidSpeed > 25 && Math.random() < 0.55) {
          spawnPixelBurst(sim.llamaX + 14, view.groundY - 2, activeBiome.groundHi, 2);
        }
      }

      updateParticlesAndPopups(dt);
      refreshHud();

      if (sim.skidSpeed <= 2 && sim.y <= 0) {
        if (sim.runTotemTokens > 0) enterTotemDraw();
        else presentGameOverModal();
      }
      return;
    }

    if (state !== 'playing' || !sim.alive) return;

    if (sim.hitstopTimer > 0) {
      sim.hitstopTimer = Math.max(0, sim.hitstopTimer - dt);
      updateParticlesAndPopups(dt * 0.4);
      return;
    }

    sim.elapsed += dt;
    if (sim.elapsed > 3.2) ui.tapHint.classList.add('hidden');

    const mCfg = getActiveMountCfg();
    const speedMult = (sim.boostRem > 0 ? 1.72 : 1.0) * mCfg.speedMult;
    const asymptoticBonus = 66 * (1 - Math.exp(-sim.elapsed / 120));
    const baseSpeed = (144 + asymptoticBonus) * (1 + Math.max(-0.12, activeDda.scalar * 0.22));
    const speed = baseSpeed * speedMult;
    const dx = speed * dt;

    sim.scrollDist += dx;
    sim.biomeDist += dx;
    const deltaMeters = dx / PX_PER_METER;
    sim.distanceMeters += deltaMeters;
    sim.score = Math.floor(sim.distanceMeters);
    advanceMission('dist', deltaMeters);

    if (sim.bestSignMeters > 0 && !sim.bestSignPassed && sim.distanceMeters >= sim.bestSignMeters) {
      sim.bestSignPassed = true;
      audio.play('fanfare');
      spawnPixelBurst(sim.llamaX + 24, view.groundY - 40, '#ffe066', 14);
      addPopup(view.vw * 0.5, view.groundY - 90, 'NEW RECORD!', '#ffe066');
    }

    // Trigger Long-Run Wild Apex Boss Hunts at 90m, 210m, 360m, 540m!
    if (!sim.boss.active && !sim.transition.active && sim.distanceMeters >= sim.nextBossMeters) {
      const def = BOSS_SCHEDULE[sim.nextBossIdx % BOSS_SCHEDULE.length];
      const scaledDef = sim.nextBossIdx < BOSS_SCHEDULE.length
        ? def
        : Object.assign({}, def, { hp: def.hp + (sim.nextBossIdx - 3) * 4 });
      startBossHunt(scaledDef);
    }

    if (!sim.boss.active && !sim.transition.active && sim.biomeDist >= BIOME_SPAN_PX) {
      triggerBiomePortalTransition();
    }
    if (sim.transition.active) {
      sim.transition.timer += dt;
      sim.transition.progress01 = Math.min(1, sim.transition.timer / sim.transition.duration);
      if (!sim.transition.swapped && sim.transition.progress01 >= 0.50) {
        sim.transition.swapped = true;
        sim.biomeIndex = (sim.biomeIndex + 1) % biomes.biomes.length;
        sim.biomeDist = 0;
        audio.play('fanfare');
      }
      if (sim.transition.progress01 >= 1) sim.transition.active = false;
    }

    biomes.updateWeather(dt, view.vw, view.vh, view.groundY, biomes.getBiome(sim.biomeIndex), speedMult);

    if (sim.boostRem > 0) {
      sim.boostRem = Math.max(0, sim.boostRem - dt);
      if (sim.boostRem <= 0) audio.setTurboBgm(false);
    }
    if (sim.invulnRem > 0) sim.invulnRem = Math.max(0, sim.invulnRem - dt);
    if (sim.throwCooldown > 0) sim.throwCooldown = Math.max(0, sim.throwCooldown - dt);
    if (sim.throwAnimTimer > 0) sim.throwAnimTimer = Math.max(0, sim.throwAnimTimer - dt);
    if (sim.bearArmorCd > 0) sim.bearArmorCd = Math.max(0, sim.bearArmorCd - dt);
    if (sim.coyoteTimer > 0) sim.coyoteTimer = Math.max(0, sim.coyoteTimer - dt);
    if (sim.landSquashTimer > 0) sim.landSquashTimer = Math.max(0, sim.landSquashTimer - dt);
    if (sim.duckHeld) {
      if (sim.onGround) {
        sim.duckTimer = Math.max(sim.duckTimer, 0.18);
      } else {
        sim.pendingDuckOnLand = true;
      }
    }
    if (sim.duckTimer > 0) {
      sim.duckTimer = Math.max(0, sim.duckTimer - dt);
      if (sim.onGround) {
        // Smart overhang ceiling protection: never stand straight up into a wooden beam overhead!
        const rPadX = 7 * activeDda.forgiveness;
        const rL = sim.llamaX + rPadX;
        const rR = sim.llamaX + 38 - rPadX;
        for (const og of sim.overhangs) {
          if (!og.smashed && rR > og.x + 2 && rL < og.x + og.w + 4) {
            sim.duckTimer = Math.max(sim.duckTimer, 0.10);
            break;
          }
        }
      }
      if (Math.random() < 0.35) spawnPixelBurst(sim.llamaX + 8, view.groundY - 2, activeBiome.groundHi, 1);
    }
    if (sim.jumpBufferTimer > 0) {
      sim.jumpBufferTimer = Math.max(0, sim.jumpBufferTimer - dt);
      tryConsumeJump();
    }

    // Grounded Animal Quadruped Physics
    if (!sim.onGround) {
      sim.vy -= 870 * dt;
      sim.y += sim.vy * dt;
      if (sim.y <= 0) {
        sim.y = 0;
        sim.vy = 0;
        sim.onGround = true;
        sim.jumpsRemaining = 2;
        sim.coyoteTimer = 0.11;
        sim.landSquashTimer = 0.10;
        spawnPixelBurst(sim.llamaX + 18, view.groundY - 2, activeBiome.groundHi, 6);
        if (sim.pendingDuckOnLand) {
          sim.pendingDuckOnLand = false;
          sim.duckTimer = mCfg.duckDur;
          audio.play('slide');
        }
        tryConsumeJump();
      }
    } else {
      sim.coyoteTimer = 0.11;
      sim.runAnimTime += dt * (sim.boostRem > 0 ? 21 : 14 * mCfg.speedMult);
      sim.strideDustTimer -= dt;
      if (sim.strideDustTimer <= 0) {
        sim.strideDustTimer = sim.boostRem > 0 ? 0.06 : 0.15;
        spawnPixelBurst(sim.llamaX + 8, view.groundY - 1, activeBiome.groundHi, 2);
      }
    }

    const maxY = view.corridorH - 36;
    if (sim.y > maxY) { sim.y = maxY; if (sim.vy > 0) sim.vy = 0; }

    const isDucking = sim.duckTimer > 0;
    const hurtH = isDucking ? 14 : 28;
    const hurtCX = sim.llamaX + 22;
    const hurtCY = sim.y + hurtH * 0.5;
    const padX = 7 * activeDda.forgiveness;
    const llamaL = sim.llamaX + padX;
    const llamaR = sim.llamaX + 38 - padX;
    const llamaB = sim.y;
    const llamaT = sim.y + hurtH;

    // -----------------------------------------------------------------------
    // 1. UPDATE THROWN RIDER WEAPONS (Spear, Hatchet, Arrow, Harpoon!)
    // -----------------------------------------------------------------------
    for (let i = sim.thrownWeapons.length - 1; i >= 0; i--) {
      const w = sim.thrownWeapons[i];
      w.x += w.vx * dt;
      w.vy -= w.grav * dt;
      w.y += w.vy * dt;
      w.rot += dt * 16;

      let consumed = false;

      // Hit Wild Boss Beast!
      if (sim.boss.active && sim.boss.phase === 'fight') {
        const b = sim.boss;
        if (w.x + 10 >= b.x && w.x <= b.x + 52 && w.y >= b.y - 4 && w.y <= b.y + 48) {
          damageBoss(w.dmg);
          consumed = true;
        }
      }

      // Hit Breakable Wooden Barricades (or Harpoon pierces solid rocks too!)
      if (!consumed) {
        for (const o of sim.obstacles) {
          if (!o.smashed && (o.breakable || w.pierce) && Math.abs(w.x - (o.x + 14)) < 18 && w.y <= o.h + 8 && w.y >= -4) {
            o.smashed = true;
            audio.play('weapon_hit');
            gainBoostCharge(13);
            spawnPixelBurst(o.x + 14, view.groundY - 12, '#c9884f', 10);
            advanceMission('smash', 1);
            addPopup(o.x + 14, view.groundY - 32, 'SHATTER!', '#ffe066');
            if (!w.pierce) { consumed = true; break; }
          }
        }
      }

      // Hit Swooping Wild Hawks!
      if (!consumed) {
        for (let hi = sim.hawks.length - 1; hi >= 0; hi--) {
          const hk = sim.hawks[hi];
          if (hk.state === 'fly' && Math.abs(w.x - (hk.x + 14)) < 20 && Math.abs(w.y - hk.y) < 16) {
            sim.hawks.splice(hi, 1);
            audio.play('weapon_hit');
            gainBoostCharge(15);
            spawnPixelBurst(hk.x + 14, view.groundY - hk.y, '#f2e4cc', 10);
            advanceMission('hawks', 1);
            addPopup(hk.x + 14, view.groundY - hk.y - 18, 'FENDED!', '#a3f7b5');
            if (!w.pierce) { consumed = true; break; }
          }
        }
      }

      if (consumed || w.x > view.vw + 40 || w.y < -12) {
        sim.thrownWeapons.splice(i, 1);
      }
    }

    // -----------------------------------------------------------------------
    // 2. ROOTED NATURAL OVERHANG ARCHES (DUCK UNDER!) & TALL SPIRES (DOUBLE-LEAP!)
    // -----------------------------------------------------------------------
    for (let i = sim.overhangs.length - 1; i >= 0; i--) {
      const g = sim.overhangs[i];
      g.x -= dx;
      if (!g.smashed) {
        const hitX = llamaR > g.x + 6 && llamaL < g.x + g.w - 6;
        const hitTop = llamaT > g.clearanceY && llamaB < g.clearanceY + 15;
        if (hitX && hitTop) {
          if (sim.boostRem > 0) {
            g.smashed = true;
            audio.play('weapon_hit');
            spawnPixelBurst(g.x + 24, view.groundY - 28, '#c9884f', 10);
            advanceMission('smash', 1);
          } else {
            if (handleHazardHit()) return;
          }
        } else if (!g.ducked && hitX && isDucking && llamaB <= 2) {
          g.ducked = true;
          sim.vaultStreak++;
          sim.feverTier = Math.min(3, sim.vaultStreak);
          gainBoostCharge(13);
          audio.setFeverTier(sim.feverTier);
          audio.play('nearmiss');
          advanceMission('duck', 1);
          addPopup(sim.llamaX + 26, view.groundY - 36, 'CLEAN DUCK!', '#a3f7b5');
        }
      }
      if (g.x + g.w < -40) sim.overhangs.splice(i, 1);
    }

    for (let i = sim.tallSpires.length - 1; i >= 0; i--) {
      const s = sim.tallSpires[i];
      s.x -= dx;
      if (!s.smashed) {
        const hitX = llamaR > s.x + 4 && llamaL < s.x + s.w - 4;
        const hitY = llamaB < s.h - 4 && llamaT > 0;
        if (hitX && hitY) {
          if (sim.boostRem > 0) {
            s.smashed = true;
            audio.play('weapon_hit');
            spawnPixelBurst(s.x + 12, view.groundY - 24, '#c9884f', 10);
          } else {
            if (handleHazardHit()) return;
          }
        }
      }
      if (s.x + s.w < -40) sim.tallSpires.splice(i, 1);
    }

    // -----------------------------------------------------------------------
    // 3. SWOOPING MOUNTAIN HAWKS (Natural Aerial Threat — Jump, Duck, or Throw!)
    // -----------------------------------------------------------------------
    sim.hawkCooldown -= dt;
    if (sim.hawkCooldown <= 0 && sim.elapsed > 5.5 && !sim.boss.active && !sim.transition.active) {
      sim.hawkCooldown = Math.max(6.0, (9.2 - Math.min(2.4, sim.elapsed * 0.015)) / Math.max(0.85, activeDda.spawnScale));
      const lane = nextSimRand() < 0.5 ? 12 : 30;
      sim.hawks.push({ state: 'warn', timer: 0.96, y: lane, x: view.vw + 18, speed: speed + 150, passed: false });
      sim.spawnCursorX = Math.max(sim.spawnCursorX, view.vw + 140);
      audio.play('hawk_cry');
    }

    for (let i = sim.hawks.length - 1; i >= 0; i--) {
      const hk = sim.hawks[i];
      if (hk.state === 'warn') {
        hk.timer -= dt;
        if (hk.timer <= 0) { hk.state = 'fly'; hk.x = view.vw + 12; }
      } else {
        hk.x -= hk.speed * dt;
        const hitX = llamaR > hk.x + 2 && llamaL < hk.x + 24;
        const hitY = llamaB < hk.y + 8 && llamaT > hk.y - 3;
        if (hitX && hitY) {
          sim.hawks.splice(i, 1);
          if (sim.boostRem > 0) {
            spawnPixelBurst(hk.x + 12, view.groundY - hk.y, '#f2e4cc', 8);
            advanceMission('hawks', 1);
          } else {
            if (handleHazardHit()) return;
          }
          continue;
        }
        if (!hk.passed && hk.x + 24 < sim.llamaX) {
          hk.passed = true;
          advanceMission('hawks', 1);
        }
        if (hk.x < -48) sim.hawks.splice(i, 1);
      }
    }

    // -----------------------------------------------------------------------
    // 4. ROLLING ROCKSLIDE BOULDERS (Natural Ground Threat — Jump Over!)
    // -----------------------------------------------------------------------
    sim.boulderCooldown -= dt;
    if (sim.boulderCooldown <= 0 && sim.elapsed > 11.0 && !sim.boss.active && !sim.transition.active) {
      sim.boulderCooldown = Math.max(9.0, 13.5 - Math.min(3.0, sim.elapsed * 0.015));
      sim.boulders.push({ state: 'warn', timer: 0.90, x: view.vw + 18, speed: speed + 95 });
      sim.spawnCursorX = Math.max(sim.spawnCursorX, view.vw + 145);
      audio.play('rock_rumble');
    }

    for (let i = sim.boulders.length - 1; i >= 0; i--) {
      const b = sim.boulders[i];
      if (b.state === 'warn') {
        b.timer -= dt;
        if (b.timer <= 0) { b.state = 'roll'; b.x = view.vw + 10; }
      } else {
        b.x -= b.speed * dt;
        if (Math.random() < 0.45) spawnPixelBurst(b.x + 12, view.groundY - 2, activeBiome.groundHi, 1);
        const hitX = llamaR > b.x + 3 && llamaL < b.x + 19;
        const hitY = llamaB < 18 && llamaT > 0;
        if (hitX && hitY) {
          sim.boulders.splice(i, 1);
          if (sim.boostRem > 0) {
            audio.play('impact');
            spawnPixelBurst(b.x + 11, view.groundY - 10, '#87746a', 10);
          } else {
            if (handleHazardHit()) return;
          }
          continue;
        }
        if (b.x < -36) sim.boulders.splice(i, 1);
      }
    }

    // -----------------------------------------------------------------------
    // 5. BOUNCY TOADSTOOLS, NATURAL GROUND OBSTACLES, TOTEMS & SCARCE GOLD
    // -----------------------------------------------------------------------
    for (let i = sim.pads.length - 1; i >= 0; i--) {
      const p = sim.pads[i];
      p.x -= dx;
      if (p.springTimer > 0) p.springTimer = Math.max(0, p.springTimer - dt);
      if (!p.used && llamaR > p.x && llamaL < p.x + 28 && llamaB <= 18 && sim.vy <= 20) {
        p.used = true;
        p.springTimer = 0.35;
        sim.onGround = false;
        sim.duckTimer = 0;
        sim.jumpsRemaining = 1;
        sim.vy = 420;
        audio.play('flap');
        spawnPixelBurst(p.x + 14, view.groundY - 14, '#ffe082', 8);
        addPopup(p.x + 14, view.groundY - 34, 'SPRING!', '#a3f7b5');
      }
      if (p.x < -40) sim.pads.splice(i, 1);
    }

    for (let i = sim.obstacles.length - 1; i >= 0; i--) {
      const o = sim.obstacles[i];
      o.x -= dx;
      if (!o.smashed) {
        const hitX = llamaR > o.x + 4 && llamaL < o.x + o.w - 4;
        const hitY = llamaB < o.h - 4 && llamaT > 0;
        if (hitX && hitY) {
          if (sim.boostRem > 0) {
            o.smashed = true;
            audio.play('weapon_hit');
            spawnPixelBurst(o.x + 14, view.groundY - 12, '#c9884f', 10);
            advanceMission('smash', 1);
          } else {
            if (handleHazardHit()) return;
          }
        }
      }
      if (o.x < -45) sim.obstacles.splice(i, 1);
    }

    for (let i = sim.totemTokens.length - 1; i >= 0; i--) {
      const st = sim.totemTokens[i];
      st.x -= dx * 0.94;
      st.phase += dt * 4.0;
      st.y = Math.max(16, Math.min(view.corridorH - 24, st.baseY + Math.sin(st.phase) * 14));
      if (!st.collected) {
        const ddx = hurtCX - (st.x + 9);
        const ddy = hurtCY - (st.y + 9);
        if (ddx * ddx + ddy * ddy <= 26 * 26) {
          st.collected = true;
          sim.runTotemTokens++;
          audio.play('slot_win');
          spawnPixelBurst(st.x + 9, view.groundY - st.y - 9, '#f5c242', 10);
          addPopup(st.x + 9, view.groundY - st.y - 24, 'TOTEM!', '#ffe066', sprites.totemTokenFrames[0]);
        }
      }
      if (st.collected || st.x < -30) sim.totemTokens.splice(i, 1);
    }

    for (let i = sim.coinEntities.length - 1; i >= 0; i--) {
      const c = sim.coinEntities[i];
      c.x -= dx;
      if (!c.collected) {
        let ddx = hurtCX - c.x;
        let ddy = hurtCY - c.y;
        let d2 = ddx * ddx + ddy * ddy;
        if (c.magnet || (sim.boostRem > 0 && d2 < 96 * 96)) {
          c.x += ddx * Math.min(1, dt * 12);
          c.y += ddy * Math.min(1, dt * 12);
          ddx = hurtCX - c.x;
          ddy = hurtCY - c.y;
          d2 = ddx * ddx + ddy * ddy;
        }
        if (d2 <= 24 * 24) {
          c.collected = true;
          sim.coins += 1;
          advanceMission('coins', 1);
          gainBoostCharge(16);
          audio.play('coin');
          spawnPixelBurst(c.x, view.groundY - c.y, '#ffe066', 5);
          addPopup(c.x, view.groundY - c.y - 16, '+1', '#ffe066', sprites.coinFrames[0]);
        }
      }
      if (c.collected || c.x < -30) sim.coinEntities.splice(i, 1);
    }

    if (sim.boss.active) {
      updateBoss(dt, llamaL, llamaR, llamaB, llamaT);
    } else {
      sim.spawnCursorX -= dx;
      while (sim.spawnCursorX < view.vw + 210) spawnTrailSector();
    }

    if (sim.boostRem > 0 || profile.equipped.Trail) {
      sim.trail.unshift({ x: sim.llamaX + 6, y: view.groundY - sim.y - 16, stampede: sim.boostRem > 0 });
      if (sim.trail.length > 20) sim.trail.pop();
    } else if (sim.trail.length > 0) {
      sim.trail.pop();
    }
    for (const tp of sim.trail) tp.x -= dx;

    updateParticlesAndPopups(dt);
    refreshHud();
  }

  function updateParticlesAndPopups(dt) {
    for (let i = sim.particles.length - 1; i >= 0; i--) {
      const p = sim.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 170 * dt;
      p.life -= dt;
      if (p.life <= 0) sim.particles.splice(i, 1);
    }
    for (let i = sim.popups.length - 1; i >= 0; i--) {
      const pop = sim.popups[i];
      pop.y -= 32 * dt;
      pop.life -= dt;
      if (pop.life <= 0) sim.popups.splice(i, 1);
    }
  }

  // =========================================================================
  // 270P NATURAL PIXEL-ART RENDERING
  // =========================================================================
  function fillPixelDisc(g, cx, cy, r) {
    const r2 = r * r;
    for (let dy = -r; dy <= r; dy++) {
      const dx = Math.floor(Math.sqrt(Math.max(0, r2 - dy * dy)));
      g.fillRect(Math.round(cx - dx), Math.round(cy + dy), dx * 2 + 1, 1);
    }
  }

  function drawPixelRing(g, cx, cy, r, color, thick) {
    g.fillStyle = color;
    const steps = Math.max(24, Math.min(96, Math.round(r * 1.4)));
    const s = thick || 2;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), s, s);
    }
  }

  function drawUpChevron(g, cx, cy, color) {
    g.fillStyle = '#170f1c';
    g.fillRect(cx - 4, cy + 1, 9, 3);
    g.fillRect(cx - 2, cy - 1, 5, 3);
    g.fillStyle = color;
    g.fillRect(cx - 3, cy + 2, 2, 1);
    g.fillRect(cx + 2, cy + 2, 2, 1);
    g.fillRect(cx - 2, cy + 1, 5, 1);
    g.fillRect(cx - 1, cy, 3, 1);
  }

  function render(nowMs) {
    syncViewportMetrics();
    pCtx.imageSmoothingEnabled = false;

    const biome = biomes.getBiome(sim.biomeIndex);
    const biomeProg01 = Math.min(0.999, sim.biomeDist / BIOME_SPAN_PX);
    const nowSec = nowMs * 0.001;
    const renderGroundY = state === 'hub' ? view.hubGroundY : view.groundY;

    pCtx.save();
    if (sim.shakeTimer > 0) {
      pCtx.translate(
        Math.round((Math.random() * 2 - 1) * sim.shakeMag),
        Math.round((Math.random() * 2 - 1) * sim.shakeMag),
      );
    }

    // 1. 100% Natural Multi-Biome Background & Ground
    biomes.drawBackground(pCtx, view.vw, view.vh, renderGroundY, sim.scrollDist, sim.biomeIndex, biomeProg01, nowSec);
    biomes.drawGround(pCtx, view.vw, view.vh, renderGroundY, sim.scrollDist, biome);

    // 2. Wooden Trail Signpost for Personal Best!
    if (state !== 'hub' && sim.bestSignMeters > 0) {
      const signScreenX = Math.round(sim.llamaX + (sim.bestSignMeters - sim.distanceMeters) * PX_PER_METER);
      if (signScreenX > -24 && signScreenX < view.vw + 24) {
        pCtx.fillStyle = '#170f1c';
        pCtx.fillRect(signScreenX - 2, renderGroundY - 36, 4, 36);
        pCtx.fillStyle = '#8c5328';
        pCtx.fillRect(signScreenX - 1, renderGroundY - 35, 2, 35);
        pCtx.fillStyle = '#170f1c';
        pCtx.fillRect(signScreenX - 14, renderGroundY - 44, 28, 12);
        pCtx.fillStyle = '#c9884f';
        pCtx.fillRect(signScreenX - 13, renderGroundY - 43, 26, 10);
      }
    }

    // 3. Bouncy Forest Toadstools
    const chevBob = Math.round(Math.sin(nowSec * 8) * 2.5);
    for (const p of sim.pads) {
      const px0 = Math.round(p.x);
      const spr = p.springTimer > 0 ? sprites.mushroomSprung : sprites.mushroomIdle;
      const py0 = renderGroundY - spr.height + 2;
      pCtx.drawImage(spr, px0, py0);
      if (!p.used) drawUpChevron(pCtx, px0 + 14, py0 - 6 + chevBob, '#ffe066');
    }

    // 4. Rooted Natural Overhang Arches & Tall Spires
    for (const g of sim.overhangs) {
      if (g.smashed) continue;
      const spr = sprites.overhangs[g.biomeId] || sprites.overhangs.andean;
      pCtx.drawImage(spr, Math.round(g.x), renderGroundY - spr.height + 2);
    }

    for (const s of sim.tallSpires) {
      if (s.smashed) continue;
      const spr = sprites.tallSpires[s.biomeId] || sprites.tallSpires.andean;
      pCtx.drawImage(spr, Math.round(s.x), renderGroundY - spr.height + 2);
    }

    // 5. Natural Ground Obstacles (Boulders, Cactus, Breakable Timber Barricades)
    for (const o of sim.obstacles) {
      if (o.smashed) continue;
      const set = sprites.obstacles[o.biomeId] || sprites.obstacles.andean;
      const spr = set[o.variant % set.length];
      pCtx.drawImage(spr, Math.round(o.x), renderGroundY - spr.height + 2);
    }

    // 6. Swooping Wild Mountain Hawks & Rolling Rockslide Boulders (4-frame smooth animation!)
    const hawkFrame = Math.floor(nowSec * 12) % sprites.hawkFrames.length;
    for (const hk of sim.hawks) {
      const hy = Math.round(renderGroundY - hk.y);
      if (hk.state === 'warn') {
        if (Math.floor(nowSec * 12) % 2 === 0) {
          pCtx.drawImage(sprites.featherWarn, view.vw - 22, hy - 9);
        }
      } else {
        pCtx.drawImage(sprites.hawkFrames[hawkFrame], Math.round(hk.x), hy - 9);
      }
    }

    const bldFrame = Math.floor(nowSec * 14) % sprites.boulderFrames.length;
    for (const b of sim.boulders) {
      if (b.state === 'warn') {
        if (Math.floor(nowSec * 14) % 2 === 0) {
          pCtx.drawImage(sprites.featherWarn, view.vw - 22, renderGroundY - 22);
        }
      } else {
        pCtx.drawImage(sprites.boulderFrames[bldFrame], Math.round(b.x), renderGroundY - 22);
      }
    }

    // 7. Wild Apex Beast Boss (4-frame lifelike cycle!) & Hurled Rocks
    if (sim.boss.active) {
      const b = sim.boss;
      const bFrames = sprites.bosses[b.id] || sprites.bosses.andean;
      const bSpr = bFrames[Math.floor(nowSec * 9) % bFrames.length];
      const bx = Math.round(b.x);
      const by = Math.round(renderGroundY - b.y - bSpr.height + 2);

      if (b.phase === 'fight' && b.telegraphTimer > 0) {
        const ly = Math.round(renderGroundY - b.nextLane);
        pCtx.fillStyle = 'rgba(255, 196, 80, 0.35)';
        fillPixelDisc(pCtx, bx + 4, ly, 10 + Math.round(Math.sin(nowSec * 20) * 3));
      }
      if (b.flashTimer > 0 && Math.floor(nowSec * 26) % 2 === 0) {
        pCtx.fillStyle = 'rgba(255, 250, 220, 0.60)';
        fillPixelDisc(pCtx, bx + 30, by + 26, 26);
      }
      pCtx.drawImage(bSpr, bx, by);
    }

    for (const bp of sim.bossProjectiles) {
      pCtx.drawImage(sprites.bossRock, Math.round(bp.x - 8), Math.round(renderGroundY - bp.y - 7));
    }

    // 8. Totem Charms & Scarce Glinting Gold Pieces
    const tokFrame = Math.floor(nowSec * 5) % sprites.totemTokenFrames.length;
    for (const st of sim.totemTokens) {
      if (st.collected) continue;
      pCtx.fillStyle = 'rgba(245, 194, 66, 0.25)';
      fillPixelDisc(pCtx, st.x + 9, renderGroundY - st.y - 9, 11);
      pCtx.drawImage(sprites.totemTokenFrames[tokFrame], Math.round(st.x), Math.round(renderGroundY - st.y - 18));
    }

    const coinFrame = sprites.coinFrames[Math.floor(nowSec * 9) % sprites.coinFrames.length];
    for (const c of sim.coinEntities) {
      if (c.collected) continue;
      const bob = Math.round(Math.sin(nowSec * 6 + c.x * 0.08) * 2.0);
      const cx = Math.round(c.x - 7);
      const cy = Math.round(renderGroundY - c.y - 14 + bob);
      pCtx.fillStyle = 'rgba(255, 224, 102, 0.24)';
      fillPixelDisc(pCtx, cx + 7, cy + 7, 9);
      pCtx.drawImage(coinFrame, cx, cy);
    }

    // 9. Thrown Rider Weapons in Flight (Spear, Spinning Hatchet, Bamboo Arrow, Flint Harpoon!)
    for (const w of sim.thrownWeapons) {
      const frames = sprites.weapons[w.kind] || sprites.weapons.spear;
      const spr = frames.length > 1 ? frames[Math.floor(w.rot) % frames.length] : frames[0];
      pCtx.drawImage(spr, Math.round(w.x - spr.width * 0.5), Math.round(renderGroundY - w.y - spr.height * 0.5));
    }

    // 10. Natural Wind / Dust Trail during Stampede
    if (sim.trail.length > 1) {
      for (let i = 0; i < sim.trail.length - 1; i++) {
        const pt = sim.trail[i];
        pCtx.fillStyle = pt.stampede ? 'rgba(255, 212, 110, 0.55)' : 'rgba(232, 210, 178, 0.35)';
        pCtx.fillRect(Math.round(pt.x), Math.round(pt.y), 4, 3);
      }
    }

    // 11. Golden Wind-Spirit Second-Wind Sunbeam (Natural Revive Spectacle!)
    if (state === 'reviving' && sim.reviveAnim.active && sim.reviveAnim.timer < 0.45) {
      const lx = Math.round(sim.llamaX + 24);
      const ly = Math.round(renderGroundY - sim.y - 18);
      pCtx.fillStyle = 'rgba(255, 224, 120, 0.20)';
      pCtx.fillRect(lx - 14, 0, 28, renderGroundY);
      pCtx.fillStyle = 'rgba(255, 245, 195, 0.32)';
      pCtx.fillRect(lx - 6, 0, 12, ly);
      drawPixelRing(pCtx, lx, ly, 24, '#ffe066', 2);
    }

    // 12. Active Animal Mount + Seated Folkloric Human Rider (56x48 grounded at y=45!)
    const mBank = sprites.mounts[profile.selectedMount] || sprites.mounts.llama;
    const drawX = state === 'hub' ? Math.round(view.vw * 0.5 - 28) : Math.round(sim.llamaX - 4);
    const squashOffset = sim.landSquashTimer > 0 ? 2 : 0;
    const drawY = Math.round(renderGroundY - sim.y - 45 + squashOffset);

    const shadowW = Math.max(12, Math.round(34 - sim.y * 0.14));
    pCtx.fillStyle = 'rgba(23, 15, 20, 0.45)';
    pCtx.fillRect(drawX + Math.floor((54 - shadowW) / 2), renderGroundY - 1, shadowW, 3);

    const dimBlink = state === 'playing' && sim.invulnRem > 0 && sim.invulnBlink && sim.boostRem <= 0 && (Math.floor(nowSec * 14) % 2 === 0);
    {
      let spr;
      if (state === 'dying') {
        spr = mBank.down;
      } else if (state === 'playing' && sim.duckTimer > 0) {
        // Active 4-frame low crouch-gallop instead of static frozen slide!
        spr = mBank.duckRun[Math.floor(sim.runAnimTime * 1.15) % mBank.duckRun.length];
      } else if (state === 'playing' && sim.throwAnimTimer > 0) {
        // Instant follow-through release pose (no duplicate held weapon while projectile flies!)
        spr = mBank.throwRelease;
      } else if (!sim.onGround) {
        // 3-stage realistic aerial arc (Takeoff -> Apex -> Fall)
        if (sim.vy > 80) spr = mBank.takeoff;
        else if (sim.vy > -85) spr = mBank.apex;
        else spr = mBank.fall;
      } else {
        // 8-frame biomechanical 4-beat quadruped rotary gallop!
        spr = mBank.run[Math.floor(sim.runAnimTime) % mBank.run.length];
      }

      if (sim.boostRem > 0 || profile.equipped.Aura) {
        pCtx.fillStyle = 'rgba(255, 212, 110, 0.24)';
        fillPixelDisc(pCtx, drawX + 26, drawY + 26, 24);
      }
      if (dimBlink) pCtx.globalAlpha = 0.55;
      pCtx.drawImage(spr, drawX, drawY);
      if (dimBlink) pCtx.globalAlpha = 1.0;

      if (state === 'playing' && sim.invulnRem > 0.7 && sim.invulnBlink) {
        drawPixelRing(pCtx, drawX + 27, drawY + 25, 24, '#a3f7b5', 2);
      }
    }

    // 13. Expanding Natural Dust/Earth Shockwave Rings, Particles & Weather
    for (const sw of sim.shockwaves) {
      drawPixelRing(pCtx, sw.x, sw.y, sw.r, sw.color, 3);
    }
    for (const p of sim.particles) {
      pCtx.fillStyle = p.color;
      pCtx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    biomes.drawWeather(pCtx, biome);
    biomes.drawTransitionForeground(pCtx, view.vw, view.vh, renderGroundY, sim.transition, nowSec);
    pCtx.restore();

    // Upscale cleanly to screen canvas
    displayCtx.imageSmoothingEnabled = false;
    displayCtx.clearRect(0, 0, canvas.width, canvas.height);
    displayCtx.drawImage(pixelBuf, 0, 0, view.vw, view.vh, 0, 0, canvas.width, canvas.height);

    // Crisp Hi-DPI Popups & Best Sign Label (Lilita One Arcade Display Font!)
    const sx = canvas.width / view.vw;
    const sy = canvas.height / view.vh;
    displayCtx.save();
    displayCtx.textAlign = 'center';
    displayCtx.lineJoin = 'round';

    if (state !== 'hub' && sim.bestSignMeters > 0) {
      const signScreenX = sim.llamaX + (sim.bestSignMeters - sim.distanceMeters) * PX_PER_METER;
      if (signScreenX > -24 && signScreenX < view.vw + 24) {
        displayCtx.font = `400 ${Math.max(15, Math.round(sy * 9.2))}px "Lilita One", Impact, sans-serif`;
        displayCtx.strokeStyle = '#120a08';
        displayCtx.lineWidth = 4;
        displayCtx.strokeText(`BEST ${sim.bestSignMeters}m`, signScreenX * sx, (renderGroundY - 46) * sy);
        displayCtx.fillStyle = '#ffe04d';
        displayCtx.fillText(`BEST ${sim.bestSignMeters}m`, signScreenX * sx, (renderGroundY - 46) * sy);
      }
    }

    for (const pop of sim.popups) {
      displayCtx.globalAlpha = Math.max(0, Math.min(1, pop.life * 1.4));
      const fontPx = Math.max(21, Math.round(sy * 13.5));
      displayCtx.font = `400 ${fontPx}px "Lilita One", Impact, sans-serif`;
      displayCtx.strokeStyle = '#120a08';
      displayCtx.lineWidth = 5;
      const cx = pop.x * sx;
      const cy = pop.y * sy;
      if (pop.iconSprite) {
        const iconSize = Math.round(fontPx * 0.92);
        const gap = Math.round(fontPx * 0.22);
        const textW = displayCtx.measureText(pop.text).width;
        const totalW = iconSize + gap + textW;
        const leftX = Math.round(cx - totalW * 0.5);
        displayCtx.imageSmoothingEnabled = false;
        displayCtx.drawImage(pop.iconSprite, leftX, Math.round(cy - iconSize * 0.82), iconSize, iconSize);
        const textX = leftX + iconSize + gap + textW * 0.5;
        displayCtx.strokeText(pop.text, textX, cy);
        displayCtx.fillStyle = pop.color;
        displayCtx.fillText(pop.text, textX, cy);
      } else {
        displayCtx.strokeText(pop.text, cx, cy);
        displayCtx.fillStyle = pop.color;
        displayCtx.fillText(pop.text, cx, cy);
      }
    }
    displayCtx.restore();
  }

  // =========================================================================
  // STORE, STABLES & WARDROBE MODALS (Delegated to window.HappyLlamaUI)
  // =========================================================================
  function showSocialToast(msg) {
    if (!ui.socialToast) return;
    ui.socialToast.textContent = msg;
    ui.socialToast.classList.remove('hidden');
    if (socialToastTimer) global.clearTimeout(socialToastTimer);
    socialToastTimer = global.setTimeout(() => {
      ui.socialToast.classList.add('hidden');
    }, 2200);
  }

  function showOnly(mode) {
    ui.hub.classList.toggle('hidden', mode !== 'hub');
    ui.hud.classList.toggle('hidden', mode !== 'hud');
    ui.slot.classList.toggle('hidden', mode !== 'slot');
    ui.gameover.classList.toggle('hidden', mode !== 'gameover');
    ui.pause.classList.toggle('hidden', mode !== 'pause');
    if (mode !== 'store' && ui.store) ui.store.classList.add('hidden');
    if (mode !== 'wardrobe') ui.wardrobe.classList.add('hidden');
    if (mode !== 'stables') ui.stables.classList.add('hidden');
    if (mode === 'hub' && (profile.telemetry.totalAttempts || 0) >= 1) {
      platform.showBanner?.();
    } else if (mode === 'hud' || mode === 'hub') {
      platform.hideBanner?.();
    }
  }

  function refreshStoreModal() {
    if (!modalsUi || !modalsUi.refreshStoreModal) return;
    modalsUi.refreshStoreModal({
      profile,
      packCost: PACK_COST,
      herbCost: HERB_COST,
      canOfferDailyPull,
    });
  }

  function openStoreModal() {
    audio.play('tap');
    if (ui.wardrobe) ui.wardrobe.classList.add('hidden');
    if (ui.stables) ui.stables.classList.add('hidden');
    if (ui.oddsDrawer) ui.oddsDrawer.classList.add('hidden');
    if (ui.storeOddsDrawer) ui.storeOddsDrawer.classList.add('hidden');
    refreshStoreModal();
    if (ui.store) ui.store.classList.remove('hidden');
  }

  function rebuildStablesModal() {
    if (!modalsUi || !modalsUi.rebuildStablesModal) return;
    modalsUi.rebuildStablesModal({
      profile,
      sprites,
      mountsCatalog: MOUNTS_CATALOG,
      onSelectMount: (mountId) => {
        audio.play('tap');
        profile.selectedMount = mountId;
        persistImmediate();
        rebuildStablesModal();
        refreshHubMeta();
      },
      onUnlockMount: (m) => {
        if (profile.coins < m.cost) return;
        profile.coins -= m.cost;
        profile.unlockedMounts[m.id] = true;
        profile.selectedMount = m.id;
        audio.play('fanfare');
        persistImmediate();
        rebuildStablesModal();
        refreshStoreModal();
        refreshHubMeta();
      },
    });
  }

  function refreshHubMeta() {
    const isFirstRun = (profile.telemetry.totalAttempts || 0) === 0;
    const b = biomes.getBiome(sim.biomeIndex);
    const shortWorld = { andean: 'ANDES', sakura: 'VALLEY', tundra: 'TUNDRA', canyon: 'CANYON' }[b.id] || 'TRAIL';

    ui.hub.classList.toggle('hub-stage-first', isFirstRun);
    if (ui.hubFirstSubtitle) ui.hubFirstSubtitle.classList.toggle('hidden', !isFirstRun);

    ui.hubWorldBadge.textContent = shortWorld;
    ui.hubCoins.textContent = String(profile.coins);
    ui.hubBest.textContent = `${profile.telemetry.personalBest}m`;
    ui.hubHearts.textContent = String(profile.reviveHearts || 0);
    ui.hubHeartPlus.classList.toggle('hidden', profile.coins < HERB_COST);
    ui.hubRank.textContent = String(profile.rank || 1);

    if (ui.hubRankStars) {
      ui.hubRankStars.innerHTML = icons && typeof icons.starsHtml === 'function'
        ? icons.starsHtml(profile.stars || 0, 3, 'ic-xs')
        : '';
    }

    if (ui.hubStreakText) {
      ui.hubStreakText.textContent = `DAY ${Math.max(1, profile.dailyStreak || 1)}`;
    }

    const todayUtc = getTodayUtcDay();
    const prevBountyDay = Math.max(
      typeof profile.lastDailyBountyDayUtc === 'number' ? profile.lastDailyBountyDayUtc : -1,
      typeof profile.lastRewardDay === 'number' ? profile.lastRewardDay : -1,
    );
    if (ui.hubDailyBounty) {
      ui.hubDailyBounty.classList.toggle('hidden', isFirstRun || prevBountyDay === todayUtc);
    }

    if (ui.hubMissionsCard) {
      ui.hubMissionsCard.classList.toggle('expanded', hubMissionsExpanded);
    }
    if (ui.btnMissionsToggle) {
      ui.btnMissionsToggle.setAttribute('aria-expanded', hubMissionsExpanded ? 'true' : 'false');
      ui.btnMissionsToggle.textContent = hubMissionsExpanded ? 'LESS' : 'ALL 3';
    }

    renderMissionsInto(ui.hubMissionsList, { spotlightOnly: true });

    ui.wardrobeCount.textContent = String(Object.keys(profile.owned).length);
    if (ui.pityInline) ui.pityInline.textContent = `${profile.epicPity}/10 · ${profile.legendaryPity}/35`;

    const stampProg = profile.stampProgress || 0;
    if (ui.hubStampDots) {
      ui.hubStampDots.classList.toggle('hidden', isFirstRun || stampProg <= 0);
      const dots = ui.hubStampDots.querySelectorAll('.dot');
      dots.forEach((d, idx) => d.classList.toggle('filled', idx < stampProg));
    }

    ui.badgeStables.classList.toggle('hidden', isFirstRun || !hasAnyMountReadyToUnlock());
    if (ui.badgeStore) {
      ui.badgeStore.classList.toggle('hidden', isFirstRun || profile.coins < PACK_COST);
    }
    refreshStoreModal();
  }

  function refreshHud() {
    const mult = sim.feverTier === 0 ? 1 : (1 << sim.feverTier);
    ui.hudScore.textContent = `${Math.floor(sim.distanceMeters)}m`;
    ui.hudCoins.textContent = String(sim.coins);

    if (ui.bossHud) {
      ui.bossHud.classList.toggle('hidden', !sim.boss.active);
      if (sim.boss.active) {
        const bKey = icons && typeof icons.bossIcon === 'function' ? icons.bossIcon(sim.boss.id) : 'fang';
        if (ui.bossIcon && lastBossIconKey !== bKey) {
          ui.bossIcon.innerHTML = iconSvg(bKey, 'ic-sm');
          lastBossIconKey = bKey;
        }
        ui.bossName.textContent = sim.boss.name;
        ui.bossHpFill.style.width = `${Math.max(0, Math.round((sim.boss.hp / Math.max(1, sim.boss.maxHp)) * 100))}%`;
      }
    }

    const showFever = mult > 1 || sim.boostRem > 0;
    ui.hudFever.classList.toggle('hidden', !showFever);
    if (showFever) {
      const fKey = sim.boostRem > 0 ? 'stampede' : 'fire';
      if (ui.hudFeverIcon && lastFeverIconKey !== fKey) {
        ui.hudFeverIcon.innerHTML = iconSvg(fKey, 'ic-xs');
        lastFeverIconKey = fKey;
      }
      if (ui.hudFeverText) {
        ui.hudFeverText.textContent = sim.boostRem > 0 ? 'STAMPEDE' : `x${mult}`;
      }
    }

    // Live Proximity Radar (#hud-milestone)
    if (ui.hudMilestone) {
      const canShowRadar = state === 'playing' && sim.alive && !sim.boss.active && sim.boostRem <= 0 && sim.feverTier <= 1;
      let radarIconKey = '';
      let radarText = '';
      let radarUrgent = false;

      if (canShowRadar) {
        const toBoss = Math.ceil(sim.nextBossMeters - sim.distanceMeters);
        const bossValid = toBoss >= 1 && toBoss <= 22;
        const toBest = (sim.bestSignMeters > 0 && !sim.bestSignPassed)
          ? Math.ceil(sim.bestSignMeters - sim.distanceMeters)
          : Infinity;
        const bestValid = toBest >= 1 && toBest <= 12;

        if (bossValid && (!bestValid || toBoss <= toBest)) {
          const nextBossDef = BOSS_SCHEDULE[sim.nextBossIdx % BOSS_SCHEDULE.length];
          radarIconKey = icons && typeof icons.bossIcon === 'function' ? icons.bossIcon(nextBossDef.id) : 'fang';
          radarText = `${nextBossDef.name} IN ${toBoss}M`;
          radarUrgent = toBoss <= 10;
        } else if (bestValid) {
          radarIconKey = 'trophy';
          radarText = `${toBest}M TO NEW RECORD`;
          radarUrgent = toBest <= 6;
        }
      }

      ui.hudMilestone.classList.toggle('hidden', !radarText);
      if (radarText) {
        if (ui.hudMilestoneIcon && lastHudMilestoneKey !== radarIconKey) {
          ui.hudMilestoneIcon.innerHTML = iconSvg(radarIconKey, 'ic-xs');
          lastHudMilestoneKey = radarIconKey;
        }
        if (ui.hudMilestoneText) ui.hudMilestoneText.textContent = radarText;
        ui.hudMilestone.classList.toggle('urgent', radarUrgent);
      }
    }

    ui.hudTokensPill.classList.toggle('hidden', sim.runTotemTokens <= 0);
    ui.hudTokens.textContent = String(sim.runTotemTokens);

    const boostDisplayPct = sim.boostRem > 0
      ? Math.max(0, Math.min(100, (sim.boostRem / 4.0) * 100))
      : Math.max(0, Math.min(100, sim.boostMeter));
    ui.hudBoostFill.style.width = `${boostDisplayPct.toFixed(1)}%`;
    const boostTrack = ui.hudBoostFill.parentElement;
    if (boostTrack) {
      boostTrack.classList.toggle('near-full', sim.boostRem <= 0 && sim.boostMeter >= 78 && sim.boostMeter < 100);
      boostTrack.classList.toggle('full', sim.boostRem > 0 || sim.boostMeter >= 100);
    }

    const boostVisible = sim.boostMeter >= 100 || sim.boostRem > 0;
    ui.btnBoost.classList.toggle('hidden', !boostVisible);
    ui.btnBoost.disabled = sim.boostMeter < 100 || sim.boostRem > 0;

    const mCfg = getActiveMountCfg();
    const cdFrac = mCfg.cd > 0 ? Math.max(0, Math.min(1, sim.throwCooldown / mCfg.cd)) : 0;
    ui.throwCdFill.style.width = `${Math.round(cdFrac * 100)}%`;

    // Contextual Early-Run Button Coach Pulse
    let duckCoach = false;
    let throwCoach = false;
    if (state === 'playing' && sim.alive) {
      const coachEligible = (profile.telemetry.totalAttempts || 0) <= 3;
      if ((coachEligible || !profile.coachDuckDone) && sim.duckTimer <= 0) {
        for (const og of sim.overhangs) {
          if (og.smashed || og.ducked) continue;
          const distAhead = og.x - sim.llamaX;
          if (distAhead >= 12 && distAhead <= 120) {
            duckCoach = true;
            break;
          }
        }
        if (!duckCoach) {
          for (const hk of sim.hawks) {
            if (hk.state !== 'fly' || hk.y < 24) continue;
            const distAhead = hk.x - sim.llamaX;
            if (distAhead >= 12 && distAhead <= 145) {
              duckCoach = true;
              break;
            }
          }
        }
        if (!duckCoach) {
          for (const bp of sim.bossProjectiles) {
            if (bp.y < 24) continue;
            const distAhead = bp.x - sim.llamaX;
            if (distAhead >= 12 && distAhead <= 145) {
              duckCoach = true;
              break;
            }
          }
        }
      }

      if ((coachEligible || !profile.coachThrowDone) && sim.throwCooldown <= 0) {
        if (sim.boss.active && sim.boss.phase === 'fight') {
          throwCoach = true;
        }
        if (!throwCoach) {
          for (const o of sim.obstacles) {
            if (o.smashed || !o.breakable) continue;
            const distAhead = o.x - sim.llamaX;
            if (distAhead >= 20 && distAhead <= 185) {
              throwCoach = true;
              break;
            }
          }
        }
        if (!throwCoach) {
          for (const hk of sim.hawks) {
            if (hk.state !== 'fly') continue;
            const distAhead = hk.x - sim.llamaX;
            if (distAhead >= 18 && distAhead <= 200) {
              throwCoach = true;
              break;
            }
          }
        }
      }
    }
    if (ui.btnDuck) ui.btnDuck.classList.toggle('btn-coach-pulse', duckCoach);
    if (ui.btnThrow) ui.btnThrow.classList.toggle('btn-coach-pulse', throwCoach);
  }

  function drawItemToPreviewCanvas(targetCanvas, item) {
    const g = targetCanvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
    const spr = sprites.getCosmeticSprite(item);
    if (!spr) return;
    const scale = Math.max(2, Math.floor(Math.min(targetCanvas.width / spr.width, targetCanvas.height / spr.height) * 0.78));
    const dw = spr.width * scale;
    const dh = spr.height * scale;
    g.drawImage(spr, Math.floor((targetCanvas.width - dw) / 2), Math.floor((targetCanvas.height - dh) / 2), dw, dh);
  }

  function showGachaReveal(pull) {
    lastRevealedPull = pull;
    const rarityColors = { Common: '#7d5944', Rare: '#3b7da8', Epic: '#c96b20', Legendary: '#b88212' };
    ui.gachaRarity.textContent = (pull.rarity === 'Legendary' ? 'MYTHIC' : pull.rarity.toUpperCase());
    ui.gachaRarity.style.background = rarityColors[pull.rarity] || '#8c5328';
    ui.gachaTitle.textContent = pull.item.name.toUpperCase();
    if (ui.gachaSlotTag) ui.gachaSlotTag.textContent = `${pull.item.slot.toUpperCase()} GEAR`;
    const starsMarkup = icons && typeof icons.starsHtml === 'function'
      ? icons.starsHtml(pull.newLevel, 3, 'ic-md')
      : `${pull.newLevel}/3`;
    const overflowMarkup = pull.overflowCoins
      ? `<span class="gacha-overflow">+${pull.overflowCoins}${iconSvg('coin', 'ic-sm')}</span>`
      : '';
    ui.gachaStars.innerHTML = starsMarkup + overflowMarkup;
    drawItemToPreviewCanvas(ui.gachaPreviewCanvas, pull.item);
    ui.gacha.classList.remove('hidden');
    refreshHubMeta();
  }

  function rebuildWardrobe() {
    if (!modalsUi || !modalsUi.rebuildWardrobeModal) return;
    modalsUi.rebuildWardrobeModal({
      profile,
      sprites,
      cosmetics: COSMETICS,
      packCost: PACK_COST,
      drawItemPreview: drawItemToPreviewCanvas,
      onSelectSlot: (slot) => {
        audio.play('tap');
        activeWardrobeSlot = slot;
        rebuildWardrobe();
      },
      onToggleEquip: (item, isEq) => {
        audio.play('tap');
        profile.equipped[item.slot] = isEq ? '' : item.id;
        persistImmediate();
        rebuildWardrobe();
      },
      onOpenStore: openStoreModal,
    }, activeWardrobeSlot);
  }

  function returnToCleanHub() {
    state = 'hub';
    audio.stopBgm();
    sim.alive = false;
    sim.y = 0;
    sim.vy = 0;
    sim.onGround = true;
    sim.duckTimer = 0;
    sim.transition.active = false;
    sim.boss.active = false;
    sim.thrownWeapons = [];
    sim.bossProjectiles = [];
    sim.overhangs = [];
    sim.tallSpires = [];
    sim.obstacles = [];
    sim.pads = [];
    sim.hawks = [];
    sim.boulders = [];
    sim.totemTokens = [];
    sim.coinEntities = [];
    sim.shockwaves = [];
    sim.trail = [];
    sim.particles = [];
    sim.popups = [];
    endDuckInput();
    showOnly('hub');
    refreshHubMeta();
  }

  ui.hubHeartsPill.addEventListener('click', openStoreModal);

  if (ui.btnStore) {
    ui.btnStore.addEventListener('click', openStoreModal);
  }
  if (ui.btnStoreClose) {
    ui.btnStoreClose.addEventListener('click', () => {
      audio.play('tap');
      if (ui.store) ui.store.classList.add('hidden');
      if (ui.storeOddsDrawer) ui.storeOddsDrawer.classList.add('hidden');
    });
  }
  if (ui.btnStoreOdds) {
    ui.btnStoreOdds.addEventListener('click', () => {
      audio.play('tap');
      if (ui.storeOddsDrawer) ui.storeOddsDrawer.classList.toggle('hidden');
    });
  }
  if (ui.btnBuyHerb) {
    ui.btnBuyHerb.addEventListener('click', () => {
      if (profile.coins < HERB_COST) return;
      profile.coins -= HERB_COST;
      profile.reviveHearts = (profile.reviveHearts || 0) + 1;
      audio.play('slot_win');
      persistImmediate();
      refreshHubMeta();
    });
  }

  if (ui.btnMissionsToggle) {
    ui.btnMissionsToggle.addEventListener('click', () => {
      audio.play('tap');
      hubMissionsExpanded = !hubMissionsExpanded;
      refreshHubMeta();
    });
  }

  if (ui.btnInvite) {
    ui.btnInvite.addEventListener('click', async () => {
      audio.play('tap');
      const res = await platform.inviteFriend({ score: profile.telemetry.personalBest || 0, canvas });
      if (res && res.ok && res.method === 'clipboard') {
        showSocialToast('INVITE LINK COPIED!');
      } else if (res && res.ok && (res.method === 'fb_invite' || res.method === 'fb_context' || res.method === 'fb_share')) {
        showSocialToast('INVITE SENT!');
      }
    });
  }

  if (ui.btnShareRun) {
    ui.btnShareRun.addEventListener('click', async () => {
      audio.play('tap');
      const score = (lastRunResult && lastRunResult.score) || profile.telemetry.personalBest || 0;
      const res = await platform.shareProgress({ score, canvas });
      if (res && res.ok && res.method === 'clipboard') {
        showSocialToast('CHALLENGE LINK COPIED!');
      } else if (res && res.ok && res.method === 'fb_share') {
        showSocialToast('CHALLENGE SHARED!');
      }
    });
  }

  ui.btnBiome.addEventListener('click', () => {
    audio.play('tap');
    sim.biomeIndex = (sim.biomeIndex + 1) % biomes.biomes.length;
    profile.preferredBiome = sim.biomeIndex;
    sim.biomeDist = 0;
    persistImmediate();
    refreshHubMeta();
  });

  ui.btnPlay.addEventListener('click', startNewRun);
  ui.btnRestart.addEventListener('click', startNewRun);

  ui.btnDuck.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    try { ui.btnDuck.setPointerCapture(e.pointerId); } catch {}
    startDuckInput(false);
  });
  ui.btnDuck.addEventListener('pointerup', (e) => { e.stopPropagation(); endDuckInput(); });
  ui.btnDuck.addEventListener('pointercancel', (e) => { e.stopPropagation(); endDuckInput(); });
  ui.btnDuck.addEventListener('lostpointercapture', () => { endDuckInput(); });
  ui.btnDuck.addEventListener('click', (e) => { e.stopPropagation(); });

  ui.btnThrow.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    throwRiderWeapon();
  });
  ui.btnBoost.addEventListener('click', (e) => { e.stopPropagation(); triggerWildSprint(false); });

  ui.btnStables.addEventListener('click', () => {
    audio.play('tap');
    rebuildStablesModal();
    ui.stables.classList.remove('hidden');
  });
  ui.btnStablesClose.addEventListener('click', () => {
    audio.play('tap');
    ui.stables.classList.add('hidden');
  });

  ui.btnSlotSpin.addEventListener('click', spinTotemStones);
  ui.btnSlotSkip.addEventListener('click', () => {
    if (!slotSpinning) presentGameOverModal();
  });

  ui.btnPause.addEventListener('click', (e) => {
    e.stopPropagation();
    if (state === 'playing') { state = 'paused'; endDuckInput(); audio.stopBgm(); ui.pause.classList.remove('hidden'); }
  });
  ui.btnResume.addEventListener('click', () => {
    if (state === 'paused') { state = 'playing'; audio.startBgm(); audio.setTurboBgm(sim.boostRem > 0); audio.setBossBgm(sim.boss.active); ui.pause.classList.add('hidden'); }
  });
  ui.btnQuitHub.addEventListener('click', returnToCleanHub);
  ui.btnGoHub.addEventListener('click', returnToCleanHub);

  ui.btnWardrobe.addEventListener('click', () => {
    audio.play('tap');
    rebuildWardrobe();
    ui.wardrobe.classList.remove('hidden');
  });
  ui.btnWardrobeClose.addEventListener('click', () => {
    audio.play('tap');
    ui.wardrobe.classList.add('hidden');
    ui.oddsDrawer.classList.add('hidden');
  });
  ui.btnOddsInfo.addEventListener('click', () => {
    audio.play('tap');
    ui.oddsDrawer.classList.toggle('hidden');
  });
  ui.btnGachaEquip.addEventListener('click', () => {
    if (lastRevealedPull) {
      audio.play('tap');
      profile.equipped[lastRevealedPull.item.slot] = lastRevealedPull.item.id;
      persistImmediate();
    }
    ui.gacha.classList.add('hidden');
  });
  ui.btnGachaClose.addEventListener('click', () => {
    audio.play('tap');
    ui.gacha.classList.add('hidden');
  });

  ui.btnPack.addEventListener('click', () => {
    if (profile.coins < PACK_COST) return;
    profile.coins -= PACK_COST;
    const pull = executeGachaRoll(1, 'Common');
    audio.play(pull.rarity === 'Epic' || pull.rarity === 'Legendary' ? 'gacha_epic' : 'gacha_common');
    showGachaReveal(pull);
  });

  ui.btnDaily.addEventListener('click', async () => {
    if (!canOfferDailyPull()) return;
    const ok = await platform.showRewarded('DailyFreePull');
    if (!ok) return;
    recordAdWatched('DailyFreePull');
    const pull = executeGachaRoll(2, 'Common');
    audio.play(pull.rarity === 'Epic' || pull.rarity === 'Legendary' ? 'gacha_epic' : 'gacha_common');
    showGachaReveal(pull);
  });

  ui.btnRevive.addEventListener('click', async () => {
    if (!activeReviveMode) return;
    if (activeReviveMode === 'heart' && (profile.reviveHearts || 0) > 0) {
      profile.reviveHearts--;
      persistImmediate();
      startSecondWindRevive();
    } else if (activeReviveMode === 'coins' && profile.coins >= HERB_COST) {
      profile.coins -= HERB_COST;
      persistImmediate();
      startSecondWindRevive();
    } else if (activeReviveMode === 'ad') {
      const ok = await platform.showRewarded('ClutchRevive');
      if (!ok) return;
      recordAdWatched('ClutchRevive');
      startSecondWindRevive();
    }
  });

  ui.btnPostOffer.addEventListener('click', async () => {
    if (!lastPostOffer || !lastRunResult) return;
    const ok = await platform.showRewarded(lastPostOffer.placement);
    if (!ok) return;
    recordAdWatched(lastPostOffer.placement);
    if (lastPostOffer.placement === 'DoubleRunCoins') {
      profile.coins += lastRunResult.coins;
      persistImmediate();
      audio.play('fanfare');
    }
    if (profile.stampProgress >= 3) {
      profile.stampProgress = 0;
      const bonusPull = executeGachaRoll(3, 'Epic');
      audio.play('gacha_epic');
      showGachaReveal(bonusPull);
    }
    ui.btnPostOffer.classList.add('hidden');
    refreshHubMeta();
  });

  function updateMuteIcon() {
    ui.icSoundOn.classList.toggle('hidden', audio.muted);
    ui.icSoundOff.classList.toggle('hidden', !audio.muted);
  }

  ui.btnMute.addEventListener('click', () => {
    audio.setMuted(!audio.muted);
    updateMuteIcon();
  });

  let activePointerId = null;
  let pointerStartY = 0;
  let pointerDownMs = 0;
  let pointerSwipedDown = false;

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button === 2) { throwRiderWeapon(); return; }
    activePointerId = e.pointerId;
    pointerStartY = e.clientY;
    pointerDownMs = performance.now();
    pointerSwipedDown = false;
    requestJump();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (activePointerId !== e.pointerId || state !== 'playing') return;
    if (!pointerSwipedDown && (e.clientY - pointerStartY) > 14) {
      pointerSwipedDown = true;
      startDuckInput((performance.now() - pointerDownMs) < 230);
    }
  });
  function handleCanvasPointerEnd(e) {
    if (activePointerId !== e.pointerId) return;
    activePointerId = null;
    if (pointerSwipedDown) {
      pointerSwipedDown = false;
      endDuckInput();
    } else {
      releaseJump();
    }
  }
  canvas.addEventListener('pointerup', handleCanvasPointerEnd);
  canvas.addEventListener('pointercancel', handleCanvasPointerEnd);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  function isJumpKey(e) {
    return e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'KeyZ' || e.key === 'z' || e.key === 'Z';
  }
  function isDuckKey(e) {
    return e.code === 'ArrowDown' || e.code === 'KeyS' || e.key === 's' || e.key === 'S' || e.code === 'ControlLeft' || e.code === 'ControlRight';
  }
  function isWeaponKey(e) {
    return e.code === 'KeyD' || e.key === 'd' || e.key === 'D' || e.code === 'KeyF' || e.code === 'KeyX' || e.code === 'Enter';
  }

  global.addEventListener('keydown', (e) => {
    if (isDuckKey(e)) {
      if (state === 'playing') {
        e.preventDefault();
        if (!e.repeat) startDuckInput(false);
        else sim.duckHeld = true;
      }
      return;
    }
    if (e.repeat) return;
    if (isJumpKey(e)) {
      if (state === 'playing') { e.preventDefault(); requestJump(); }
    } else if (isWeaponKey(e)) {
      if (state === 'playing') { e.preventDefault(); throwRiderWeapon(); }
    } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyE') {
      if (state === 'playing') triggerWildSprint(false);
    } else if (e.code === 'Escape') {
      if (state === 'playing') { state = 'paused'; endDuckInput(); audio.stopBgm(); ui.pause.classList.remove('hidden'); }
      else if (state === 'paused') { state = 'playing'; audio.startBgm(); audio.setTurboBgm(sim.boostRem > 0); audio.setBossBgm(sim.boss.active); ui.pause.classList.add('hidden'); }
    }
  });
  global.addEventListener('keyup', (e) => {
    if (isJumpKey(e)) releaseJump();
    else if (isDuckKey(e)) endDuckInput();
  });
  global.addEventListener('blur', endDuckInput);

  let lastFrameMs = performance.now();
  function loop(nowMs) {
    const dt = Math.min(0.05, Math.max(0, (nowMs - lastFrameMs) / 1000));
    lastFrameMs = nowMs;
    if (!platform.isPaused && state !== 'paused') {
      stepSimulation(dt);
    }
    render(nowMs);
    global.requestAnimationFrame(loop);
  }

  async function boot() {
    syncViewportMetrics();
    render(performance.now());
    await platform.init();
    platform.signalFirstFrameReady();

    platform.onPauseChange((paused) => {
      if (paused && state === 'playing') {
        state = 'paused';
        endDuckInput();
        audio.stopBgm();
        ui.pause.classList.remove('hidden');
      }
      audio.setMuted(paused || !platform.audioEnabled);
      updateMuteIcon();
    });
    platform.onAudioChange((on) => {
      audio.setMuted(!on);
      updateMuteIcon();
    });

    const { cloudStr, localStr } = await platform.loadCloudData();
    const pick = [cloudStr, localStr]
      .map((s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } })
      .filter(Boolean)
      .sort((a, b) => (b.rollIndex || 0) - (a.rollIndex || 0))[0];

    // Enforce clean migration to schemaVersion 4 (low scarce numbers!) so old 250+ coin saves reset cleanly!
    if (pick && pick.schemaVersion === 4) {
      const fresh = createFreshProfile();
      profile = Object.assign(fresh, pick);
      profile.telemetry = Object.assign(fresh.telemetry, pick.telemetry || {});
      profile.equipped = Object.assign(fresh.equipped, pick.equipped || {});
      profile.unlockedMounts = Object.assign({ llama: true }, pick.unlockedMounts || {});
      profile.defeatedBosses = pick.defeatedBosses || {};
      profile.owned = pick.owned || {};
      if (!Array.isArray(pick.missions) || pick.missions.length !== 3) {
        profile.missions = generateInitialMissions(profile.rank);
      } else {
        for (const m of profile.missions) {
          m.icon = icons && typeof icons.missionIcon === 'function' ? icons.missionIcon(m.type) : 'star';
        }
      }
      sim.biomeIndex = profile.preferredBiome || 0;
    } else {
      profile = createFreshProfile();
      persistImmediate();
    }

    syncDailyCampfireStreak();
    if (modalsUi && modalsUi.paintStoreArt) modalsUi.paintStoreArt();
    showOnly('hub');
    refreshHubMeta();
    updateMuteIcon();
    render(performance.now());
    await platform.signalGameReady();
    if (state === 'hub' && (profile.telemetry.totalAttempts || 0) >= 1) platform.showBanner?.();
    global.requestAnimationFrame(loop);
  }

  boot();
})(window);
