/**
 * Biomechanical Natural Mount Sprite Engine for Happy Llama (`window.HappyLlamaMountSprites`).
 * Renders 4 realistic wilderness quadruped mounts ('llama', 'horse', 'wolf', 'bear') on 56x48 canvases
 * with hooves/paws planted at y = 45, 3-segment anatomical limbs, 8-frame rotary gallop,
 * 4-frame low crouched gallop, jump phases (takeoff/apex/fall), and tumbled down pose.
 *
 * Depends on `window.HappyLlamaCanvas` from `sprites-shared.js`.
 */
(function (global) {
  'use strict';

  const W = 56;
  const H = 48;
  const GROUND_Y = 45;
  const OUTLINE = '#181014';

  function getCanvasApi() {
    const api = global.HappyLlamaCanvas;
    if (!api) {
      throw new Error('HappyLlamaCanvas must be loaded before sprites-mounts.js');
    }
    return api;
  }

  // =========================================================================
  // BIOMECHANICAL 2-BONE IK + 3RD SEGMENT (PASTERN/HOOF/PAW) LIMB SOLVER
  // =========================================================================
  /**
   * Solves an anatomical 2-segment upper/lower limb joint `(rx, ry) -> (mx, my) -> (ax, ay)`.
   * `bendDir`: +1 bends joint forward/right (foreleg carpus/knee `>`),
   *            -1 bends joint backward/left (hindleg hock `<`).
   */
  function solveLimbJoint(rx, ry, ax, ay, L1, L2, bendDir, maxMidY) {
    const dx = ax - rx;
    const dy = ay - ry;
    const rawDist = Math.hypot(dx, dy);
    const minDist = Math.abs(L1 - L2) + 0.6;
    const maxDist = L1 + L2 - 0.15;
    const d = Math.max(minDist, Math.min(maxDist, rawDist || 0.01));

    const ux = dx / (rawDist || 1);
    const uy = dy / (rawDist || 1);
    const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));

    // Perpendicular vector pointing right/forward when limb extends downward (dy > 0)
    const perpX = uy;
    const perpY = -ux;

    let mx = rx + a * ux + bendDir * h * perpX;
    let my = ry + a * uy + bendDir * h * perpY;

    if (typeof maxMidY === 'number' && my > maxMidY) {
      my = maxMidY;
    }
    return { x: mx, y: my };
  }

  /**
   * Draws a 3-segment tapered quadruped limb:
   *   1. Upper segment (shoulder/hip -> knee/hock)
   *   2. Lower segment (knee/hock -> fetlock/ankle)
   *   3. Pastern + species-authentic hoof or paw
   */
  function drawQuadrupedLeg(g, api, opts) {
    const {
      rx, ry, fx, fy,
      pDx, pDy,
      L1, L2,
      bendDir,
      r0, r1, r2,
      isNear,
      pal,
      species,
      maxMidY,
    } = opts;

    const footX = Math.max(2, Math.min(W - 3, fx));
    const footY = Math.max(28, Math.min(GROUND_Y, fy));
    const ax = footX + pDx;
    const ay = Math.min(footY - 1.2, footY + pDy);

    const mid = solveLimbJoint(rx, ry, ax, ay, L1, L2, bendDir, maxMidY || 43.2);

    const mainCol = isNear ? pal.c1 : pal.c3;
    const hiCol = isNear ? pal.c0 : pal.c2;
    const shCol = isNear ? pal.c2 : pal.c3;
    const hoofCol = isNear ? pal.hoof : pal.hoofDark;

    // 1. Upper segment (hip/shoulder -> hock/knee)
    if (isNear) {
      // Back-edge muscular depth
      api.drawLimb(g, rx - 0.5, ry + 0.3, mid.x - 0.4, mid.y + 0.2, r0, r1, shCol);
      // Main muscle volume
      api.drawLimb(g, rx, ry, mid.x, mid.y, r0 * 0.95, r1 * 0.95, mainCol);
      // Sunlit front-edge ridge
      api.drawLimb(g, rx + 0.5, ry - 0.2, mid.x + 0.35, mid.y - 0.1, r0 * 0.52, r1 * 0.45, hiCol);
    } else {
      api.drawLimb(g, rx, ry, mid.x, mid.y, r0 * 0.92, r1 * 0.92, mainCol);
    }

    // 2. Lower segment (hock/knee -> fetlock/ankle)
    if (isNear) {
      api.drawLimb(g, mid.x - 0.3, mid.y, ax - 0.25, ay, r1 * 0.92, r2, shCol);
      api.drawLimb(g, mid.x + 0.15, mid.y, ax + 0.1, ay, r1 * 0.78, r2 * 0.85, mainCol);
      if (species !== 'bear') {
        api.drawLimb(g, mid.x + 0.4, mid.y, ax + 0.3, ay, r1 * 0.38, r2 * 0.42, hiCol);
      }
    } else {
      api.drawLimb(g, mid.x, mid.y, ax, ay, r1 * 0.86, r2 * 0.88, mainCol);
    }

    // 3. Pastern + species-authentic hoof / paw
    const pasternCol = (species === 'horse' && isNear && opts.whiteSock) ? pal.blaze : mainCol;
    api.drawLimb(g, ax, ay, footX, footY - 1, r2 * 0.85, Math.max(0.65, r2 * 0.72), pasternCol);

    const ix = Math.round(footX);
    const iy = Math.round(footY);

    if (species === 'llama') {
      // Neat cloven camelid hoof
      api.px(g, ix - 1, iy - 1, 2, 2, hoofCol);
      if (isNear) {
        api.px(g, ix, iy - 1, 1, 1, pal.hoofHi);
      }
    } else if (species === 'horse') {
      // Solid sculpted equine hoof (slight forward toe)
      api.px(g, ix - 1, iy - 1, 3, 2, hoofCol);
      api.px(g, ix, iy - 2, 1, 1, hoofCol);
      if (isNear) {
        api.px(g, ix + 1, iy - 1, 1, 1, pal.hoofHi);
      }
    } else if (species === 'wolf') {
      // Agile lupine paw pad extending forward
      api.px(g, ix - 1, iy - 1, 3, 2, hoofCol);
      api.px(g, ix + 1, iy, 1, 1, hoofCol);
      if (isNear) {
        api.px(g, ix + 1, iy - 1, 1, 1, pal.c0);
      }
    } else {
      // Massive heavy grizzly bear paw with pale claws!
      api.px(g, ix - 2, iy - 2, 4, 3, hoofCol);
      api.px(g, ix - 2, iy - 1, 5, 2, hoofCol);
      if (isNear) {
        api.px(g, ix + 2, iy - 1, 1, 1, pal.claws);
        api.px(g, ix + 2, iy, 1, 1, pal.claws);
      } else {
        api.px(g, ix + 2, iy, 1, 1, pal.c2);
      }
    }
  }

  // =========================================================================
  // TRUE 8-FRAME ROTARY GALLOP + 4-FRAME CROUCH GALLOP + JUMP/DOWN KEYFRAMES
  // =========================================================================
  // Leg targets are offsets (dx from hipX for hind, dx from shX for fore) and absolute fy (ground = 45).
  const RUN_POSES = [
    // Frame 0: Fore-strike cushion (FF planted at 45, NF reaching forward, hinds trailing)
    {
      bobY: 0.5, pitch: 0.8, stretchX: 0.6, archY: 0, headNodY: 1.0, earBounce: 0.2, tailPhase: 0.4,
      saddleDx: 0,
      ff: { dx: 3.0, fy: 45, pDx: -1.0, pDy: -2.0 },
      nf: { dx: 8.2, fy: 42.5, pDx: -1.5, pDy: -1.6 },
      fh: { dx: -4.8, fy: 42.2, pDx: 1.4, pDy: -1.6 },
      nh: { dx: -8.0, fy: 40.5, pDx: 1.6, pDy: -1.5 },
    },
    // Frame 1: Lead fore-support (NF plants solidly at 45, FF lifts & folds back, hinds swing forward)
    {
      bobY: 1.0, pitch: 0.4, stretchX: 0.0, archY: 0, headNodY: 1.5, earBounce: 0.8, tailPhase: 0.0,
      saddleDx: 1,
      nf: { dx: 0.8, fy: 45, pDx: -0.8, pDy: -2.0 },
      ff: { dx: -4.0, fy: 41.2, pDx: 1.6, pDy: -1.5 },
      nh: { dx: -1.0, fy: 42.0, pDx: -0.8, pDy: -1.8 },
      fh: { dx: 3.2, fy: 41.5, pDx: -1.2, pDy: -1.6 },
    },
    // Frame 2: Fore-push & gathering (NF pushes off back at 45, hinds drive far forward under belly)
    {
      bobY: 0.0, pitch: -0.6, stretchX: -0.8, archY: -0.5, headNodY: 0.0, earBounce: 0.0, tailPhase: -0.5,
      saddleDx: 1,
      nf: { dx: -5.8, fy: 45, pDx: 1.5, pDy: -1.8 },
      ff: { dx: -2.5, fy: 38.5, pDx: 1.8, pDy: -1.2 },
      fh: { dx: 8.2, fy: 41.8, pDx: -1.4, pDy: -1.6 },
      nh: { dx: 5.4, fy: 42.2, pDx: -1.2, pDy: -1.8 },
    },
    // Frame 3: GATHERED SUSPENSION (airborne! Spine arched high, legs tucked tightly under belly)
    {
      bobY: -1.8, pitch: -0.8, stretchX: -1.6, archY: -1.0, headNodY: -1.0, earBounce: -0.6, tailPhase: -0.9,
      saddleDx: 0,
      nf: { dx: -6.2, fy: 39.2, pDx: 1.8, pDy: -1.2 },
      ff: { dx: 1.5, fy: 38.5, pDx: 1.4, pDy: -1.4 },
      fh: { dx: 4.8, fy: 43.0, pDx: -1.0, pDy: -2.0 },
      nh: { dx: 8.2, fy: 40.5, pDx: -1.4, pDy: -1.6 },
    },
    // Frame 4: Hind-strike (FH plants firmly at 45, chest lifts proud, forelegs start unfurling forward)
    {
      bobY: -0.8, pitch: -1.2, stretchX: -0.3, archY: -0.4, headNodY: -1.0, earBounce: -0.5, tailPhase: -0.2,
      saddleDx: -1,
      fh: { dx: 1.4, fy: 45, pDx: -0.8, pDy: -2.0 },
      nh: { dx: 4.2, fy: 43.0, pDx: -1.0, pDy: -2.0 },
      ff: { dx: 7.2, fy: 39.2, pDx: -1.2, pDy: -1.5 },
      nf: { dx: 3.4, fy: 39.8, pDx: 0.8, pDy: -1.5 },
    },
    // Frame 5: Hind-drive propulsion (NH plants & drives at 45, powerful forward thrust!)
    {
      bobY: 0.0, pitch: -0.8, stretchX: 1.0, archY: 0.2, headNodY: -0.4, earBounce: 0.4, tailPhase: 0.5,
      saddleDx: -1,
      nh: { dx: -2.2, fy: 45, pDx: 0.6, pDy: -2.0 },
      fh: { dx: -6.2, fy: 43.2, pDx: 1.4, pDy: -1.6 },
      nf: { dx: 9.8, fy: 39.6, pDx: -1.5, pDy: -1.5 },
      ff: { dx: 6.8, fy: 41.6, pDx: -1.4, pDy: -1.6 },
    },
    // Frame 6: EXTENDED AIRBORNE SUSPENSION (full-stretch flying gallop!)
    {
      bobY: -1.2, pitch: 0.0, stretchX: 2.0, archY: 0.4, headNodY: 0.2, earBounce: 1.2, tailPhase: 1.0,
      saddleDx: 0,
      nf: { dx: 11.2, fy: 40.4, pDx: -1.6, pDy: -1.4 },
      ff: { dx: 8.4, fy: 42.4, pDx: -1.5, pDy: -1.5 },
      nh: { dx: -9.2, fy: 41.0, pDx: 1.6, pDy: -1.4 },
      fh: { dx: -6.8, fy: 42.2, pDx: 1.5, pDy: -1.5 },
    },
    // Frame 7: Pre-strike reach (FF reaching down to catch ground, transitioning smoothly to Frame 0)
    {
      bobY: 0.0, pitch: 0.4, stretchX: 1.2, archY: 0.2, headNodY: 0.6, earBounce: 0.6, tailPhase: 0.7,
      saddleDx: 0,
      ff: { dx: 5.8, fy: 44.4, pDx: -1.2, pDy: -1.8 },
      nf: { dx: 9.5, fy: 41.8, pDx: -1.5, pDy: -1.5 },
      nh: { dx: -8.6, fy: 41.0, pDx: 1.5, pDy: -1.5 },
      fh: { dx: -4.2, fy: 42.5, pDx: 1.0, pDy: -1.6 },
    },
  ];

  // Active 4-frame LOW crouched gallop (chest/neck/head stay <= 21px above ground y=45, i.e. y >= 24!)
  const DUCK_POSES = [
    // Duck 0: Extended low lunge (fore reaching forward, hind pushing back)
    {
      bobY: 6.5, pitch: 0.6, stretchX: 2.0, archY: 0.3, headNodY: 0.2, earBounce: 2.5, tailPhase: 0.8,
      saddleDx: 1, isDuck: true, tilt: 1,
      nf: { dx: 9.2, fy: 44.0, pDx: -1.5, pDy: -1.3 },
      ff: { dx: 4.5, fy: 45, pDx: -1.0, pDy: -1.5 },
      nh: { dx: -8.2, fy: 44.2, pDx: 1.5, pDy: -1.3 },
      fh: { dx: -4.5, fy: 45, pDx: 1.2, pDy: -1.5 },
    },
    // Duck 1: Fore-pull & hind coil (NF planted pulling, hinds swinging forward)
    {
      bobY: 7.2, pitch: 0.8, stretchX: 0.6, archY: 0.2, headNodY: 0.8, earBounce: 2.8, tailPhase: 0.2,
      saddleDx: 1, isDuck: true, tilt: 1,
      nf: { dx: 1.5, fy: 45, pDx: -0.8, pDy: -1.5 },
      ff: { dx: -3.8, fy: 43.4, pDx: 1.4, pDy: -1.2 },
      nh: { dx: -0.8, fy: 43.8, pDx: -0.8, pDy: -1.4 },
      fh: { dx: 3.4, fy: 43.5, pDx: -1.2, pDy: -1.3 },
    },
    // Duck 2: Gathered crouch drive (all limbs coiled tightly underneath, arched low back)
    {
      bobY: 5.8, pitch: 0.0, stretchX: -0.8, archY: -0.6, headNodY: -0.2, earBounce: 2.2, tailPhase: -0.5,
      saddleDx: 0, isDuck: true, tilt: 1,
      nf: { dx: -4.6, fy: 43.6, pDx: 1.6, pDy: -1.2 },
      ff: { dx: 2.2, fy: 42.8, pDx: 1.0, pDy: -1.2 },
      fh: { dx: 4.5, fy: 45, pDx: -1.0, pDy: -1.5 },
      nh: { dx: 6.4, fy: 43.4, pDx: -1.2, pDy: -1.4 },
    },
    // Duck 3: Hind thrust burst (NH driving hard at 45, forelegs shooting forward)
    {
      bobY: 6.4, pitch: 0.3, stretchX: 1.2, archY: 0.0, headNodY: 0.0, earBounce: 2.6, tailPhase: 0.4,
      saddleDx: 0, isDuck: true, tilt: 1,
      nh: { dx: -2.4, fy: 45, pDx: 0.8, pDy: -1.5 },
      fh: { dx: -6.5, fy: 44.0, pDx: 1.4, pDy: -1.3 },
      nf: { dx: 7.4, fy: 43.2, pDx: -1.4, pDy: -1.3 },
      ff: { dx: 5.0, fy: 44.4, pDx: -1.2, pDy: -1.4 },
    },
  ];

  // Jump takeoff: hind legs pushing off ground at y=45, forelegs tucked tightly under chest, proud neck
  const TAKEOFF_POSE = {
    bobY: -1.2, pitch: -4.2, stretchX: 0.4, archY: -0.5, headNodY: -1.8, earBounce: -0.8, tailPhase: -1.2,
    saddleDx: -1, tilt: -1,
    nh: { dx: -3.2, fy: 45, pDx: 0.8, pDy: -2.0 },
    fh: { dx: -6.0, fy: 45, pDx: 1.2, pDy: -2.0 },
    nf: { dx: -0.8, fy: 35.5, pDx: 2.0, pDy: -1.0 },
    ff: { dx: 2.8, fy: 34.8, pDx: 1.8, pDy: -1.2 },
  };

  // Jump apex: dramatic horizontal airborne suspension glide
  const APEX_POSE = {
    bobY: -2.6, pitch: -0.4, stretchX: 2.2, archY: 0.2, headNodY: -0.4, earBounce: 0.8, tailPhase: 1.2,
    saddleDx: 0, tilt: 0,
    nf: { dx: 9.8, fy: 37.5, pDx: -1.2, pDy: -1.4 },
    ff: { dx: 6.4, fy: 38.6, pDx: -1.0, pDy: -1.4 },
    nh: { dx: -9.5, fy: 39.2, pDx: 1.6, pDy: -1.3 },
    fh: { dx: -6.8, fy: 40.4, pDx: 1.5, pDy: -1.4 },
  };

  // Jump fall: forelegs reaching down to catch ground, hind legs trailing high, ears swept up!
  const FALL_POSE = {
    bobY: 0.4, pitch: 3.8, stretchX: 0.8, archY: 0.3, headNodY: 1.2, earBounce: -1.6, tailPhase: 2.0,
    saddleDx: 1, tilt: 1,
    nf: { dx: 6.5, fy: 44.5, pDx: -1.2, pDy: -1.8 },
    ff: { dx: 3.6, fy: 45, pDx: -1.0, pDy: -2.0 },
    nh: { dx: -8.0, fy: 36.2, pDx: 1.6, pDy: -1.2 },
    fh: { dx: -5.4, fy: 37.6, pDx: 1.5, pDy: -1.3 },
  };

  // Down / knocked out: natural tumbled/resting on belly at y=45
  const DOWN_POSE = {
    bobY: 9.2, pitch: 0.6, stretchX: 0.4, archY: 0.2, headNodY: 4.0, earBounce: 3.2, tailPhase: -1.6,
    saddleDx: 0, isDown: true, tilt: 1,
    nf: { dx: 7.4, fy: 45, pDx: -1.4, pDy: -1.0 },
    ff: { dx: 4.2, fy: 45, pDx: -1.0, pDy: -1.0 },
    nh: { dx: -5.6, fy: 45, pDx: 1.2, pDy: -1.0 },
    fh: { dx: -2.4, fy: 45, pDx: 1.0, pDy: -1.0 },
  };

  // =========================================================================
  // SPECIES CONFIGURATIONS & 4-TONE PALETTES
  // =========================================================================
  const SPECIES_CONFIG = {
    llama: {
      baseHipX: 16.0,
      baseShX: 31.0,
      baseTorsoY: 30.8,
      saddleOffsetX: 0.0,
      saddleTopOffset: -5.0,
      hipAttachDy: 0.5,
      shAttachDy: 0.5,
      L1: 7.3,
      L2: 7.2,
      foreRadii: [2.1, 1.15, 0.85],
      hindRadii: [2.6, 1.25, 0.85],
      pal: {
        c0: '#fffdf6',
        c1: '#f0e0c4',
        c2: '#cbb08d',
        c3: '#96795a',
        muzzle: '#cca380',
        muzzleShade: '#8f6a4d',
        lip: '#3d2820',
        innerEar: '#e8a8a0',
        hoof: '#362721',
        hoofDark: '#231814',
        hoofHi: '#59443a',
        eye: '#1a1216',
        eyeHi: '#ffffff',
      },
    },
    horse: {
      baseHipX: 15.2,
      baseShX: 32.0,
      baseTorsoY: 30.9,
      saddleOffsetX: 0.0,
      saddleTopOffset: -5.1,
      hipAttachDy: 0.4,
      shAttachDy: 0.5,
      L1: 7.3,
      L2: 7.1,
      foreRadii: [2.5, 1.35, 0.92],
      hindRadii: [3.1, 1.45, 0.92],
      pal: {
        c0: '#d48344',
        c1: '#a35524',
        c2: '#6e3414',
        c3: '#47200c',
        hair: '#241512',
        hairHi: '#3d2520',
        blaze: '#f5ede0',
        muzzle: '#4f3124',
        hoof: '#241a18',
        hoofDark: '#17100f',
        hoofHi: '#4a3834',
        eye: '#181014',
        eyeHi: '#ffffff',
      },
    },
    wolf: {
      baseHipX: 15.5,
      baseShX: 32.2,
      baseTorsoY: 31.4,
      saddleOffsetX: -0.5,
      saddleTopOffset: -5.0,
      hipAttachDy: 0.5,
      shAttachDy: 0.6,
      L1: 6.9,
      L2: 6.7,
      foreRadii: [2.15, 1.2, 0.9],
      hindRadii: [2.75, 1.3, 0.9],
      pal: {
        c0: '#e6edf2',
        c1: '#9baab8',
        c2: '#62717e',
        c3: '#3c4650',
        nose: '#1e2229',
        hoof: '#323a42',
        hoofDark: '#21272d',
        eye: '#f5b82e',
        eyeHi: '#fff6cc',
        brow: '#282f36',
      },
    },
    bear: {
      baseHipX: 15.0,
      baseShX: 31.6,
      baseTorsoY: 31.6,
      saddleOffsetX: -0.5,
      saddleTopOffset: -6.2,
      hipAttachDy: 0.8,
      shAttachDy: 0.8,
      L1: 6.7,
      L2: 6.3,
      foreRadii: [3.2, 2.2, 1.7],
      hindRadii: [3.6, 2.3, 1.8],
      pal: {
        c0: '#8f5f3d',
        c1: '#663e24',
        c2: '#422615',
        c3: '#29160b',
        muzzle: '#b88862',
        muzzleShade: '#966946',
        nose: '#261812',
        claws: '#c9bfa8',
        hoof: '#29160b',
        hoofDark: '#1b0e07',
        eye: '#181014',
        eyeHi: '#f0e4d0',
      },
    },
  };

  // =========================================================================
  // 1. LLAMA — HIGHLAND LLAMA (HERO STAR!)
  // =========================================================================
  function drawLlamaTail(g, api, hipX, hipY, pose, pal) {
    const bounce = pose.isDown ? 2.5 : (pose.tailPhase * 1.4);
    const tx = hipX - 5.2;
    const ty = hipY - 2.2 + (pose.isDuck ? 0.8 : 0);
    if (pose.isDown) {
      api.fillEllipse(g, tx - 1.2, ty + 2.4, 2.5, 1.8, pal.c2);
      api.fillEllipse(g, tx - 1.0, ty + 1.8, 2.0, 1.4, pal.c1);
      return;
    }
    const tipX = tx - 3.2;
    const tipY = Math.max(pose.isDuck ? 26.5 : 18, ty - 3.2 - bounce);
    api.drawLimb(g, tx + 0.5, ty + 0.6, tipX, tipY + 0.6, 1.7, 1.5, pal.c2);
    api.drawLimb(g, tx, ty, tipX, tipY, 1.6, 1.35, pal.c1);
    api.fillEllipse(g, tipX + 0.4, tipY - 0.3, 1.5, 1.2, pal.c0);
  }

  function drawLlamaTorso(g, api, hipX, hipY, shX, shY, pose, pal) {
    const midX = (hipX + shX) * 0.5;
    const midY = (hipY + shY) * 0.5 + (pose.archY || 0);
    const bellyDrop = pose.isDown ? 4.4 : 4.8;

    // Connecting fluffy camelid barrel
    api.fillPoly(g, [
      [hipX - 2, hipY - 4.8],
      [midX, midY - 4.8],
      [shX + 1.5, shY - 4.5],
      [shX + 4.5, shY + 0.5],
      [shX + 1, shY + bellyDrop],
      [midX, midY + bellyDrop + 0.2],
      [hipX - 1, hipY + bellyDrop - 0.4],
      [hipX - 5.2, hipY + 0.5],
    ], pal.c1);

    // Woolly rounded haunches & chest puffs
    api.fillEllipse(g, hipX - 0.5, hipY, 5.6, 4.9, pal.c1);
    api.fillEllipse(g, shX + 0.6, shY + 0.2, 5.4, 4.8, pal.c1);
    // Fluffy chest fleece tuft
    api.fillEllipse(g, shX + 3.6, shY + 1.4, 2.8, 2.6, pal.c1);

    // Upper sunlit cream wool highlight
    api.fillEllipse(g, hipX - 0.2, hipY - 2.6, 4.2, 2.0, pal.c0);
    api.fillEllipse(g, midX, midY - 2.8, 5.2, 1.8, pal.c0);
    api.fillEllipse(g, shX + 1.2, shY - 2.2, 3.8, 2.0, pal.c0);
    api.fillEllipse(g, shX + 3.8, shY + 0.4, 2.0, 1.7, pal.c0);

    // Soft dithered wool flank shadow (strictly inside opaque barrel)
    const dX = Math.round(hipX - 1);
    const dW = Math.max(4, Math.round(shX - hipX + 2));
    const dY = Math.round(midY + 0.5);
    api.ditherRect(g, dX, dY, dW, 2, pal.c2, 0);

    // Lower flank & deep underbelly shadow
    api.fillPoly(g, [
      [hipX - 3.6, hipY + 2.2],
      [midX, midY + 2.4],
      [shX + 2.8, shY + 2.4],
      [shX + 0.6, shY + bellyDrop],
      [midX, midY + bellyDrop + 0.1],
      [hipX - 1.5, hipY + bellyDrop - 0.5],
    ], pal.c2);

    api.fillPoly(g, [
      [hipX - 1.5, hipY + 3.4],
      [midX, midY + 3.6],
      [shX + 0.8, shY + 3.5],
      [shX - 0.5, shY + bellyDrop],
      [midX, midY + bellyDrop],
      [hipX - 1.2, hipY + bellyDrop - 0.5],
    ], pal.c3);

    // Subtle fluffy fleece edge puffs along lower belly
    api.fillEllipse(g, midX - 2, midY + 3.8, 2.2, 1.3, pal.c2);
    api.fillEllipse(g, midX + 2.5, midY + 3.8, 2.2, 1.3, pal.c2);
  }

  function drawLlamaHeadNeck(g, api, shX, shY, pose, pal) {
    let headX, headY;
    if (pose.isDuck) {
      // Low stretched horizontal camelid neck & head (top pixel >= 25 so outline >= 24!)
      headX = shX + 12.2;
      headY = shY - 4.4 + pose.headNodY * 0.5;
      // Sleek extended neck
      api.fillPoly(g, [
        [shX - 0.5, shY - 4.2],
        [shX + 5.5, shY - 5.2],
        [headX - 2.0, headY - 1.6],
        [headX - 1.2, headY + 2.2],
        [shX + 5.8, shY + 0.2],
        [shX + 2.6, shY + 3.6],
      ], pal.c1);
      // Top sunlit neck wool
      api.fillPoly(g, [
        [shX + 0.5, shY - 4.2],
        [shX + 5.5, shY - 5.1],
        [headX - 2.2, headY - 1.6],
        [headX - 2.5, headY - 0.4],
        [shX + 5.2, shY - 3.2],
        [shX + 1.0, shY - 2.4],
      ], pal.c0);
      // Throat shadow
      api.fillPoly(g, [
        [shX + 3.2, shY + 2.0],
        [shX + 6.0, shY - 0.4],
        [headX - 1.6, headY + 1.2],
        [headX - 1.4, headY + 2.2],
        [shX + 5.6, shY + 0.3],
        [shX + 2.8, shY + 3.4],
      ], pal.c2);
    } else if (pose.isDown) {
      // Resting neck curving gently forward-down near ground
      headX = shX + 10.6;
      headY = Math.min(41.2, shY + 0.8);
      api.fillPoly(g, [
        [shX - 0.5, shY - 4.0],
        [shX + 5.2, shY - 2.8],
        [headX - 1.8, headY - 2.0],
        [headX - 1.4, headY + 2.4],
        [shX + 4.8, shY + 3.4],
        [shX + 1.5, shY + 4.2],
      ], pal.c1);
      api.fillPoly(g, [
        [shX, shY - 3.8],
        [shX + 5.0, shY - 2.7],
        [headX - 2.0, headY - 1.9],
        [headX - 2.2, headY - 0.6],
        [shX + 4.5, shY - 1.4],
      ], pal.c0);
    } else {
      // Iconic graceful S-curved slender camelid neck!
      const stretchShift = (pose.stretchX || 0) * 0.45;
      const pitchShift = (pose.pitch || 0) * 0.35;
      headX = shX + 8.6 + stretchShift + (pitchShift > 0 ? pitchShift * 0.5 : 0);
      headY = Math.max(12.0, shY - 14.2 + pose.headNodY + pitchShift * 0.6);

      const midNX = (shX + 2.6 + headX - 2.2) * 0.5 + 1.6;
      const midNY = (shY - 1.0 + headY + 2.0) * 0.5 + 0.5;

      // Full S-curved neck polygon
      api.fillPoly(g, [
        [shX - 1.0, shY - 4.2],
        [midNX - 2.6, midNY - 0.5],
        [headX - 3.2, headY - 1.2],
        [headX - 0.4, headY + 2.2],
        [midNX + 2.0, midNY + 1.2],
        [shX + 4.2, shY + 1.8],
        [shX + 1.8, shY + 4.2],
      ], pal.c1);

      // Sunlit front & upper-crest fleece highlight
      api.fillPoly(g, [
        [midNX + 0.2, midNY + 0.4],
        [headX - 1.2, headY + 1.4],
        [headX - 0.4, headY + 2.2],
        [midNX + 2.0, midNY + 1.2],
        [shX + 4.0, shY + 1.5],
        [shX + 2.4, shY + 0.6],
      ], pal.c0);
      api.fillPoly(g, [
        [shX - 0.6, shY - 3.8],
        [midNX - 2.5, midNY - 0.4],
        [headX - 3.1, headY - 1.1],
        [headX - 2.1, headY - 0.6],
        [midNX - 1.3, midNY - 0.2],
        [shX + 0.4, shY - 3.2],
      ], pal.c0);

      // Rear-mid neck subtle wool dither & shadow
      api.fillPoly(g, [
        [shX - 0.2, shY - 2.2],
        [midNX - 1.6, midNY + 0.4],
        [midNX - 0.2, midNY + 1.4],
        [shX + 1.8, shY + 3.2],
        [shX + 0.2, shY + 2.2],
      ], pal.c2);
      api.ditherRect(g, Math.round(midNX - 1), Math.round(midNY - 1), 3, 4, pal.c2, 1);
    }

    // --- FAR BANANA EAR (drawn behind head) ---
    const eb = pose.earBounce || 0;
    if (pose.isDuck) {
      // Swept horizontally back along low neck (keeps y >= 26, cleanly joined to crown!)
      const farEarY = Math.max(26.2, headY - 2.6);
      api.fillPoly(g, [
        [headX - 1.2, headY - 1.8],
        [headX - 5.8, farEarY],
        [headX - 5.2, farEarY + 1.5],
        [headX - 0.8, headY - 0.2],
      ], pal.c2);
    } else if (pose.isDown) {
      api.fillPoly(g, [
        [headX - 1.5, headY - 1.6],
        [headX - 6.0, headY - 3.2],
        [headX - 5.2, headY - 1.6],
        [headX - 1.2, headY - 0.4],
      ], pal.c2);
    } else {
      // Tall inward-curving banana ear!
      const farTipX = headX - 0.5 - eb * 0.7;
      const farTipY = Math.max(3.5, headY - 8.2 + eb * 0.5);
      api.fillPoly(g, [
        [headX - 1.6, headY - 1.6],
        [headX - 2.8 - eb * 0.4, headY - 5.6],
        [farTipX, farTipY],
        [headX - 0.8 - eb * 0.2, headY - 4.8],
        [headX - 0.2, headY - 1.4],
      ], pal.c2);
    }

    // --- LLAMA HEAD & DISTINCTIVE CAMELID MUZZLE ---
    api.fillEllipse(g, headX, headY, 3.6, 2.8, pal.c1);
    api.fillEllipse(g, headX - 0.2, headY - 1.4, 2.6, 1.3, pal.c0);
    // Cheek shadow
    api.fillEllipse(g, headX - 0.6, headY + 1.5, 2.4, 1.1, pal.c2);

    // Camelid muzzle (slender protruding snout)
    api.fillPoly(g, [
      [headX + 1.5, headY - 1.4],
      [headX + 5.8, headY - 0.4],
      [headX + 6.2, headY + 1.4],
      [headX + 4.8, headY + 2.4],
      [headX + 1.2, headY + 2.2],
    ], pal.muzzle);
    // Muzzle bridge & split upper lip + nostril
    api.px(g, headX + 2.5, headY - 1.1, 3, 1, pal.muzzleShade);
    api.px(g, headX + 4.8, headY + 0.1, 1, 1, pal.lip); // Nostril
    api.px(g, headX + 4.4, headY + 1.4, 2, 1, pal.lip); // Split upper lip!

    // Expressive eye + crisp white specular catchlight
    if (pose.isDown) {
      api.px(g, headX + 0.6, headY - 0.2, 2, 1, pal.eye);
    } else {
      api.px(g, headX + 0.5, headY - 0.8, 2, 2, pal.eye);
      api.px(g, headX + 0.5, headY - 0.8, 1, 1, pal.eyeHi);
    }

    // --- NEAR BANANA EAR (with iconic inward curve + pale pink inner pixel!) ---
    if (pose.isDuck) {
      const earY = Math.max(25.5, headY - 3.2);
      api.fillPoly(g, [
        [headX - 2.2, headY - 1.4],
        [headX - 7.8, earY],
        [headX - 6.8, earY + 1.6],
        [headX - 1.8, headY + 0.0],
      ], pal.c1);
      api.px(g, headX - 5.2, earY + 0.8, 2, 1, pal.innerEar);
    } else if (pose.isDown) {
      api.fillPoly(g, [
        [headX - 2.2, headY - 1.2],
        [headX - 7.0, headY - 2.0],
        [headX - 6.2, headY - 0.4],
        [headX - 1.8, headY + 0.2],
      ], pal.c1);
      api.px(g, headX - 4.6, headY - 1.1, 2, 1, pal.innerEar);
    } else {
      const nearTipX = headX - 1.8 - eb * 0.9;
      const nearTipY = Math.max(3.5, headY - 8.6 + eb * 0.5);
      api.fillPoly(g, [
        [headX - 2.8, headY - 1.4],
        [headX - 4.2 - eb * 0.5, headY - 5.6],
        [nearTipX, nearTipY],
        [headX - 1.8 - eb * 0.3, headY - 4.8],
        [headX - 1.2, headY - 1.2],
      ], pal.c1);
      // Sunlit outer ear rim
      api.px(g, headX - 3.2 - eb * 0.4, headY - 4.5, 1, 2, pal.c0);
      // Pale pink inner-ear accent!
      api.px(g, headX - 2.4 - eb * 0.3, headY - 4.6, 1, 2, pal.innerEar);
    }
    return { bridleX: Math.round(headX + 2.5), bridleY: Math.round(headY + 1.8) };
  }

  function drawLlamaSaddle(g, api, sx, sy, midY, pitch) {
    // Authentic Andean woven aguayo saddle blanket draped cleanly along spine pitch!
    const slope = (pitch || 0) * 0.075;
    for (let dx = -6; dx < 6; dx++) {
      const colX = sx + dx;
      const colY = Math.round(sy + dx * slope);
      if (dx >= -5 && dx < 5) api.px(g, colX, colY - 1, 1, 1, '#d9384e'); // Sunlit top ridge
      api.px(g, colX, colY, 1, 1, '#bf283e');       // Crimson top band
      api.px(g, colX, colY + 1, 1, 1, '#ebb438');   // Gold woven stripe
      api.px(g, colX, colY + 2, 1, 2, '#269691');   // Teal Andean center band
      api.px(g, colX, colY + 4, 1, 1, '#ebb438');   // Gold bottom stripe
      api.px(g, colX, colY + 5, 1, 1, '#8c1c2c');   // Deep crimson hem
      // Crisp cream woven diamond motif
      if (dx === -4 || dx === 3) api.px(g, colX, colY + 2, 1, 1, '#fff4d4');
      if (dx === -1 || dx === 0) api.px(g, colX, colY + 3, 1, 1, '#fff4d4');
      // Subtle woven fringe tassels along bottom hem
      if (dx === -5 || dx === 4) api.px(g, colX, colY + 6, 1, 1, '#ebb438');
      if (dx === -1 || dx === 0) api.px(g, colX, colY + 6, 1, 1, '#bf283e');
    }
    // Woven girth strap down toward belly
    const girthH = Math.max(2, Math.round(midY + 4.4 - (sy + 5)));
    api.px(g, sx - 1, sy + 6, 2, girthH, '#6e1a28');
  }

  // =========================================================================
  // 2. HORSE — WILD MUSTANG
  // =========================================================================
  function drawHorseTail(g, api, hipX, hipY, pose, pal) {
    const wave = pose.tailPhase || 0;
    const tx = hipX - 5.6;
    const ty = hipY - 2.6;

    if (pose.isDown) {
      api.fillPoly(g, [
        [tx + 0.5, ty + 1.0],
        [Math.max(2, tx - 5.5), ty + 4.8],
        [Math.max(2, tx - 6.8), ty + 6.4],
        [Math.max(3, tx - 2.8), ty + 6.6],
        [tx + 0.5, ty + 2.8],
      ], pal.hair);
      return;
    }

    const midX = Math.max(4.5, tx - 4.0);
    const midY = Math.max(pose.isDuck ? 27.0 : 19.0, ty - 0.6 - wave * 1.4);
    const tipX = Math.max(1.5, tx - 7.8);
    const tipY = Math.max(pose.isDuck ? 28.5 : 21.0, ty + 1.6 - wave * 2.2);

    api.fillPoly(g, [
      [tx + 0.5, ty - 0.4],
      [midX, midY - 1.4],
      [tipX, tipY - 0.6],
      [tipX + 1.2, tipY + 1.8],
      [midX + 0.4, midY + 1.8],
      [tx + 0.4, ty + 1.5],
    ], pal.hair);

    // Subtle dark-brown hair sheen highlight
    api.drawLimb(g, tx - 0.4, ty + 0.2, midX, midY, 0.7, 0.6, pal.hairHi);
  }

  function drawHorseTorso(g, api, hipX, hipY, shX, shY, pose, pal) {
    const midX = (hipX + shX) * 0.5;
    const midY = (hipY + shY) * 0.5 + (pose.archY || 0);

    // Sleek muscular mustang barrel (deep chest, athletic slightly tucked rear flank)
    api.fillPoly(g, [
      [hipX - 2.5, hipY - 5.0],
      [midX, midY - 4.8],
      [shX + 1.8, shY - 5.2],
      [shX + 5.2, shY - 0.2],
      [shX + 2.0, shY + 5.2],
      [midX + 1.0, midY + 4.8],
      [hipX - 0.5, hipY + 3.8],
      [hipX - 5.8, hipY + 0.5],
    ], pal.c1);

    // Muscular rounded croup/haunches and deep chest
    api.fillEllipse(g, hipX - 0.6, hipY - 0.3, 6.2, 5.1, pal.c1);
    api.fillEllipse(g, shX + 0.8, shY + 0.2, 5.8, 5.2, pal.c1);

    // Glossy sunlit chestnut sheen along croup, back, and chest front
    api.fillEllipse(g, hipX - 0.6, hipY - 3.0, 4.4, 2.0, pal.c0);
    api.fillEllipse(g, midX, midY - 3.0, 5.4, 1.7, pal.c0);
    api.fillEllipse(g, shX + 1.4, shY - 2.8, 4.2, 2.0, pal.c0);
    api.fillEllipse(g, shX + 4.0, shY - 0.4, 2.0, 2.2, pal.c0);

    // Subtle dithered ribcage coat shading (strictly inside barrel)
    api.ditherRect(g, Math.round(hipX), Math.round(midY + 0.6), Math.max(4, Math.round(shX - hipX + 1)), 2, pal.c2, 0);

    // Muscular lower flank & underbelly shadow
    api.fillPoly(g, [
      [hipX - 4.0, hipY + 2.0],
      [midX, midY + 2.4],
      [shX + 3.2, shY + 2.6],
      [shX + 1.4, shY + 5.2],
      [midX + 0.5, midY + 4.7],
      [hipX - 1.2, hipY + 3.9],
    ], pal.c2);

    api.fillPoly(g, [
      [hipX - 1.0, hipY + 3.2],
      [midX, midY + 3.7],
      [shX + 1.6, shY + 3.8],
      [shX + 0.6, shY + 5.2],
      [midX + 0.2, midY + 4.7],
      [hipX - 0.8, hipY + 3.8],
    ], pal.c3);
  }

  function drawHorseHeadNeck(g, api, shX, shY, pose, pal) {
    let headX, headY, muzzleX, muzzleY;
    const wave = pose.tailPhase || 0;

    if (pose.isDuck) {
      // Racing flat-out stretched mustang neck (all pixels y >= 26 before outline!)
      headX = shX + 11.4;
      headY = shY - 4.2 + pose.headNodY * 0.4;
      muzzleX = Math.min(W - 3, headX + 7.2);
      muzzleY = headY + 2.4;

      api.fillPoly(g, [
        [shX - 1.2, shY - 4.8],
        [shX + 5.6, shY - 5.4],
        [headX - 1.5, headY - 2.2],
        [headX - 0.8, headY + 2.6],
        [shX + 6.2, shY + 1.8],
        [shX + 2.5, shY + 4.4],
      ], pal.c1);
      api.fillPoly(g, [
        [shX - 0.5, shY - 4.6],
        [shX + 5.4, shY - 5.2],
        [headX - 1.8, headY - 2.0],
        [headX - 2.0, headY - 0.6],
        [shX + 4.8, shY - 3.0],
      ], pal.c0);
      api.fillPoly(g, [
        [shX + 3.0, shY + 2.4],
        [shX + 6.2, shY + 0.4],
        [headX - 1.0, headY + 1.4],
        [headX - 0.8, headY + 2.6],
        [shX + 6.2, shY + 1.8],
        [shX + 2.6, shY + 4.4],
      ], pal.c2);

      // Streaming dark mane flat along top of low neck
      api.fillPoly(g, [
        [headX - 2.2, Math.max(25.5, headY - 2.4)],
        [shX + 5.0, Math.max(25.5, shY - 6.0)],
        [shX - 2.5, Math.max(26.0, shY - 5.6)],
        [shX + 1.0, shY - 3.8],
        [shX + 5.5, shY - 4.4],
        [headX - 1.5, headY - 1.4],
      ], pal.hair);
    } else if (pose.isDown) {
      headX = shX + 10.4;
      headY = Math.min(40.2, shY - 0.2);
      muzzleX = Math.min(W - 3, headX + 6.8);
      muzzleY = Math.min(43.8, headY + 3.2);
      api.fillPoly(g, [
        [shX - 1.0, shY - 4.4],
        [shX + 5.5, shY - 3.6],
        [headX - 1.6, headY - 2.2],
        [headX - 0.8, headY + 2.6],
        [shX + 5.0, shY + 3.8],
        [shX + 1.8, shY + 4.4],
      ], pal.c1);
      api.fillPoly(g, [
        [headX - 2.0, headY - 2.4],
        [shX + 4.5, shY - 4.2],
        [shX - 1.8, shY - 4.6],
        [shX + 1.2, shY - 2.8],
        [headX - 1.4, headY - 1.4],
      ], pal.hair);
    } else {
      // Powerful arched mustang neck
      const stretchShift = (pose.stretchX || 0) * 0.5;
      const pitchShift = (pose.pitch || 0) * 0.4;
      headX = shX + 9.2 + stretchShift + (pitchShift > 0 ? pitchShift * 0.4 : 0);
      headY = Math.max(13.5, shY - 12.2 + pose.headNodY + pitchShift * 0.65);
      muzzleX = Math.min(W - 3, headX + 6.8);
      muzzleY = headY + 4.6;

      // Muscular arched neck
      api.fillPoly(g, [
        [shX - 1.6, shY - 4.8],
        [shX + 2.6, shY - 10.6],
        [headX - 2.6, headY - 2.4],
        [headX - 0.2, headY + 2.8],
        [shX + 6.2, shY - 2.2],
        [shX + 4.6, shY + 3.2],
        [shX + 1.6, shY + 4.8],
      ], pal.c1);
      // Neck sunlit highlight
      api.fillPoly(g, [
        [shX + 2.6, shY - 9.8],
        [headX - 2.4, headY - 2.2],
        [headX - 0.8, headY - 0.8],
        [shX + 4.2, shY - 6.8],
        [shX + 3.2, shY - 2.6],
        [shX + 1.2, shY - 4.2],
      ], pal.c0);
      // Lower neck / throat shadow
      api.fillPoly(g, [
        [shX + 4.6, shY - 3.6],
        [headX - 0.8, headY + 1.6],
        [headX - 0.2, headY + 2.8],
        [shX + 6.2, shY - 2.2],
        [shX + 4.6, shY + 3.2],
        [shX + 2.8, shY + 3.0],
      ], pal.c2);

      // Flowing windswept dark mustang mane (bold sculpted locks along neck crest!)
      const mFlutter = wave * 0.9;
      api.fillPoly(g, [
        [headX - 2.2, headY - 2.6],
        [headX - 5.6, headY - 1.2 - mFlutter * 0.4],
        [shX + 0.8, shY - 9.8],
        [shX - 3.2, shY - 7.8 - mFlutter * 0.4],
        [shX - 1.2, shY - 5.6],
        [shX - 3.4, shY - 4.4 - mFlutter * 0.25],
        [shX - 0.6, shY - 3.6],
        [shX + 2.8, shY - 8.6],
        [headX - 1.2, headY - 1.2],
      ], pal.hair);
      api.px(g, shX - 1.0, shY - 7.6, 2, 1, pal.hairHi);
      api.px(g, headX - 3.6, headY - 1.5, 2, 1, pal.hairHi);
    }

    // --- FAR EAR ---
    const eb = pose.earBounce || 0;
    if (pose.isDuck || pose.isDown) {
      api.fillPoly(g, [
        [headX - 1.0, headY - 1.8],
        [headX - 4.6, Math.max(25.5, headY - 3.4)],
        [headX - 3.6, Math.max(26.5, headY - 1.8)],
        [headX - 0.4, headY - 0.8],
      ], pal.c2);
    } else {
      api.fillPoly(g, [
        [headX - 0.8, headY - 2.0],
        [headX - 0.4 - eb * 0.6, Math.max(6.0, headY - 6.0 + eb * 0.4)],
        [headX + 0.8, headY - 2.2],
      ], pal.c2);
    }

    // --- NOBLE EQUINE HEAD & WHITE FOREHEAD BLAZE ---
    api.fillPoly(g, [
      [headX - 2.4, headY - 2.2],
      [headX + 1.8, headY - 2.2],
      [muzzleX, muzzleY - 1.4],
      [muzzleX - 0.4, muzzleY + 1.2],
      [muzzleX - 2.4, muzzleY + 1.5],
      [headX - 0.6, headY + 3.0],
      [headX - 2.8, headY + 1.2],
    ], pal.c1);

    // Cheekbone / jowl highlight & shade
    api.fillEllipse(g, headX - 0.6, headY + 0.4, 2.4, 2.2, pal.c1);
    api.fillEllipse(g, headX - 0.4, headY - 1.2, 2.0, 1.1, pal.c0);
    api.fillEllipse(g, headX - 0.8, headY + 1.8, 1.8, 1.1, pal.c2);

    // Crisp white forehead blaze running down the nasal ridge!
    api.drawLimb(g, headX + 1.6, headY - 1.4, muzzleX - 1.4, muzzleY - 1.0, 0.75, 0.55, pal.blaze);

    // Dark velvety equine muzzle + nostril
    api.fillEllipse(g, muzzleX - 0.8, muzzleY - 0.1, 1.6, 1.5, pal.muzzle);
    api.px(g, muzzleX - 0.6, muzzleY - 0.6, 1, 1, pal.eye);

    // Forelock hair tuft
    if (!pose.isDuck) {
      api.px(g, headX - 0.2, headY - 2.8, 2, 1, pal.hair);
    }

    // Eye + crisp white highlight
    if (pose.isDown) {
      api.px(g, headX + 0.8, headY - 0.2, 2, 1, pal.eye);
    } else {
      api.px(g, headX + 0.8, headY - 0.9, 2, 2, pal.eye);
      api.px(g, headX + 0.8, headY - 0.9, 1, 1, pal.eyeHi);
    }

    // --- NEAR EAR ---
    if (pose.isDuck || pose.isDown) {
      api.fillPoly(g, [
        [headX - 1.8, headY - 1.6],
        [headX - 5.6, Math.max(25.5, headY - 2.8)],
        [headX - 4.4, Math.max(26.5, headY - 1.4)],
        [headX - 1.2, headY - 0.4],
      ], pal.c1);
    } else {
      api.fillPoly(g, [
        [headX - 2.2, headY - 1.8],
        [headX - 1.8 - eb * 0.7, Math.max(6.0, headY - 6.2 + eb * 0.4)],
        [headX - 0.4, headY - 1.8],
      ], pal.c1);
      api.px(g, headX - 1.6 - eb * 0.4, headY - 4.2, 1, 2, pal.c0);
    }
    return { bridleX: Math.round(muzzleX - 2.2), bridleY: Math.round(muzzleY + 0.2) };
  }

  function drawHorseSaddle(g, api, sx, sy, midY, pitch) {
    // Stitched western leather saddle with cantle, front saddle horn, and brass cinch!
    const slope = (pitch || 0) * 0.075;
    for (let dx = -7; dx <= 5; dx++) {
      const colX = sx + dx;
      const colY = Math.round(sy + dx * slope);
      // Crimson wool saddle blanket peek underneath
      api.px(g, colX, colY + 2, 1, 3, '#a83232');
      api.px(g, colX, colY + 5, 1, 1, '#e0b341');
      if (dx >= -6 && dx <= 4) {
        api.px(g, colX, colY, 1, 5, '#6e3d1d');
        if (dx >= -5 && dx <= 3) api.px(g, colX, colY, 1, 1, '#94582e');
        if (dx >= -5 && dx <= 3) api.px(g, colX, colY + 3, 1, 2, '#42210e');
        if (dx >= -3 && dx <= 1) api.px(g, colX, colY + 2, 1, 1, '#94582e');
      }
      if (dx >= -6 && dx <= -4) api.px(g, colX, colY - 1, 1, 2, '#6e3d1d'); // Raised cantle
      if (dx >= 3 && dx <= 4) api.px(g, colX, colY - 2, 1, 3, '#94582e');   // Saddle horn!
    }
    // Dark girth strap + bright brass cinch buckle!
    const girthH = Math.max(2, Math.round(midY + 4.8 - (sy + 5)));
    api.px(g, sx - 1, sy + 5, 2, girthH, '#3d2112');
    api.px(g, sx - 1, sy + 5, 2, 2, '#e0b341');
  }

  // =========================================================================
  // 3. WOLF — TIMBER DIRE-WOLF
  // =========================================================================
  function drawWolfTail(g, api, hipX, hipY, pose, pal) {
    const wave = pose.tailPhase || 0;
    const tx = hipX - 4.8;
    const ty = hipY - 1.4;

    if (pose.isDown) {
      api.fillPoly(g, [
        [tx + 0.6, ty + 0.8],
        [Math.max(2, tx - 5.8), ty + 3.4],
        [Math.max(2, tx - 7.8), ty + 4.6],
        [Math.max(3, tx - 4.6), ty + 5.6],
        [tx + 0.5, ty + 3.0],
      ], pal.c2);
      api.fillEllipse(g, Math.max(3, tx - 6.4), ty + 4.5, 2.0, 1.2, pal.c0);
      return;
    }

    const midX = Math.max(5.5, tx - 4.6);
    const midY = Math.max(pose.isDuck ? 28.0 : 21.0, ty - 0.8 - wave * 1.6);
    const tipX = Math.max(1.8, tx - 9.2);
    const tipY = Math.max(pose.isDuck ? 27.5 : 20.0, ty - 0.2 - wave * 2.4);

    // Bushy tapered lupine tail
    api.fillPoly(g, [
      [tx + 0.6, ty - 0.8],
      [midX, midY - 2.0],
      [tipX, tipY - 0.4],
      [tipX + 1.6, tipY + 1.8],
      [midX + 0.4, midY + 2.0],
      [tx + 0.5, ty + 1.8],
    ], pal.c1);
    // Darker slate dorsal ridge
    api.fillPoly(g, [
      [tx + 0.4, ty - 0.8],
      [midX, midY - 2.0],
      [tipX + 1.4, tipY - 0.6],
      [midX, midY - 0.4],
      [tx + 0.2, ty + 0.2],
    ], pal.c2);
    // Frosty pale underside & tail tip!
    api.fillPoly(g, [
      [tx - 0.4, ty + 0.8],
      [midX, midY + 0.8],
      [tipX + 1.6, tipY + 1.6],
      [midX + 0.4, midY + 2.0],
    ], pal.c0);
    api.fillEllipse(g, tipX + 1.2, tipY + 0.5, 1.6, 1.1, pal.c0);
  }

  function drawWolfTorso(g, api, hipX, hipY, shX, shY, pose, pal) {
    const midX = (hipX + shX) * 0.5;
    const midY = (hipY + shY) * 0.5 + (pose.archY || 0);

    // Lean predator body with deep chest and pronounced athletic canine waist tuck!
    api.fillPoly(g, [
      [hipX - 2.2, hipY - 4.4],
      [midX, midY - 4.4],
      [shX + 2.0, shY - 4.8],
      [shX + 5.2, shY - 0.2],
      [shX + 1.8, shY + 4.8],
      [midX + 1.6, midY + 3.6],
      [hipX - 0.6, hipY + 2.6],
      [hipX - 5.2, hipY + 0.4],
    ], pal.c1);

    // Haunches & deep chest
    api.fillEllipse(g, hipX - 0.4, hipY - 0.2, 5.2, 4.4, pal.c1);
    api.fillEllipse(g, shX + 0.8, shY + 0.1, 5.4, 4.8, pal.c1);

    // Darker slate-grey timber wolf dorsal mantle
    api.fillPoly(g, [
      [hipX - 3.6, hipY - 3.0],
      [hipX - 1.5, hipY - 4.5],
      [midX, midY - 4.4],
      [shX + 1.8, shY - 4.7],
      [shX + 3.6, shY - 2.4],
      [midX, midY - 1.4],
      [hipX - 2.4, hipY - 1.0],
    ], pal.c2);

    // Deep charcoal dorsal spine line
    api.fillPoly(g, [
      [hipX - 1.6, hipY - 4.4],
      [midX, midY - 4.4],
      [shX + 1.6, shY - 4.7],
      [shX + 1.2, shY - 3.4],
      [midX, midY - 3.2],
      [hipX - 1.4, hipY - 3.2],
    ], pal.c3);

    // Dithered silver-to-slate coat transition along mid-flank
    api.ditherRect(g, Math.round(hipX), Math.round(midY - 2), Math.max(4, Math.round(shX - hipX + 1)), 2, pal.c2, 0);

    // Pale frosty silver chest & lower belly fur
    api.fillPoly(g, [
      [hipX - 1.0, hipY + 1.4],
      [midX + 1.0, midY + 2.0],
      [shX + 3.8, shY + 1.8],
      [shX + 1.8, shY + 4.8],
      [midX + 1.4, midY + 3.6],
      [hipX - 0.8, hipY + 2.6],
    ], pal.c0);
    // Deep underbelly shadow line
    api.px(g, Math.round(midX - 3), Math.round(midY + 3.2), 7, 1, pal.c2);
  }

  function drawWolfHeadNeck(g, api, shX, shY, pose, pal) {
    let headX, headY;
    const stretchShift = (pose.stretchX || 0) * 0.5;
    const pitchShift = (pose.pitch || 0) * 0.4;

    if (pose.isDuck) {
      // Stalking/sprinting low predator crouch (all pixels y >= 26 before outline!)
      headX = Math.min(W - 10, shX + 11.4);
      headY = shY - 3.6 + pose.headNodY * 0.4;
    } else if (pose.isDown) {
      headX = Math.min(W - 10, shX + 10.4);
      headY = Math.min(41.2, shY + 0.6);
    } else {
      headX = Math.min(W - 10, shX + 9.8 + stretchShift);
      headY = Math.max(17.0, shY - 8.8 + pose.headNodY + pitchShift * 0.65);
    }

    // Thick muscular wolf neck
    api.fillPoly(g, [
      [shX - 1.5, shY - 4.8],
      [headX - 2.6, headY - 2.4],
      [headX - 0.4, headY + 2.8],
      [shX + 5.2, shY + 2.8],
      [shX + 1.2, shY + 4.6],
    ], pal.c1);
    // Darker slate ruff-top mantle
    api.fillPoly(g, [
      [shX - 1.4, shY - 4.7],
      [headX - 2.6, headY - 2.4],
      [headX - 1.8, headY - 0.4],
      [shX + 2.2, shY - 1.6],
    ], pal.c2);

    // Signature fluffy pale chest ruff (jagged fur collar!)
    api.fillPoly(g, [
      [shX + 3.4, shY - 0.6],
      [headX - 1.0, headY + 1.8],
      [headX - 0.6, headY + 3.2],
      [shX + 7.2, shY + 1.2],
      [shX + 5.4, shY + 2.6],
      [shX + 6.4, shY + 3.8],
      [shX + 3.6, shY + 4.6],
      [shX + 1.8, shY + 2.2],
    ], pal.c0);

    // --- FAR POINTED EAR ---
    const eb = pose.earBounce || 0;
    if (pose.isDuck || pose.isDown) {
      api.fillPoly(g, [
        [headX - 0.8, headY - 2.0],
        [headX - 5.4, Math.max(25.8, headY - 3.6)],
        [headX - 3.6, Math.max(27.0, headY - 1.6)],
        [headX + 0.4, headY - 1.0],
      ], pal.c3);
    } else {
      api.fillPoly(g, [
        [headX - 0.6, headY - 2.0],
        [headX - 0.4 - eb * 0.6, Math.max(10.0, headY - 6.8 + eb * 0.4)],
        [headX + 1.4, headY - 1.8],
      ], pal.c3);
    }

    // --- SHARP LUPINE HEAD & WEDGE SNOUT ---
    const snoutX = Math.min(W - 3, headX + 7.4);
    api.fillPoly(g, [
      [headX - 3.2, headY - 2.0],
      [headX + 1.8, headY - 2.6],
      [snoutX, headY - 0.4],
      [snoutX - 0.6, headY + 1.4],
      [headX + 1.6, headY + 2.2],
      [headX - 2.6, headY + 2.8],
      [headX - 4.0, headY + 0.8],
    ], pal.c1);

    // Darker dorsal muzzle/crown ridge
    api.fillPoly(g, [
      [headX - 2.6, headY - 2.2],
      [headX + 1.8, headY - 2.6],
      [snoutX - 0.8, headY - 0.5],
      [headX + 1.4, headY - 0.6],
      [headX - 2.4, headY - 0.4],
    ], pal.c2);

    // Pale frosty cheeks & lower jaw
    api.fillPoly(g, [
      [headX - 3.2, headY + 0.8],
      [headX + 1.8, headY + 0.8],
      [snoutX - 1.2, headY + 0.8],
      [snoutX - 1.0, headY + 1.6],
      [headX + 1.4, headY + 2.2],
      [headX - 2.6, headY + 2.8],
    ], pal.c0);

    // Sharp wet black nose tip
    api.px(g, snoutX - 1.2, headY - 0.6, 2, 2, pal.nose);

    // Piercing glowing amber predator eye!
    if (pose.isDown) {
      api.px(g, headX + 0.8, headY - 0.4, 2, 1, pal.brow);
    } else {
      api.px(g, headX + 0.6, headY - 1.5, 2, 1, pal.brow); // Fierce brow
      api.px(g, headX + 0.6, headY - 0.6, 2, 2, pal.eye);  // Glowing amber #f5b82e!
      api.px(g, headX + 0.6, headY - 0.6, 1, 1, pal.eyeHi);
    }

    // --- NEAR POINTED EAR (with pale inner fur) ---
    if (pose.isDuck || pose.isDown) {
      api.fillPoly(g, [
        [headX - 1.8, headY - 1.6],
        [headX - 6.6, Math.max(25.8, headY - 3.2)],
        [headX - 4.8, Math.max(27.0, headY - 1.2)],
        [headX - 0.8, headY - 0.4],
      ], pal.c2);
      api.px(g, headX - 4.0, Math.max(26.5, headY - 2.0), 2, 1, pal.c0);
    } else {
      api.fillPoly(g, [
        [headX - 2.6, headY - 1.8],
        [headX - 2.4 - eb * 0.7, Math.max(10.0, headY - 7.0 + eb * 0.4)],
        [headX - 0.2, headY - 1.6],
      ], pal.c2);
      api.px(g, headX - 2.2 - eb * 0.6, Math.max(10.5, headY - 6.4 + eb * 0.4), 1, 2, pal.c3); // Dark ear tip
      api.px(g, headX - 1.6 - eb * 0.3, headY - 4.0, 1, 2, pal.c0); // Pale inner fur
    }
    return { bridleX: Math.round(headX + 1.5), bridleY: Math.round(headY + 2.0) };
  }

  function drawWolfSaddle(g, api, sx, sy, shX, shY, midY, pitch) {
    // Dark leather scout harness + fitted riding pad + chest strap!
    const slope = (pitch || 0) * 0.075;
    for (let dx = -5; dx <= 5; dx++) {
      const colX = sx + dx;
      const colY = Math.round(sy + dx * slope);
      api.px(g, colX, colY, 1, 5, '#3b2b23');
      if (dx >= -4 && dx <= 4) api.px(g, colX, colY - 1, 1, 1, '#574135');
      api.px(g, colX, colY + 3, 1, 2, '#241914');
      if (dx >= -3 && dx <= 3) api.px(g, colX, colY + 1, 1, 1, '#574135');
    }
    // Belly girth strap + bronze buckle
    const girthH = Math.max(2, Math.round(midY + 3.6 - (sy + 5)));
    api.px(g, sx - 1, sy + 5, 2, girthH, '#241914');
    api.px(g, sx - 1, sy + 4, 2, 1, '#c9a66b');
    // Angled scout breastplate strap across shoulder into chest ruff
    api.drawLimb(g, sx + 4, sy + 2 + Math.round(4 * slope), shX + 3.2, shY + 1.2, 0.75, 0.65, '#3b2b23');
    api.px(g, Math.round(shX + 1.5), Math.round(shY + 0.4), 1, 1, '#c9a66b');
  }

  // =========================================================================
  // 4. BEAR — TUNDRA GRIZZLY
  // =========================================================================
  function drawBearTail(g, api, hipX, hipY, pose, pal) {
    const tx = hipX - 6.6;
    const ty = hipY - 0.8 + (pose.isDown ? 1.5 : 0);
    api.fillEllipse(g, tx, ty + 0.4, 2.2, 2.0, pal.c2);
    api.fillEllipse(g, tx + 0.2, ty - 0.2, 1.8, 1.5, pal.c1);
  }

  function drawBearTorso(g, api, hipX, hipY, shX, shY, pose, pal) {
    const midX = (hipX + shX) * 0.5;
    const midY = (hipY + shY) * 0.5 + (pose.archY || 0);
    // Keep massive shoulder hump below y >= 25.5 in duckRun!
    const humpLift = pose.isDuck ? 3.2 : (pose.isDown ? 2.6 : 4.6);

    // Massive shaggy grizzly barrel
    api.fillPoly(g, [
      [hipX - 2.6, hipY - 5.6],
      [midX - 0.5, midY - 5.6],
      [shX - 1.5, shY - 5.8 - humpLift * 0.55],
      [shX + 3.0, shY - 5.0 - humpLift * 0.3],
      [shX + 6.2, shY + 0.5],
      [shX + 2.2, shY + 6.0],
      [midX, midY + 5.8],
      [hipX - 1.6, hipY + 5.2],
      [hipX - 6.6, hipY + 0.8],
    ], pal.c1);

    // Heavy rounded hindquarters & broad chest
    api.fillEllipse(g, hipX - 0.8, hipY, 6.8, 5.8, pal.c1);
    api.fillEllipse(g, shX + 0.4, shY + 0.4, 6.4, 5.8, pal.c1);

    // ICONIC MASSIVE GRIZZLY SHOULDER HUMP!
    const humpY = Math.max(pose.isDuck ? 28.5 : 18.0, shY - 3.6 - humpLift * 0.55);
    api.fillEllipse(g, shX - 0.8, humpY, 5.8, pose.isDuck ? 3.2 : 4.4, pal.c1);

    // Grizzled sunlit fur highlights on hump, back, and rump crown
    api.fillEllipse(g, shX - 0.6, humpY - 1.6, 4.4, pose.isDuck ? 1.5 : 2.1, pal.c0);
    api.fillEllipse(g, hipX - 0.8, hipY - 3.6, 4.4, 2.0, pal.c0);
    api.fillEllipse(g, midX - 0.5, midY - 3.8, 4.8, 1.7, pal.c0);
    api.fillEllipse(g, shX + 3.8, shY - 0.8, 2.2, 2.2, pal.c0);

    // Shaggy coat dither transition (strictly inside barrel)
    api.ditherRect(g, Math.round(hipX - 1), Math.round(midY + 0.2), Math.max(5, Math.round(shX - hipX + 3)), 3, pal.c2, 1);

    // Deep shaggy lower flank & heavy underbelly
    api.fillPoly(g, [
      [hipX - 4.8, hipY + 2.4],
      [midX, midY + 2.8],
      [shX + 3.8, shY + 2.8],
      [shX + 1.8, shY + 5.8],
      [midX, midY + 5.8],
      [hipX - 2.0, hipY + 5.2],
    ], pal.c2);

    api.fillPoly(g, [
      [hipX - 2.2, hipY + 4.0],
      [midX, midY + 4.4],
      [shX + 1.8, shY + 4.4],
      [shX + 1.0, shY + 5.8],
      [midX, midY + 5.8],
      [hipX - 1.8, hipY + 5.1],
    ], pal.c3);
  }

  function drawBearHeadNeck(g, api, shX, shY, pose, pal) {
    let headX, headY;
    const stretchShift = (pose.stretchX || 0) * 0.45;
    const pitchShift = (pose.pitch || 0) * 0.45;

    if (pose.isDuck) {
      // Low charging grizzly head (all pixels y >= 26 before outline!)
      headX = Math.min(W - 11, shX + 10.6);
      headY = shY - 2.6 + pose.headNodY * 0.4;
    } else if (pose.isDown) {
      headX = Math.min(W - 11, shX + 9.6);
      headY = Math.min(40.4, shY + 0.4);
    } else {
      headX = Math.min(W - 11, shX + 9.6 + stretchShift);
      headY = Math.max(20.0, shY - 5.8 + pose.headNodY + pitchShift * 0.6);
    }

    // Massive thick muscular bear neck connecting seamlessly to shoulder hump
    api.fillPoly(g, [
      [shX - 1.0, Math.max(pose.isDuck ? 26.8 : 19.0, shY - 6.8)],
      [headX - 1.8, headY - 3.6],
      [headX - 0.5, headY + 3.8],
      [shX + 5.2, shY + 4.4],
      [shX + 1.2, shY + 5.2],
    ], pal.c1);
    api.fillPoly(g, [
      [shX + 0.2, Math.max(pose.isDuck ? 27.0 : 19.5, shY - 6.4)],
      [headX - 1.8, headY - 3.4],
      [headX - 1.6, headY - 1.4],
      [shX + 2.8, shY - 3.4],
    ], pal.c0);
    api.fillPoly(g, [
      [shX + 3.2, shY + 2.4],
      [headX - 1.0, headY + 2.2],
      [headX - 0.5, headY + 3.8],
      [shX + 5.0, shY + 4.4],
    ], pal.c2);

    // --- FAR ROUNDED EAR ---
    api.fillEllipse(g, headX + 0.4, Math.max(pose.isDuck ? 27.5 : 17.0, headY - 4.0), 2.0, 1.9, pal.c2);

    // --- BROAD GRIZZLY SKULL & HEAVY TAN MUZZLE ---
    api.fillEllipse(g, headX - 0.4, headY, 4.6, 4.2, pal.c1);
    api.fillEllipse(g, headX - 0.4, headY - 2.0, 3.4, 1.8, pal.c0);
    api.fillEllipse(g, headX - 1.0, headY + 2.4, 3.4, 1.6, pal.c2);

    // Broad tan grizzly muzzle (#b88862)
    const snoutX = Math.min(W - 3, headX + 7.2);
    api.fillPoly(g, [
      [headX + 1.8, headY - 1.8],
      [snoutX, headY - 0.8],
      [snoutX + 0.2, headY + 1.6],
      [snoutX - 1.2, headY + 2.8],
      [headX + 1.4, headY + 3.0],
    ], pal.muzzle);
    // Lower muzzle shadow & mouth line
    api.px(g, headX + 2.4, headY + 1.8, 4, 1, pal.muzzleShade);
    // Heavy dark grizzly nose
    api.px(g, snoutX - 1.4, headY - 0.9, 2, 2, pal.nose);

    // Eye + subtle warm catchlight
    if (pose.isDown) {
      api.px(g, headX + 1.4, headY - 0.6, 2, 1, pal.eye);
    } else {
      api.px(g, headX + 1.4, headY - 1.3, 2, 2, pal.eye);
      api.px(g, headX + 1.4, headY - 1.3, 1, 1, pal.eyeHi);
    }

    // --- NEAR ROUNDED FURRY EAR ---
    const earY = Math.max(pose.isDuck ? 27.5 : 17.0, headY - 3.8);
    api.fillEllipse(g, headX - 2.2, earY, 2.1, 2.0, pal.c1);
    api.px(g, headX - 2.6, earY - 1.2, 2, 1, pal.c0);
    api.px(g, headX - 2.0, earY - 0.2, 1, 1, pal.c3);
    return { bridleX: Math.round(headX + 2.0), bridleY: Math.round(headY + 2.2) };
  }

  function drawBearSaddle(g, api, sx, sy, midY, pitch) {
    // Rugged leather & cream shearling fur saddle pack!
    const slope = (pitch || 0) * 0.075;
    for (let dx = -7; dx <= 5; dx++) {
      const colX = sx + dx;
      const colY = Math.round(sy + dx * slope);
      api.px(g, colX, colY, 1, 6, '#bfa98a');
      api.px(g, colX, colY, 1, 2, '#e3d5bc');
      if (dx >= -5 && dx <= 3) {
        api.px(g, colX, colY, 1, 5, '#4f2d18');
        if (dx >= -4 && dx <= 2) api.px(g, colX, colY, 1, 1, '#78492a');
      }
    }
    // Rolled frontier leather pack / bedroll strapped behind the seat
    const packY = Math.round(sy - 1 - 7 * slope);
    api.px(g, sx - 8, packY, 3, 3, '#78492a');
    api.px(g, sx - 7, packY, 1, 3, '#c9a66b');
    // Sturdy belly cinch strap
    const girthH = Math.max(2, Math.round(midY + 5.4 - (sy + 5)));
    api.px(g, sx - 1, sy + 5, 2, girthH, '#29160b');
    api.px(g, sx - 1, sy + 5, 2, 1, '#c9a66b');
  }

  // =========================================================================
  // COMPOSITE FRAME BUILDER (PAINTER'S ORDER + SINGLE-PASS SILHOUETTE OUTLINE)
  // =========================================================================
  function renderMountFrame(species, pose) {
    const api = getCanvasApi();
    const cfg = SPECIES_CONFIG[species] || SPECIES_CONFIG.llama;
    const pal = cfg.pal;
    const { c, g } = api.makeCanvas(W, H);

    const stretch = pose.stretchX || 0;
    const pitch = pose.pitch || 0;
    const bobY = pose.isDown
      ? (species === 'bear' ? 7.4 : (species === 'wolf' ? 8.6 : 8.8))
      : (pose.bobY || 0);

    // Spine anchor coordinates (hip on left, shoulder on right)
    const hipX = cfg.baseHipX - stretch * 0.5;
    const shX = cfg.baseShX + stretch * 0.5;
    const hipY = cfg.baseTorsoY + bobY - pitch * 0.5;
    const shY = cfg.baseTorsoY + bobY + pitch * 0.5;
    const midX = (hipX + shX) * 0.5;
    const midY = (hipY + shY) * 0.5 + (pose.archY || 0);

    // Compute exact integer rider saddle coordinates
    const saddleX = Math.round(midX + cfg.saddleOffsetX + (pose.saddleDx || 0));
    let saddleY;
    if (pose.isDuck) {
      // Keep duckRun saddle strictly in 31..33 so ducking rider fits comfortably below y = 22
      saddleY = Math.max(31, Math.min(33, Math.round(midY + cfg.saddleTopOffset)));
    } else if (pose.isDown) {
      saddleY = Math.round(midY + cfg.saddleTopOffset);
    } else {
      saddleY = Math.round(midY + cfg.saddleTopOffset);
    }

    // Limb length slight compression during deep crouch or resting down pose
    const crouchScale = pose.isDown ? 0.78 : (pose.isDuck ? 0.86 : 1.0);
    const L1 = cfg.L1 * crouchScale;
    const L2 = cfg.L2 * crouchScale;
    const maxMidY = pose.isDown ? 44.0 : (pose.isDuck ? 43.4 : 43.0);

    const hipAttachX = hipX - 0.4;
    const hipAttachY = hipY + cfg.hipAttachDy;
    const shAttachX = shX + 0.6;
    const shAttachY = shY + cfg.shAttachDy;

    // 1. FAR-SIDE HIND LEG (deep shadow tone, behind torso)
    drawQuadrupedLeg(g, api, {
      rx: hipAttachX + 1.0,
      ry: hipAttachY + 0.4,
      fx: hipX + pose.fh.dx,
      fy: pose.fh.fy,
      pDx: pose.fh.pDx,
      pDy: pose.fh.pDy,
      L1, L2,
      bendDir: -1,
      r0: cfg.hindRadii[0],
      r1: cfg.hindRadii[1],
      r2: cfg.hindRadii[2],
      isNear: false,
      pal,
      species,
      maxMidY,
    });

    // 2. FAR-SIDE FORELEG (deep shadow tone, behind torso)
    drawQuadrupedLeg(g, api, {
      rx: shAttachX + 1.2,
      ry: shAttachY + 0.4,
      fx: shX + pose.ff.dx,
      fy: pose.ff.fy,
      pDx: pose.ff.pDx,
      pDy: pose.ff.pDy,
      L1, L2,
      bendDir: 1,
      r0: cfg.foreRadii[0],
      r1: cfg.foreRadii[1],
      r2: cfg.foreRadii[2],
      isNear: false,
      pal,
      species,
      maxMidY,
    });

    // 3. TAIL (behind rump)
    if (species === 'llama') drawLlamaTail(g, api, hipX, hipY, pose, pal);
    else if (species === 'horse') drawHorseTail(g, api, hipX, hipY, pose, pal);
    else if (species === 'wolf') drawWolfTail(g, api, hipX, hipY, pose, pal);
    else drawBearTail(g, api, hipX, hipY, pose, pal);

    // 4. TORSO / BARREL (with 4-tone shading & tactile dithered flank)
    if (species === 'llama') drawLlamaTorso(g, api, hipX, hipY, shX, shY, pose, pal);
    else if (species === 'horse') drawHorseTorso(g, api, hipX, hipY, shX, shY, pose, pal);
    else if (species === 'wolf') drawWolfTorso(g, api, hipX, hipY, shX, shY, pose, pal);
    else drawBearTorso(g, api, hipX, hipY, shX, shY, pose, pal);

    // 5. NECK, HEAD, EARS, MUZZLE, EYE, MANE/RUFF
    let bridleAnchor;
    if (species === 'llama') bridleAnchor = drawLlamaHeadNeck(g, api, shX, shY, pose, pal);
    else if (species === 'horse') bridleAnchor = drawHorseHeadNeck(g, api, shX, shY, pose, pal);
    else if (species === 'wolf') bridleAnchor = drawWolfHeadNeck(g, api, shX, shY, pose, pal);
    else bridleAnchor = drawBearHeadNeck(g, api, shX, shY, pose, pal);

    // 6. SADDLE / BLANKET / HARNESS (drawn over spine & girth before near legs)
    if (species === 'llama') drawLlamaSaddle(g, api, saddleX, saddleY, midY, pitch);
    else if (species === 'horse') drawHorseSaddle(g, api, saddleX, saddleY, midY, pitch);
    else if (species === 'wolf') drawWolfSaddle(g, api, saddleX, saddleY, shX, shY, midY, pitch);
    else drawBearSaddle(g, api, saddleX, saddleY, midY, pitch);

    // Subtle hip & shoulder articulation crease shadows on torso before near legs
    api.fillEllipse(g, hipAttachX - 0.5, hipAttachY + 0.6, cfg.hindRadii[0] * 0.9, cfg.hindRadii[0] * 0.7, pal.c2);
    api.fillEllipse(g, shAttachX - 0.4, shAttachY + 0.6, cfg.foreRadii[0] * 0.9, cfg.foreRadii[0] * 0.7, pal.c2);

    // 7. NEAR-SIDE HIND LEG (lit/mid tones, overlapping haunch cleanly)
    drawQuadrupedLeg(g, api, {
      rx: hipAttachX,
      ry: hipAttachY,
      fx: hipX + pose.nh.dx,
      fy: pose.nh.fy,
      pDx: pose.nh.pDx,
      pDy: pose.nh.pDy,
      L1, L2,
      bendDir: -1,
      r0: cfg.hindRadii[0],
      r1: cfg.hindRadii[1],
      r2: cfg.hindRadii[2],
      isNear: true,
      whiteSock: species === 'horse',
      pal,
      species,
      maxMidY,
    });

    // 8. NEAR-SIDE FORELEG (lit/mid tones, overlapping shoulder cleanly)
    drawQuadrupedLeg(g, api, {
      rx: shAttachX,
      ry: shAttachY,
      fx: shX + pose.nf.dx,
      fy: pose.nf.fy,
      pDx: pose.nf.pDx,
      pDy: pose.nf.pDy,
      L1, L2,
      bendDir: 1,
      r0: cfg.foreRadii[0],
      r1: cfg.foreRadii[1],
      r2: cfg.foreRadii[2],
      isNear: true,
      whiteSock: false,
      pal,
      species,
      maxMidY,
    });

    // 9. SINGLE-PASS CRISP OUTER SILHOUETTE OUTLINE (zero interior double-lines!)
    api.applyOutline(c, OUTLINE);

    return {
      canvas: c,
      saddleX,
      saddleY,
      bridleX: bridleAnchor ? bridleAnchor.bridleX : Math.round(shX + 10),
      bridleY: bridleAnchor ? bridleAnchor.bridleY : Math.round(shY - 6),
      tilt: typeof pose.tilt === 'number' ? pose.tilt : 0,
    };
  }

  // =========================================================================
  // PUBLIC API
  // =========================================================================
  function buildMountFrames(mountId) {
    const id = SPECIES_CONFIG[mountId] ? mountId : 'llama';
    return {
      run: RUN_POSES.map((pose) => renderMountFrame(id, pose)),
      duckRun: DUCK_POSES.map((pose) => renderMountFrame(id, pose)),
      takeoff: renderMountFrame(id, TAKEOFF_POSE),
      apex: renderMountFrame(id, APEX_POSE),
      fall: renderMountFrame(id, FALL_POSE),
      down: renderMountFrame(id, DOWN_POSE),
    };
  }

  global.HappyLlamaMountSprites = {
    buildMountFrames,
  };
})(window);
