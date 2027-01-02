/**
 * Modular Rider, Weapons & Trail-Gear Cosmetic Pixel-Art Engine for Happy Llama
 * (100% Natural Wilderness Edition — 56x48 Mount+Rider Compositor).
 *
 * Exposes `window.HappyLlamaRiderSprites`:
 *   - compositeRiderOntoMount(mountFrameObj, mountId, pose, phaseIdx)
 *   - buildWeapons()
 *   - renderCosmeticSprite(item)
 *
 * Depends on `window.HappyLlamaCanvas` (sprites-shared.js).
 */
(function (global) {
  'use strict';

  function H() {
    return global.HappyLlamaCanvas;
  }

  // =========================================================================
  // SMALL PIXEL & COLOR HELPERS
  // =========================================================================
  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function shadeHex(hex, factor) {
    const h = (hex || '#c9895e').replace('#', '');
    const r = clamp(Math.round((parseInt(h.slice(0, 2), 16) || 128) * factor), 0, 255);
    const g = clamp(Math.round((parseInt(h.slice(2, 4), 16) || 128) * factor), 0, 255);
    const b = clamp(Math.round((parseInt(h.slice(4, 6), 16) || 128) * factor), 0, 255);
    return (
      '#' +
      r.toString(16).padStart(2, '0') +
      g.toString(16).padStart(2, '0') +
      b.toString(16).padStart(2, '0')
    );
  }

  /**
   * Draws a razor-crisp 1px line (with optional gentle parabolic sag for reins/cords).
   */
  function drawThinLine(g, x0, y0, x1, y1, color, sag) {
    g.fillStyle = color;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const steps = Math.max(Math.abs(Math.round(dx)), Math.abs(Math.round(dy)), 1);
    const s = sag || 0;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const curve = 4 * t * (1 - t) * s;
      g.fillRect(Math.round(x0 + dx * t), Math.round(y0 + dy * t + curve), 1, 1);
    }
  }

  /**
   * Transforms local (lx, ly) points around (cx, cy) by angle theta (radians).
   */
  function rotPts(pts, cx, cy, theta) {
    const cs = Math.cos(theta);
    const sn = Math.sin(theta);
    const out = new Array(pts.length);
    for (let i = 0; i < pts.length; i++) {
      const x = pts[i][0];
      const y = pts[i][1];
      out[i] = [cx + x * cs - y * sn, cy + x * sn + y * cs];
    }
    return out;
  }

  function rotPt(x, y, cx, cy, theta) {
    const cs = Math.cos(theta);
    const sn = Math.sin(theta);
    return [cx + x * cs - y * sn, cy + x * sn + y * cs];
  }

  // =========================================================================
  // 4 FOLKLORIC RIDER PALETTES
  // =========================================================================
  const RIDER_PALETTES = {
    llama: {
      // Highland Scout (Andean woven poncho, warm bronze skin, eagle feather)
      skinHi: '#e0a579',
      skin: '#c9895e',
      skinShd: '#a36843',
      hair: '#1d151c',
      hairHi: '#3d2c3a',
      poncho: '#c92a42',
      ponchoHi: '#e3485f',
      ponchoShd: '#8f192b',
      gold: '#ebb438',
      goldHi: '#ffdf80',
      teal: '#289c96',
      pant: '#34364a',
      pantHi: '#4e5270',
      boot: '#6e4327',
      bootHi: '#9c663e',
      bootTrim: '#ebe0c9',
      sleeve: '#b8253b',
      sleeveShd: '#871829',
    },
    horse: {
      // Frontier Cowboy (Stetson hat, tan shirt, dark leather vest, red bandana, denim)
      skinHi: '#f0be97',
      skin: '#dba279',
      skinShd: '#b07851',
      hair: '#3b2416',
      hatHi: '#b8743d',
      hat: '#8c5228',
      hatShd: '#5c3316',
      hatBand: '#e6b84c',
      shirtHi: '#edd0a8',
      shirt: '#d6b488',
      shirtShd: '#ab885e',
      vestHi: '#6e4128',
      vest: '#4d2c1b',
      vestShd: '#331c10',
      bandanaHi: '#ff5263',
      bandana: '#cf2436',
      bandanaShd: '#8a1422',
      denimHi: '#4b70a3',
      denim: '#314d75',
      denimShd: '#203452',
      bootHi: '#94562e',
      boot: '#6b3a1c',
      bootShd: '#452410',
      brass: '#e6b84c',
    },
    wolf: {
      // Woodland Archer (Indigo hunting tunic, gold sash, bamboo quiver, white headband)
      skinHi: '#f5d1b3',
      skin: '#e3b896',
      skinShd: '#ba8b68',
      hair: '#1c1829',
      hairHi: '#393252',
      tunicHi: '#455e96',
      tunic: '#2b3d6b',
      tunicShd: '#1b284a',
      sashHi: '#ffec99',
      sash: '#e3b03b',
      sashShd: '#a87b1e',
      quiver: '#7d542d',
      quiverHi: '#a67646',
      quiverShd: '#4f3319',
      clothHi: '#fffef7',
      cloth: '#ede6d8',
      clothShd: '#c2b9a7',
      pant: '#24314f',
      pantHi: '#3a4d78',
      boot: '#523421',
      bootHi: '#7a5035',
      bowWood: '#6e4020',
      bowHi: '#9c6236',
    },
    bear: {
      // Northern Tracker (Heavy timber-brown fur parka, cream wolf-fur hood/cuffs, bone clasp)
      skinHi: '#ebbca0',
      skin: '#d6a382',
      skinShd: '#a87657',
      parkaHi: '#7d5d4b',
      parka: '#5e4436',
      parkaShd: '#3d2a20',
      furHi: '#fffdf7',
      fur: '#efe5cf',
      furShd: '#c4b69b',
      boneHi: '#fffef7',
      bone: '#e6dcc5',
      boneShd: '#ab9e85',
      pant: '#423026',
      pantHi: '#5e4638',
      boot: '#4d3324',
      bootHi: '#704d39',
      strap: '#3b2417',
    },
  };

  // =========================================================================
  // MINI HELD WEAPON RENDERERS (drawn inside rider hand during riding & windup)
  // =========================================================================
  function drawHeldSpear(g, hx, hy, angle) {
    const { drawLimb, fillPoly, px } = H();
    const cs = Math.cos(angle);
    const sn = Math.sin(angle);
    const tx = hx - cs * 8;
    const ty = hy - sn * 8;
    const tipBaseX = hx + cs * 8;
    const tipBaseY = hy + sn * 8;
    const tipX = hx + cs * 13;
    const tipY = hy + sn * 13;
    const nx = -sn;
    const ny = cs;

    // Tail feathers (crimson + ochre gold)
    fillPoly(g, [
      [tx - cs * 2 + nx * 0.5, ty - sn * 2 + ny * 0.5],
      [tx + cs * 1.5 + nx * 2.2, ty + sn * 1.5 + ny * 2.2],
      [tx + cs * 2.5 + nx * 0.5, ty + sn * 2.5 + ny * 0.5],
    ], '#c92a42');
    fillPoly(g, [
      [tx - cs * 2 - nx * 0.5, ty - sn * 2 - ny * 0.5],
      [tx + cs * 1.5 - nx * 2.1, ty + sn * 1.5 - ny * 2.1],
      [tx + cs * 2.5 - nx * 0.5, ty + sn * 2.5 - ny * 0.5],
    ], '#ebb438');

    // Ash-wood shaft
    drawLimb(g, tx, ty, tipBaseX, tipBaseY, 0.85, 0.85, '#9e6c3c');
    drawLimb(g, tx + nx * 0.4, ty + ny * 0.4, tipBaseX + nx * 0.4, tipBaseY + ny * 0.4, 0.45, 0.45, '#d1a066');

    // Rawhide wrap
    px(g, tipBaseX - 0.5, tipBaseY - 0.5, 2, 2, '#542f1c');

    // Knapped pale-flint spearhead
    fillPoly(g, [
      [tipBaseX + nx * 1.8, tipBaseY + ny * 1.8],
      [tipX, tipY],
      [tipBaseX - nx * 1.8, tipBaseY - ny * 1.8],
      [tipBaseX - cs * 0.8, tipBaseY - sn * 0.8],
    ], '#d4cec0');
    fillPoly(g, [
      [tipBaseX + nx * 1.2, tipBaseY + ny * 1.2],
      [tipX, tipY],
      [tipBaseX, tipBaseY],
    ], '#fffef7');
  }

  function drawHeldHatchet(g, hx, hy, angle) {
    const { drawLimb, fillPoly } = H();
    // Handle extends from hand along angle - PI/2
    const cs = Math.cos(angle);
    const sn = Math.sin(angle);
    const buttX = hx - cs * 2;
    const buttY = hy - sn * 2;
    const headX = hx + cs * 5.8;
    const headY = hy + sn * 5.8;
    const nx = -sn;
    const ny = cs;

    // Hickory handle
    drawLimb(g, buttX, buttY, headX, headY, 0.85, 0.8, '#9c6434');
    drawLimb(g, buttX, buttY, headX, headY, 0.4, 0.4, '#c98e53');

    // Forged dark-iron tomahawk head
    fillPoly(g, [
      [headX - cs * 1.2 - nx * 1.5, headY - sn * 1.2 - ny * 1.5],
      [headX + cs * 0.8 - nx * 1.4, headY + sn * 0.8 - ny * 1.4],
      [headX + cs * 1.2 + nx * 3.8, headY + sn * 1.2 + ny * 3.8],
      [headX - cs * 2.4 + nx * 3.4, headY - sn * 2.4 + ny * 3.4],
      [headX - cs * 1.5 + nx * 0.6, headY - sn * 1.5 + ny * 0.6],
    ], '#4a5461');

    // Razor steel cutting edge
    drawLimb(
      g,
      headX + cs * 1.1 + nx * 3.6,
      headY + sn * 1.1 + ny * 3.6,
      headX - cs * 2.3 + nx * 3.2,
      headY - sn * 2.3 + ny * 3.2,
      0.65,
      0.65,
      '#eef6ff'
    );
  }

  function drawHeldHarpoon(g, hx, hy, angle) {
    const { drawLimb, fillPoly, px } = H();
    const cs = Math.cos(angle);
    const sn = Math.sin(angle);
    const tx = hx - cs * 8.5;
    const ty = hy - sn * 8.5;
    const neckX = hx + cs * 7.5;
    const neckY = hy + sn * 7.5;
    const tipX = hx + cs * 13.5;
    const tipY = hy + sn * 13.5;
    const nx = -sn;
    const ny = cs;

    // Rawhide cord wrap at tail
    drawLimb(g, tx, ty, tx + cs * 2.5, ty + sn * 2.5, 1.0, 1.0, '#6e4226');
    // Carved ivory/bone shaft
    drawLimb(g, tx + cs * 1.5, ty + sn * 1.5, neckX, neckY, 0.95, 0.95, '#d4c8b0');
    drawLimb(g, tx + cs * 1.5 + nx * 0.35, ty + sn * 1.5 + ny * 0.35, neckX + nx * 0.35, neckY + ny * 0.35, 0.45, 0.45, '#fffdf7');

    // Rawhide lashing
    px(g, neckX - 0.5, neckY - 0.5, 2, 2, '#5c331c');

    // Twin wicked flint barbs + point
    fillPoly(g, [
      [neckX - cs * 1.0 + nx * 2.5, neckY - sn * 1.0 + ny * 2.5],
      [tipX, tipY],
      [neckX - cs * 1.0 - nx * 2.5, neckY - sn * 1.0 - ny * 2.5],
      [neckX + cs * 1.4, neckY + sn * 1.4],
    ], '#9aa5ad');
    fillPoly(g, [
      [neckX + cs * 0.2 + nx * 1.7, neckY + sn * 0.2 + ny * 1.7],
      [tipX, tipY],
      [neckX + cs * 1.4, neckY + sn * 1.4],
    ], '#f5f8fa');
  }

  function drawCurvedBow(g, bx, by, tiltAngle, pal) {
    const { drawLimb } = H();
    // Recurve wooden bow centered at hand (bx, by)
    const pTop = rotPt(-2.2, -6.2, bx, by, tiltAngle);
    const pUpMid = rotPt(0.9, -3.2, bx, by, tiltAngle);
    const pGrip = rotPt(0.3, 0, bx, by, tiltAngle);
    const pLoMid = rotPt(0.9, 3.2, bx, by, tiltAngle);
    const pBot = rotPt(-2.2, 6.2, bx, by, tiltAngle);

    drawLimb(g, pTop[0], pTop[1], pUpMid[0], pUpMid[1], 0.65, 0.85, pal.bowWood);
    drawLimb(g, pUpMid[0], pUpMid[1], pGrip[0], pGrip[1], 0.85, 0.9, pal.bowHi);
    drawLimb(g, pGrip[0], pGrip[1], pLoMid[0], pLoMid[1], 0.9, 0.85, pal.bowWood);
    drawLimb(g, pLoMid[0], pLoMid[1], pBot[0], pBot[1], 0.85, 0.65, pal.bowWood);

    return { top: pTop, bot: pBot, grip: pGrip };
  }

  // =========================================================================
  // 1. RIDER + MOUNT COMPOSITOR (56 x 48)
  // =========================================================================
  function compositeRiderOntoMount(mountFrameObj, mountId, pose, phaseIdx) {
    if (!mountFrameObj || !mountFrameObj.canvas) return null;
    const { makeCanvas, cloneCanvas, px, fillEllipse, fillPoly, drawLimb, ditherRect, applyOutline } = H();

    const mId = (mountId === 'horse' || mountId === 'wolf' || mountId === 'bear') ? mountId : 'llama';
    const pal = RIDER_PALETTES[mId];
    const pMode = pose || 'ride';
    const phase = ((phaseIdx | 0) % 8 + 8) % 8;
    const ang = (phase / 8) * Math.PI * 2;
    const w1 = Math.sin(ang);
    const w2 = Math.sin(ang - 1.15);
    const w3 = Math.cos(ang);

    const isDuck = pMode === 'duck';
    const isJump = pMode === 'jump';
    const isWindup = pMode === 'throwWindup';
    const isRelease = pMode === 'throwRelease';
    const isDown = pMode === 'down';

    const { c: outC, g: outG } = cloneCanvas(mountFrameObj.canvas);
    const W = outC.width;
    const Hh = outC.height;
    const { c: riderC, g } = makeCanvas(W, Hh);

    const sx = Math.round(mountFrameObj.saddleX != null ? mountFrameObj.saddleX : 23);
    const sy = Math.round(mountFrameObj.saddleY != null ? mountFrameObj.saddleY : 25);
    const rawTilt = mountFrameObj.tilt || 0;
    const tiltShift = clamp(rawTilt * 5, -2.0, 2.0);

    // Subtle stride cushion bounce when upright
    const rideBob = (pMode === 'ride') ? (w1 * 0.45) : 0;

    // Key anatomical landmarks
    const hipX = sx;
    const hipY = sy + rideBob * 0.4;

    let shX, shY, headX, headY;
    if (isDuck) {
      shX = sx + 4.8;
      shY = Math.max(26.8, sy - 3.2);
      headX = shX + 4.3;
      headY = Math.max(25.8, sy - 4.8);
    } else if (isDown) {
      shX = sx + 3.5;
      shY = Math.max(28, sy - 2.5);
      headX = shX + 4.0;
      headY = Math.max(27, sy - 4.0);
    } else if (isWindup) {
      shX = sx - 1.2 + tiltShift * 0.3;
      shY = sy - 7.5;
      headX = shX + 0.8;
      headY = shY - 5.0;
    } else if (isRelease) {
      shX = sx + 3.0 + tiltShift * 0.3;
      shY = sy - 6.6;
      headX = shX + 1.8;
      headY = shY - 4.6;
    } else if (isJump) {
      shX = sx + 2.0 + tiltShift * 0.3;
      shY = sy - 7.8;
      headX = shX + 1.4;
      headY = shY - 4.8;
    } else {
      shX = sx + 0.8 + tiltShift * 0.35;
      shY = sy - 7.4 + rideBob;
      headX = shX + 1.0;
      headY = shY - 5.0;
    }

    // Clamp upright head so tall feathers/hats never clip top of 56x48 canvas
    if (!isDuck && !isDown) {
      headY = Math.max(9.5, headY);
      shY = Math.max(14.5, shY);
    }

    // Bridle anchor for visible reins (connect directly to mount's actual jaw/bridle!)
    const bridleX = mountFrameObj.bridleX != null ? Math.round(mountFrameObj.bridleX) : (sx + (isDuck ? 12 : 10));
    const bridleY = mountFrameObj.bridleY != null ? Math.round(mountFrameObj.bridleY) : (sy + (isDuck ? 0 : -2));

    // Off-hand / Rein-hand landmark
    let offHandX, offHandY;
    if (isDuck) {
      offHandX = shX + 4.6;
      offHandY = shY + 2.2;
    } else if (mId === 'wolf' && (isWindup || isRelease)) {
      offHandX = shX + 8.0;
      offHandY = shY + 0.6;
    } else if (isWindup) {
      offHandX = shX + 5.8;
      offHandY = shY + 1.4;
    } else if (isRelease) {
      offHandX = shX + 4.6;
      offHandY = shY + 2.6;
    } else {
      offHandX = shX + 5.8;
      offHandY = shY + 1.8;
    }

    // =====================================================================
    // LAYER A: FAR / OFF-HAND ARM (reins + Woodland Archer's curved bow)
    // =====================================================================
    const farShX = shX + 1.6;
    const farShY = shY + 1.2;
    const farSleeveCol =
      mId === 'llama' ? pal.sleeveShd :
      mId === 'horse' ? pal.shirtShd :
      mId === 'wolf' ? pal.tunicShd : pal.parkaShd;

    drawLimb(g, farShX, farShY, offHandX, offHandY, 1.35, 1.0, farSleeveCol);
    if (mId === 'bear') {
      fillEllipse(g, offHandX - 0.8, offHandY, 1.25, 1.25, pal.furShd);
    }
    fillEllipse(g, offHandX, offHandY, 1.05, 1.0, pal.skinShd);

    let bowGeom = null;
    if (mId === 'wolf') {
      const bowTilt = isDuck ? 0.45 : (isWindup ? 0.05 : (isRelease ? 0.14 : 0.22));
      bowGeom = drawCurvedBow(g, offHandX + 1.2, offHandY - (isDuck ? 0.5 : 0.8), bowTilt, pal);
    }

    // =====================================================================
    // LAYER B: BACK GEAR & FLUTTERING TRAILING CLOTH (phaseIdx secondary motion!)
    // =====================================================================
    const windStrength = isDuck ? 1.55 : (isJump ? 1.25 : 1.0);
    const flutterY1 = w1 * 1.3 * windStrength;
    const flutterY2 = w2 * 1.7 * windStrength;

    if (mId === 'llama') {
      // Fluttering back hem of the Andean woven poncho!
      const hemAnchorX = isDuck ? (hipX - 1.5) : (hipX - 2.8);
      const hemAnchorY = isDuck ? (hipY - 1.5) : (hipY - 1.0);
      const tailLen = isDuck ? 8.5 : 6.2;
      fillPoly(g, [
        [shX - 2.5, shY + 1.5],
        [hemAnchorX, hemAnchorY + 1.5],
        [hemAnchorX - tailLen, hemAnchorY + 0.5 + flutterY2],
        [hemAnchorX - tailLen * 0.65, shY + 2.0 + flutterY1],
      ], pal.ponchoShd);
      fillPoly(g, [
        [shX - 2.2, shY + 1.5],
        [hemAnchorX - 0.5, hemAnchorY + 0.6],
        [hemAnchorX - tailLen + 1.0, hemAnchorY - 0.2 + flutterY2],
        [hemAnchorX - tailLen * 0.55, shY + 2.0 + flutterY1],
      ], pal.poncho);
      // Ochre gold band stripe along fluttering poncho hem
      drawLimb(
        g,
        hemAnchorX - 1.2,
        hemAnchorY + 0.4,
        hemAnchorX - tailLen + 1.2,
        hemAnchorY + 0.1 + flutterY2,
        0.55,
        0.55,
        pal.gold
      );
      // Flowing dark braided hair behind shoulder
      drawLimb(
        g,
        headX - 2.2,
        headY + 1.0,
        headX - 5.2 - (isDuck ? 1.5 : 0),
        headY + (isDuck ? 1.0 : 3.2) + w2 * 0.9,
        1.0,
        0.7,
        pal.hair
      );
    } else if (mId === 'horse') {
      // Fluttering red neckerchief bandana tails streaming behind collar!
      const nkX = shX - 1.8;
      const nkY = shY - 0.2;
      const tailL = isDuck ? 8.5 : 6.5;
      drawLimb(g, nkX, nkY, nkX - tailL * 0.55, nkY + 0.8 + flutterY1 * 0.7, 1.05, 0.85, pal.bandana);
      drawLimb(g, nkX - tailL * 0.5, nkY + 0.7 + flutterY1 * 0.7, nkX - tailL, nkY + 0.2 + flutterY2, 0.85, 0.5, pal.bandanaHi);
      // Second shorter bandana tail
      drawLimb(g, nkX, nkY + 1.0, nkX - tailL * 0.72, nkY + 2.2 + flutterY1 * 0.8, 0.8, 0.45, pal.bandanaShd);
    } else if (mId === 'wolf') {
      // Diagonal bamboo arrow quiver strapped across back + crisp white fletchings!
      const qTopX = isDuck ? (shX - 5.5) : (shX - 4.8);
      const qTopY = isDuck ? (shY - 2.0) : (shY - 2.8);
      const qBotX = hipX - 2.2;
      const qBotY = hipY + 0.4;
      drawLimb(g, qTopX, qTopY, qBotX, qBotY, 1.65, 1.35, pal.quiver);
      drawLimb(g, qTopX + 0.5, qTopY - 0.3, qBotX + 0.5, qBotY - 0.3, 0.65, 0.55, pal.quiverHi);
      // Crisp white goose-feather arrow fletchings peeking out of quiver!
      px(g, qTopX - 2.2, qTopY - 2.2, 2, 2, pal.clothHi);
      px(g, qTopX - 0.4, qTopY - 2.8, 2, 2, pal.clothHi);
      px(g, qTopX + 0.8, qTopY - 1.6, 2, 1, pal.cloth);
      // Fluttering gold waist sash tail
      drawLimb(
        g,
        hipX - 2.0,
        hipY - 0.5,
        hipX - 6.8 - (isDuck ? 1.8 : 0),
        hipY + 0.6 + flutterY2 * 0.9,
        0.9,
        0.55,
        pal.sash
      );
      // Flowing white headband ribbon tails streaming behind head!
      const hbX = headX - 2.6;
      const hbY = headY - 1.0;
      const hbLen = isDuck ? 9.5 : 7.5;
      drawLimb(g, hbX, hbY, hbX - hbLen * 0.5, hbY - 0.2 + flutterY1 * 0.6, 0.85, 0.7, pal.clothHi);
      drawLimb(g, hbX - hbLen * 0.45, hbY - 0.2 + flutterY1 * 0.6, hbX - hbLen, hbY + 0.3 + flutterY2, 0.7, 0.45, pal.cloth);
      drawLimb(g, hbX, hbY + 0.9, hbX - hbLen * 0.75, hbY + 1.9 + flutterY1 * 0.85, 0.65, 0.4, pal.clothShd);
    } else if (mId === 'bear') {
      // Heavy parka back hem + rawhide tassel fluttering gently
      const hemX = hipX - 2.5;
      const hemY = hipY - 0.5;
      fillPoly(g, [
        [shX - 2.5, shY + 1.5],
        [hemX + 0.5, hemY + 2.0],
        [hemX - 4.8 - (isDuck ? 2.0 : 0), hemY + 1.5 + flutterY2 * 0.7],
        [hemX - 3.6, shY + 2.5 + flutterY1 * 0.5],
      ], pal.parkaShd);
      // Cream wolf-fur lower hem trim on trailing parka flap
      drawLimb(
        g,
        hemX,
        hemY + 1.8,
        hemX - 4.6 - (isDuck ? 1.8 : 0),
        hemY + 1.4 + flutterY2 * 0.7,
        0.95,
        0.85,
        pal.furShd
      );
    }

    // =====================================================================
    // LAYER C: SEATED LEG, KNEE, RIDING BOOT & LEATHER STIRRUP
    // (Natural flank seating: saddleX - 2 .. saddleX + 2, saddleY .. saddleY + 9)
    // =====================================================================
    const lowLeg = isDuck || isDown;
    const thighX = hipX - 0.6;
    const thighY = hipY + 0.2;
    const kneeX = hipX + (lowLeg ? 2.2 : 2.0);
    const kneeY = hipY + (lowLeg ? 2.0 : 3.0);
    const ankleX = hipX + (lowLeg ? 0.0 : -0.2);
    const ankleY = hipY + (lowLeg ? 5.2 : 6.8);
    const bootY = hipY + (lowLeg ? 6.5 : 8.4);

    // Leather stirrup strap hanging from saddle down to boot arch
    drawLimb(g, hipX + 0.3, hipY + 0.6, ankleX + 0.6, bootY - 0.2, 0.55, 0.55, '#3b2214');

    // Pant / Leg colors per rider
    const legMain = mId === 'horse' ? pal.denim : pal.pant;
    const legHi = mId === 'horse' ? pal.denimHi : pal.pantHi;

    // Bent thigh & lower leg
    drawLimb(g, thighX, thighY, kneeX, kneeY, 1.85, 1.45, legMain);
    drawLimb(g, thighX + 0.4, thighY - 0.3, kneeX + 0.3, kneeY - 0.3, 0.7, 0.6, legHi);
    drawLimb(g, kneeX, kneeY, ankleX, ankleY, 1.35, 1.05, legMain);

    // Riding Boot (heel back, toe pointed naturally forward into stirrup)
    drawLimb(g, ankleX, ankleY - 0.5, ankleX, bootY, 1.25, 1.15, pal.boot);
    fillPoly(g, [
      [ankleX - 1.2, bootY - 0.8],
      [ankleX + 1.0, bootY - 1.0],
      [ankleX + 2.6, bootY + 0.1],
      [ankleX + 2.2, bootY + 1.0],
      [ankleX - 1.4, bootY + 1.0],
    ], pal.boot);
    // Boot toe highlight
    px(g, ankleX + 0.6, bootY - 0.6, 2, 1, pal.bootHi);

    // Rider-specific boot cuff / spur detail
    if (mId === 'llama') {
      px(g, ankleX - 1, ankleY - 1, 3, 1, pal.bootTrim);
    } else if (mId === 'horse') {
      px(g, ankleX - 1.6, bootY + 0.1, 1, 1, pal.brass); // Brass cowboy spur glint!
    } else if (mId === 'wolf') {
      px(g, ankleX - 0.6, ankleY - 0.6, 2, 1, pal.quiverHi); // Shin boot wrap
    } else if (mId === 'bear') {
      // Fluffy cream fur boot cuff!
      fillEllipse(g, ankleX + 0.1, ankleY - 0.5, 1.7, 1.1, pal.fur);
      px(g, ankleX - 0.6, ankleY - 1.0, 2, 1, pal.furHi);
    }

    // Iron/brass stirrup loop cradling the boot instep
    px(g, ankleX + 0.5, bootY + 0.6, 2, 1, mId === 'horse' ? pal.brass : '#8d96a0');

    // =====================================================================
    // LAYER D: TORSO & RESPECTFUL FOLKLORIC GARMENTS
    // =====================================================================
    if (mId === 'llama') {
      // Highland Scout: Draped Andean woven poncho (crimson, ochre gold band, teal diamond motif)
      fillPoly(g, [
        [shX - 3.2, shY + 0.2],
        [shX + 3.0, shY + 0.4],
        [hipX + 3.6, hipY + 1.2],
        [hipX - 3.6, hipY + 1.5],
      ], pal.poncho);
      // Upper shoulder sunlight highlight
      drawLimb(g, shX - 2.2, shY + 0.4, shX + 2.4, shY + 0.6, 1.1, 1.0, pal.ponchoHi);
      // Lower shadow fold
      drawLimb(g, hipX - 3.0, hipY + 1.2, hipX + 2.8, hipY + 0.9, 0.7, 0.7, pal.ponchoShd);
      // Ochre gold horizontal woven stripe across poncho
      const bandY = (shY + hipY) * 0.5 + 1.0;
      const bandX0 = (shX + hipX) * 0.5 - 3.0;
      const bandX1 = (shX + hipX) * 0.5 + 3.2;
      drawLimb(g, bandX0, bandY, bandX1, bandY - (isDuck ? 0.5 : 0), 0.85, 0.85, pal.gold);
      // Turquoise geometric Andean step/diamond accents
      const midX = Math.round((shX + hipX) * 0.5);
      const midY = Math.round(shY + (hipY - shY) * 0.38);
      px(g, midX - 2, midY, 1, 1, pal.teal);
      px(g, midX, midY - 1, 2, 1, pal.teal);
      px(g, midX + 2, midY, 1, 1, pal.teal);
      px(g, midX, bandY, 1, 1, pal.goldHi);
    } else if (mId === 'horse') {
      // Frontier Cowboy: Tan trail shirt + open dark leather vest + red neckerchief + belt buckle
      drawLimb(g, hipX, hipY, shX, shY, 2.7, 2.9, pal.shirt);
      // Leather vest panels
      fillPoly(g, [
        [shX - 2.8, shY + 0.2],
        [shX + 2.6, shY + 0.4],
        [hipX + 2.3, hipY - 0.4],
        [hipX - 2.8, hipY - 0.2],
      ], pal.vest);
      // Vest shoulder highlight & tan shirt center peek
      drawLimb(g, shX - 1.8, shY + 0.4, shX + 1.5, shY + 0.5, 0.75, 0.75, pal.vestHi);
      drawLimb(g, shX + 1.4, shY + 1.2, hipX + 1.5, hipY - 0.6, 0.7, 0.6, pal.shirtHi);
      // Red neckerchief collar at throat
      fillPoly(g, [
        [shX - 2.2, shY - 0.6],
        [shX + 2.8, shY - 0.2],
        [shX + 1.8, shY + 1.8],
        [shX - 1.4, shY + 1.2],
      ], pal.bandana);
      px(g, shX + 1.2, shY + 0.2, 2, 1, pal.bandanaHi);
      // Leather waist belt + brass buckle
      drawLimb(g, hipX - 2.6, hipY - 0.3, hipX + 2.6, hipY - 0.3, 0.7, 0.7, pal.vestShd);
      px(g, hipX + 0.8, hipY - 0.8, 2, 2, pal.brass);
    } else if (mId === 'wolf') {
      // Woodland Archer: Deep indigo layered hunting tunic + gold waist sash + quiver chest strap
      drawLimb(g, hipX, hipY + 0.5, shX, shY, 2.7, 2.85, pal.tunic);
      // Layered diagonal overlap highlight
      fillPoly(g, [
        [shX - 1.5, shY - 0.4],
        [shX + 2.6, shY + 0.2],
        [hipX + 2.2, hipY - 1.0],
        [hipX - 0.4, hipY - 1.0],
      ], pal.tunicHi);
      // Diagonal leather quiver strap across chest
      drawLimb(g, shX - 2.2, shY + 0.2, hipX + 2.0, hipY - 1.2, 0.55, 0.55, pal.quiver);
      // Gold waist sash
      drawLimb(g, hipX - 2.8, hipY - 0.5, hipX + 2.7, hipY - 0.6, 1.0, 1.0, pal.sash);
      px(g, hipX, hipY - 1.0, 2, 1, pal.sashHi);
      // Tunic skirt hem below sash
      drawLimb(g, hipX - 2.5, hipY + 0.8, hipX + 2.4, hipY + 0.7, 0.85, 0.85, pal.tunicShd);
    } else {
      // Northern Tracker: Heavy timber-brown fur parka + fluffy cream wolf-fur trim + carved bone clasp
      drawLimb(g, hipX, hipY + 0.4, shX, shY, 3.3, 3.4, pal.parka);
      drawLimb(g, shX - 1.2, shY + 0.4, hipX + 1.2, hipY - 0.8, 1.5, 1.4, pal.parkaHi);
      ditherRect(g, Math.min(shX, hipX) - 2, Math.min(shY, hipY), 5, 5, pal.parkaShd, 0);
      // Fluffy cream wolf-fur hem along waist/hip
      drawLimb(g, hipX - 3.0, hipY + 0.9, hipX + 3.0, hipY + 0.6, 1.15, 1.1, pal.fur);
      px(g, hipX - 1, hipY + 0.2, 3, 1, pal.furHi);
      // Thick cream wolf-fur collar ruff at shoulders
      fillEllipse(g, shX + 0.3, shY - 0.3, 3.4, 1.5, pal.fur);
      px(g, shX - 1, shY - 1.2, 3, 1, pal.furHi);
      // Rawhide diagonal chest strap & carved bone shoulder clasp!
      drawLimb(g, shX - 2.2, shY + 1.0, hipX + 2.0, hipY - 0.6, 0.55, 0.55, pal.strap);
      fillEllipse(g, shX + 1.2, shY + 1.3, 1.2, 0.85, pal.bone);
      px(g, shX + 1.0, shY + 0.9, 1, 1, pal.boneHi);
    }

    // =====================================================================
    // LAYER E: HEAD, EXPRESSIVE FACE, HAIR & HEADGEAR
    // (In duck pose, head + headgear stay cleanly at canvas y >= 22!)
    // =====================================================================
    // Neck
    drawLimb(g, shX + 0.5, shY - 1.2, headX - 0.3, headY + 1.8, 1.25, 1.15, pal.skinShd);

    if (mId === 'bear') {
      // Northern Tracker: Fluffy wolf-fur-trimmed heavy parka hood wrapping the head!
      const hoodRx = isDuck ? 3.5 : 3.9;
      const hoodRy = isDuck ? 3.2 : 3.7;
      fillEllipse(g, headX - 0.6, headY - 0.2, hoodRx, hoodRy, pal.parka);
      fillEllipse(g, headX - 1.0, headY - 1.0, hoodRx * 0.65, hoodRy * 0.55, pal.parkaHi);
      // Thick cream wolf-fur hood rim around face opening
      fillEllipse(g, headX + 0.8, headY, 2.7, isDuck ? 2.7 : 3.1, pal.fur);
      px(g, headX + 0.2, headY - (isDuck ? 2.5 : 2.9), 2, 1, pal.furHi);
      // Warm weathered face inside fur hood
      fillEllipse(g, headX + 1.2, headY + 0.1, 2.0, 2.1, pal.skin);
      px(g, headX + 1.2, headY - 1.0, 1, 1, pal.skinHi);
      // Resolute eye
      px(g, headX + 2.0, headY - 0.3, 1, 1, '#181014');
    } else {
      // Sculpted human head (bronze / trail-tanned / archer complexion)
      const hRx = 3.0;
      const hRy = isDuck ? 2.6 : 2.9;
      fillEllipse(g, headX, headY, hRx, hRy, pal.skin);
      fillEllipse(g, headX + 0.8, headY - 0.7, 1.4, 1.2, pal.skinHi);
      // Subtle jaw/cheek contour
      px(g, headX - 1.4, headY + 1.6, 2, 1, pal.skinShd);
      // Crisp expressive eye + subtle brow
      px(g, headX + 1.5, headY - 0.2, 1, 1, '#181014');
      px(g, headX + 1.0, headY - 1.1, 2, 1, pal.skinShd);

      if (mId === 'llama') {
        // Highland Scout: Dark hair + crimson woven headband + tall swaying eagle feather!
        fillEllipse(g, headX - 0.5, headY - 1.6, 3.0, 1.6, pal.hair);
        px(g, headX - 3.0, headY - 1.0, 2, 3, pal.hair);
        px(g, headX - 1.2, headY - 2.4, 2, 1, pal.hairHi);
        // Crimson woven headband with gold diamond accent
        drawLimb(g, headX - 2.9, headY - 1.2, headX + 2.8, headY - 1.2, 0.8, 0.8, pal.poncho);
        px(g, headX + 0.8, headY - 1.5, 1, 1, pal.gold);
        // Tall white-and-dark eagle feather swaying smoothly across phaseIdx!
        if (isDuck) {
          // Streams horizontally straight back along the wind (keeps y >= 22!)
          const fBaseX = headX - 2.5;
          const fBaseY = headY - 1.2;
          const fTipX = fBaseX - 7.0;
          const fTipY = fBaseY - 0.4 + w1 * 0.9;
          drawLimb(g, fBaseX, fBaseY, fTipX + 2.5, fTipY, 0.95, 1.0, '#fffef7');
          drawLimb(g, fTipX + 2.5, fTipY, fTipX, fTipY + w2 * 0.4, 0.9, 0.55, '#2b2228');
          px(g, fBaseX - 0.5, fBaseY - 0.5, 2, 1, pal.poncho);
        } else {
          const fBaseX = headX - 2.3;
          const fBaseY = headY - 1.8;
          const swayX = -2.2 + w1 * 1.4;
          const swayY = -6.2 + w2 * 0.5;
          const fMidX = fBaseX + swayX * 0.55;
          const fMidY = Math.max(3.5, fBaseY + swayY * 0.55);
          const fTipX = fBaseX + swayX;
          const fTipY = Math.max(2.0, fBaseY + swayY);
          drawLimb(g, fBaseX, fBaseY, fMidX, fMidY, 1.0, 1.15, '#fffef7');
          drawLimb(g, fMidX, fMidY, fTipX, fTipY, 1.05, 0.6, '#2b2228');
          px(g, fBaseX - 0.5, fBaseY - 0.5, 2, 1, pal.poncho);
        }
      } else if (mId === 'horse') {
        // Frontier Cowboy: Creased wide-brim brown Stetson cowboy hat + golden hatband!
        const hatBaseY = headY - (isDuck ? 1.5 : 1.9);
        const brimWave = isDuck ? 0 : (w3 * 0.25);
        // Back/side hair peek under hat
        px(g, headX - 3.0, headY - 0.8, 2, 2, pal.hair);
        // Wide slightly upturned Stetson brim
        fillPoly(g, [
          [headX - 6.0, hatBaseY - 0.6 + brimWave],
          [headX - 2.8, hatBaseY + 0.2],
          [headX + 3.2, hatBaseY + 0.2],
          [headX + 6.4, hatBaseY - 0.8 - brimWave],
          [headX + 5.4, hatBaseY + 1.0],
          [headX - 5.2, hatBaseY + 1.0],
        ], pal.hat);
        // Brim underside shadow & top-front sunlight rim
        drawLimb(g, headX - 4.8, hatBaseY + 0.8, headX + 4.8, hatBaseY + 0.8, 0.5, 0.5, pal.hatShd);
        drawLimb(g, headX + 1.0, hatBaseY - 0.2, headX + 5.6, hatBaseY - 0.6, 0.5, 0.45, pal.hatHi);
        // Creased Stetson crown (compact in duck so y stays >= 22!)
        const crownH = isDuck ? 2.1 : 3.6;
        fillPoly(g, [
          [headX - 3.1, hatBaseY],
          [headX - 2.4, hatBaseY - crownH],
          [headX - 0.4, hatBaseY - crownH + 0.7], // classic Stetson center pinch crease!
          [headX + 1.6, hatBaseY - crownH],
          [headX + 3.1, hatBaseY],
        ], pal.hat);
        // Crown front highlight
        drawLimb(g, headX + 0.8, hatBaseY - crownH + 0.5, headX + 2.2, hatBaseY - 0.5, 0.6, 0.6, pal.hatHi);
        // Ochre-gold leather hatband
        drawLimb(g, headX - 2.9, hatBaseY - 0.5, headX + 2.9, hatBaseY - 0.5, 0.55, 0.55, pal.hatBand);
      } else if (mId === 'wolf') {
        // Woodland Archer: Sleek dark hair, topknot & crisp white cloth headband!
        fillEllipse(g, headX - 0.4, headY - 1.5, 3.0, 1.7, pal.hair);
        px(g, headX - 3.1, headY - 1.0, 2, 2, pal.hair);
        // High topknot bun (tucked behind head in duck so y >= 22!)
        const bunX = isDuck ? (headX - 3.4) : (headX - 2.1);
        const bunY = isDuck ? (headY - 1.6) : (headY - 3.5);
        fillEllipse(g, bunX, bunY, 1.7, 1.5, pal.hair);
        px(g, bunX - 0.4, bunY - 0.6, 1, 1, pal.hairHi);
        px(g, bunX + 0.6, bunY + 0.4, 1, 1, pal.sash); // Gold hair tie
        // Crisp white headband around forehead
        drawLimb(g, headX - 3.0, headY - 1.2, headX + 2.8, headY - 1.2, 0.75, 0.75, pal.clothHi);
      }
    }

    // =====================================================================
    // LAYER F: NEAR ARM (THROWING / WEAPON ARM) + 2-PHASE THROW ANIMATION
    // =====================================================================
    const nearShX = shX - 0.6;
    const nearShY = shY + 1.0;
    const nearSleeveCol =
      mId === 'llama' ? pal.ponchoHi :
      mId === 'horse' ? pal.shirt :
      mId === 'wolf' ? pal.tunicHi : pal.parkaHi;

    let elbX, elbY, handX, handY;
    let drawBowArrow = false;

    if (isWindup) {
      if (mId === 'wolf') {
        // Archer pulls bowstring & bamboo arrow back to cheek!
        elbX = nearShX - 3.6;
        elbY = nearShY - 0.8;
        handX = headX - 1.2;
        handY = headY + 1.5;
        drawBowArrow = true;
      } else {
        // Throwing arm cocked cleanly ABOVE crown so weapon never clips face!
        elbX = nearShX - 3.4;
        elbY = nearShY - 2.6;
        handX = nearShX - 4.2;
        handY = Math.max(4.5, headY - 3.6);
      }
    } else if (isRelease) {
      // Dynamic forward follow-through: arm extended sharply forward!
      elbX = nearShX + 4.4;
      elbY = nearShY - 0.6;
      handX = nearShX + 8.6;
      handY = nearShY - 2.2;
    } else if (isDuck || isDown) {
      // Tucked aerodynamically close along body/neck
      elbX = nearShX - 1.2;
      elbY = nearShY + 2.2;
      handX = nearShX + 3.0;
      handY = nearShY + 2.0;
    } else {
      // Natural riding posture holding weapon poised at hip/side
      elbX = nearShX - 1.8;
      elbY = nearShY + 2.8;
      handX = nearShX + 2.2;
      handY = nearShY + 2.6;
    }

    // Draw carried/windup weapon behind or in hand
    if (isWindup) {
      if (mId === 'llama') {
        drawHeldSpear(g, handX, handY, 0.06);
      } else if (mId === 'horse') {
        drawHeldHatchet(g, handX, handY, -2.05);
      } else if (mId === 'bear') {
        drawHeldHarpoon(g, handX, handY, 0.08);
      } else if (mId === 'wolf' && drawBowArrow && bowGeom) {
        // Nocked bamboo arrow drawn across the bow!
        const arrowTipX = bowGeom.grip[0] + 4.2;
        const arrowTipY = handY;
        drawLimb(g, handX - 1.5, handY, arrowTipX - 2.2, arrowTipY, 0.55, 0.55, '#d9bd6e');
        // Crisp white fletching at draw hand
        px(g, handX - 2.6, handY - 1.3, 2, 1, '#fffef7');
        px(g, handX - 2.6, handY + 0.6, 2, 1, '#fffef7');
        // Steel broadhead gleaming past bow grip
        fillPoly(g, [
          [arrowTipX - 2.4, arrowTipY - 1.3],
          [arrowTipX + 1.0, arrowTipY],
          [arrowTipX - 2.4, arrowTipY + 1.3],
        ], '#e6f0fa');
      }
    } else if (!isRelease && !isDown) {
      // Subtle carried weapon while riding / jumping / ducking (low-slung so it clears chin & neck!)
      if (mId === 'llama') {
        drawHeldSpear(g, handX + 0.4, handY + 0.8, isDuck ? -0.05 : -0.16);
      } else if (mId === 'horse') {
        drawHeldHatchet(g, handX + 0.4, handY + 0.4, isDuck ? 0.25 : -0.55);
      } else if (mId === 'bear') {
        drawHeldHarpoon(g, handX + 0.4, handY + 0.8, isDuck ? -0.04 : -0.14);
      }
    }

    // Draw near arm over torso & weapon shaft
    drawLimb(g, nearShX, nearShY, elbX, elbY, 1.5, 1.25, nearSleeveCol);
    drawLimb(g, elbX, elbY, handX, handY, 1.25, 1.0, nearSleeveCol);
    if (mId === 'bear') {
      // Fluffy cream wolf-fur sleeve cuff!
      fillEllipse(g, handX - (isRelease ? 1.2 : 0.6), handY, 1.35, 1.3, pal.fur);
    }
    // Near hand
    fillEllipse(g, handX, handY, 1.1, 1.05, pal.skin);
    px(g, handX, handY - 0.5, 1, 1, pal.skinHi);

    // =====================================================================
    // LAYER G: SINGLE-PASS CRISP 1PX SILHOUETTE OUTLINE ON RIDER LAYER
    // =====================================================================
    applyOutline(riderC, '#181014');

    // =====================================================================
    // LAYER H: POST-OUTLINE CRISP 1PX REINS & TAUT BOWSTRING
    // (Drawn after outline so they remain delicate 1px leather/sinew cords!)
    // =====================================================================
    if (!isDown) {
      const reinStartX = (mId === 'wolf' && (isWindup || isRelease)) ? (shX + 4.5) : offHandX;
      const reinStartY = (mId === 'wolf' && (isWindup || isRelease)) ? (shY + 2.5) : offHandY;
      drawThinLine(g, reinStartX, reinStartY, bridleX, bridleY, '#2e1c14', isDuck ? 0.6 : 1.3);
      // Small leather bridle ring/knot highlight
      px(g, bridleX, bridleY, 1, 1, '#5c3926');
    }

    if (mId === 'wolf' && bowGeom) {
      if (isWindup && drawBowArrow) {
        drawThinLine(g, bowGeom.top[0], bowGeom.top[1], handX, handY, '#efe8d5', 0);
        drawThinLine(g, handX, handY, bowGeom.bot[0], bowGeom.bot[1], '#efe8d5', 0);
      } else {
        drawThinLine(g, bowGeom.top[0], bowGeom.top[1], bowGeom.bot[0], bowGeom.bot[1], '#efe8d5', 0);
      }
    }

    // =====================================================================
    // LAYER I: COMPOSITE OUTLINED RIDER ONTO CLONED MOUNT CANVAS
    // =====================================================================
    outG.drawImage(riderC, 0, 0);
    return outC;
  }

  // =========================================================================
  // 2. WEAPON SPRITE BUILDERS (`buildWeapons()`)
  // =========================================================================

  /**
   * Feathered Spear [26 x 8]: Ash-wood shaft with grain highlight, leather wrap,
   * knapped pale-flint spearhead with specular gleam, and crimson/gold tail feathers.
   */
  function buildSpearCanvas() {
    const { makeCanvas, px, fillPoly, applyOutline } = H();
    const { c, g } = makeCanvas(26, 8);

    // Tail feathers: crimson upper & ochre-gold lower vanes
    fillPoly(g, [[1, 1], [5, 1], [6, 3], [2, 3]], '#c92a42');
    px(g, 2, 1, 3, 1, '#eb4b62'); // crimson highlight
    fillPoly(g, [[1, 6], [5, 6], [6, 4], [2, 4]], '#ebb438');
    px(g, 2, 5, 3, 1, '#ffe182'); // gold highlight
    px(g, 5, 2, 1, 4, '#59311e'); // feather lash binding

    // Ash-wood shaft (x = 4..18, y = 3..4)
    px(g, 4, 3, 15, 1, '#d4a36a'); // sunlit upper grain highlight
    px(g, 4, 4, 15, 1, '#8c5d30'); // warm ash-wood body shade
    px(g, 8, 3, 2, 1, '#bd8950'); // subtle wood grain variation
    px(g, 14, 3, 2, 1, '#bd8950');

    // Leather grip wrap & spearhead lashing
    px(g, 10, 3, 3, 2, '#5c331e');
    px(g, 11, 3, 1, 1, '#8c5334');
    px(g, 17, 2, 2, 4, '#5c331e');
    px(g, 17, 3, 1, 2, '#8c5334');

    // Knapped pale-flint spearhead (x = 18..24, y = 1..6)
    fillPoly(g, [
      [18, 1],
      [24, 3],
      [24, 4],
      [18, 6],
      [19, 4],
      [19, 3],
    ], '#d6d0c3');
    // Lower facet stone shade
    fillPoly(g, [
      [19, 4],
      [24, 4],
      [18, 6],
    ], '#9c9586');
    // Upper bevel razor specular gleam
    px(g, 19, 2, 3, 1, '#fffef7');
    px(g, 22, 3, 2, 1, '#ffffff');

    return applyOutline(c, '#181014');
  }

  /**
   * Spinning Hatchet [8 frames, 16 x 16]: Rotating cleanly every 45° (0..7).
   * Hickory wood handle + forged dark-iron tomahawk/hatchet head + bright razor-steel edge.
   */
  function buildHatchetFrame(stepIdx) {
    const { makeCanvas, fillPoly, drawLimb, applyOutline } = H();
    const { c, g } = makeCanvas(16, 16);
    const cx = 7.5;
    const cy = 7.5;
    const theta = (stepIdx * Math.PI) / 4;

    // Local coordinates (handle vertical along y, blade pointing +x)
    const pButt = rotPt(0, 5.2, cx, cy, theta);
    const pTop = rotPt(0, -4.4, cx, cy, theta);
    const pGrip0 = rotPt(0, 2.2, cx, cy, theta);
    const pGrip1 = rotPt(0, 4.4, cx, cy, theta);

    // Hickory wood handle
    drawLimb(g, pButt[0], pButt[1], pTop[0], pTop[1], 1.1, 1.0, '#9c6434');
    const pHi0 = rotPt(-0.4, 4.8, cx, cy, theta);
    const pHi1 = rotPt(-0.4, -4.0, cx, cy, theta);
    drawLimb(g, pHi0[0], pHi0[1], pHi1[0], pHi1[1], 0.45, 0.45, '#d1985a');

    // Dark leather handle grip wrap
    drawLimb(g, pGrip0[0], pGrip0[1], pGrip1[0], pGrip1[1], 1.15, 1.15, '#59301c');

    // Forged dark-iron tomahawk head (back poll + swept bearded blade)
    const headPoly = rotPts([
      [-2.5, -3.5],
      [0.8, -3.8],
      [4.5, -4.5],
      [4.8, -2.0],
      [4.0, 0.3],
      [1.2, -1.0],
      [-2.5, -1.9],
    ], cx, cy, theta);
    fillPoly(g, headPoly, '#46505e');

    // Forged metallic bevel mid-tone
    const bevelPoly = rotPts([
      [0.6, -3.5],
      [4.2, -4.3],
      [4.4, -2.0],
      [3.7, 0.0],
      [1.8, -1.4],
    ], cx, cy, theta);
    fillPoly(g, bevelPoly, '#6c798a');

    // Bright razor-steel cutting edge along outer curved arc
    const edgeA = rotPt(4.3, -4.3, cx, cy, theta);
    const edgeB = rotPt(4.7, -2.0, cx, cy, theta);
    const edgeC = rotPt(3.9, 0.1, cx, cy, theta);
    drawLimb(g, edgeA[0], edgeA[1], edgeB[0], edgeB[1], 0.65, 0.65, '#ffffff');
    drawLimb(g, edgeB[0], edgeB[1], edgeC[0], edgeC[1], 0.65, 0.6, '#d6e5f5');

    // Rawhide neck wrap binding
    const w0 = rotPt(-0.9, -1.5, cx, cy, theta);
    const w1 = rotPt(0.9, -1.5, cx, cy, theta);
    drawLimb(g, w0[0], w0[1], w1[0], w1[1], 0.55, 0.55, '#6e3d21');

    return applyOutline(c, '#181014');
  }

  /**
   * Bamboo Arrow [24 x 6]: Slender bamboo shaft, crisp white goose-feather fletching,
   * sharp steel broadhead.
   */
  function buildArrowCanvas() {
    const { makeCanvas, px, applyOutline } = H();
    const { c, g } = makeCanvas(24, 6);

    // Crisp white goose-feather fletching (x = 1..6, y = 1..4)
    px(g, 1, 1, 4, 1, '#fffef7');
    px(g, 2, 2, 4, 1, '#e6ebf0');
    px(g, 2, 3, 4, 1, '#cfd7e0');
    px(g, 1, 4, 4, 1, '#e6ebf0');
    // Crimson thread lashing at fletching front
    px(g, 5, 2, 1, 2, '#c92a42');

    // Slender bamboo shaft (x = 6..18, y = 2..3)
    px(g, 6, 2, 13, 1, '#e8cf80'); // sunlit bamboo top
    px(g, 6, 3, 13, 1, '#a88743'); // bamboo underside
    // Bamboo internode ring marks
    px(g, 10, 2, 1, 2, '#8c6b2d');
    px(g, 15, 2, 1, 2, '#8c6b2d');

    // Sharp steel broadhead (x = 18..22, y = 1..4)
    px(g, 18, 1, 2, 1, '#dce6f2');
    px(g, 19, 2, 3, 1, '#ffffff'); // bright cutting gleam
    px(g, 22, 2, 1, 2, '#ffffff'); // needle tip
    px(g, 19, 3, 3, 1, '#8c9cad'); // steel lower bevel
    px(g, 18, 4, 2, 1, '#718091');

    return applyOutline(c, '#181014');
  }

  /**
   * Bone & Flint Harpoon [28 x 8]: Carved ivory/bone shaft with twin wicked flint barbs
   * & rawhide cord wrap.
   */
  function buildHarpoonCanvas() {
    const { makeCanvas, px, fillPoly, applyOutline } = H();
    const { c, g } = makeCanvas(28, 8);

    // Rawhide cord trailing loop & butt wrap (x = 1..6)
    px(g, 1, 4, 2, 2, '#7a4b2a');
    px(g, 2, 3, 4, 2, '#8c5630');
    px(g, 3, 3, 2, 1, '#b57748');

    // Carved ivory/bone shaft (x = 5..19, y = 3..4)
    px(g, 5, 3, 14, 1, '#f5eedc'); // polished ivory top
    px(g, 5, 4, 14, 1, '#bfb195'); // bone underside shade
    // Carved scrimshaw grip notches
    px(g, 9, 3, 1, 2, '#9c8c70');
    px(g, 13, 3, 1, 2, '#9c8c70');

    // Heavy rawhide binding at harpoon neck (x = 17..19)
    px(g, 17, 2, 3, 4, '#633820');
    px(g, 18, 3, 1, 2, '#945b38');

    // Twin wicked backward-swept flint barbs & lethal point (x = 18..26, y = 1..6)
    fillPoly(g, [
      [18, 1],
      [21, 1],
      [26, 3],
      [26, 4],
      [21, 6],
      [18, 6],
      [20, 4],
      [20, 3],
    ], '#c8d1d9');
    // Secondary carved mid-barb teeth
    px(g, 21, 2, 2, 1, '#ffffff');
    px(g, 19, 1, 2, 1, '#eef4f7');
    px(g, 23, 3, 3, 1, '#ffffff'); // razor tip gleam
    px(g, 20, 4, 5, 1, '#7e8a94'); // cool flint shadow bevel
    px(g, 19, 6, 2, 1, '#68737d');

    return applyOutline(c, '#181014');
  }

  function buildWeapons() {
    const hatchetFrames = [];
    for (let i = 0; i < 8; i++) {
      hatchetFrames.push(buildHatchetFrame(i));
    }
    return {
      spear: [buildSpearCanvas()],
      hatchet: hatchetFrames,
      arrow: [buildArrowCanvas()],
      harpoon: [buildHarpoonCanvas()],
    };
  }

  // =========================================================================
  // 3. NATURAL WILDERNESS TRAIL GEAR COSMETIC SPRITES (`renderCosmeticSprite`)
  // =========================================================================
  function renderCosmeticSprite(item) {
    if (!item) return null;
    const { makeCanvas, px, fillEllipse, fillPoly, drawLimb, ditherRect, applyOutline } = H();

    const id = item.id || '';
    const slot = item.slot || 'Head';
    const col = item.color || '#d9a441';
    const colHi = shadeHex(col, 1.24);
    const colShd = shadeHex(col, 0.72);
    const colDeep = shadeHex(col, 0.5);

    const isSquare = slot === 'Aura';
    const W = 18;
    const Hh = isSquare ? 18 : 16;
    const { c, g } = makeCanvas(W, Hh);

    // -----------------------------------------------------------------------
    // HEAD SLOT (Hats, Chullo, Wool Cap, Feather Crowns, Sun Plumes)
    // -----------------------------------------------------------------------
    if (slot === 'Head') {
      if (id === 'hat_cap_pixel') {
        // Woven Golden Straw Hat
        fillEllipse(g, 9, 10.5, 7.2, 2.2, col);
        fillEllipse(g, 9, 9.8, 6.2, 1.3, colHi);
        fillEllipse(g, 9, 7.2, 4.4, 3.2, col);
        ditherRect(g, 5, 5, 8, 4, colShd, 1);
        px(g, 5, 8, 8, 2, '#c92a42'); // crimson ribbon band
        px(g, 7, 5, 4, 1, '#fff5cc');
      } else if (id === 'hat_bucket_sun') {
        // Woven Andean Chullo with earflaps & pom-pom!
        fillEllipse(g, 9, 7.2, 5.2, 4.2, col);
        px(g, 4, 8, 10, 3, col);
        // Earflaps + tassels
        px(g, 3, 9, 3, 4, colShd);
        px(g, 12, 9, 3, 4, colShd);
        px(g, 4, 13, 1, 2, '#ebb438');
        px(g, 13, 13, 1, 2, '#ebb438');
        // Geometric Andean stripe
        px(g, 4, 8, 10, 2, '#ebb438');
        px(g, 5, 8, 2, 1, '#289c96');
        px(g, 9, 8, 2, 1, '#289c96');
        px(g, 12, 8, 1, 1, '#289c96');
        // Fuzzy pom-pom
        fillEllipse(g, 9, 2.5, 1.8, 1.6, '#fffef7');
      } else if (id === 'hat_beanie_noir') {
        // Ribbed Timber-Brown Wool Cap
        fillEllipse(g, 9, 7.8, 5.5, 4.5, col);
        ditherRect(g, 5, 5, 8, 4, colHi, 0);
        // Folded ribbed cuff
        px(g, 3, 9, 12, 4, colShd);
        for (let x = 4; x <= 13; x += 2) {
          px(g, x, 9, 1, 4, col);
        }
        px(g, 7, 4, 4, 1, colHi);
      } else if (id === 'hat_headphones_neon') {
        // Feather Crown (Woven band + fan of crimson & white-tipped eagle feathers)
        drawLimb(g, 5, 10, 3, 3, 1.3, 0.8, '#fffef7');
        drawLimb(g, 7, 9, 6, 2, 1.4, 0.9, col);
        drawLimb(g, 9, 9, 9, 1.5, 1.4, 0.9, '#fffef7');
        drawLimb(g, 11, 9, 12, 2, 1.4, 0.9, col);
        drawLimb(g, 13, 10, 15, 3, 1.3, 0.8, '#fffef7');
        px(g, 3, 2, 1, 2, '#2b2228');
        px(g, 9, 1, 1, 2, '#2b2228');
        px(g, 14, 2, 1, 2, '#2b2228');
        // Woven headband base
        px(g, 3, 10, 12, 3, '#8c342b');
        px(g, 4, 11, 10, 1, '#ebb438');
        px(g, 8, 10, 2, 3, '#289c96');
      } else if (id === 'hat_crown_sunburst') {
        // Sun Plume (Radiant golden-ochre plumed crest)
        drawLimb(g, 6, 10, 3, 4, 1.3, 0.8, '#f59e0b');
        drawLimb(g, 9, 10, 9, 2, 1.8, 1.0, col);
        drawLimb(g, 12, 10, 15, 4, 1.3, 0.8, '#f59e0b');
        px(g, 8, 2, 2, 5, '#fff9cc');
        px(g, 4, 10, 10, 3, '#b87018');
        px(g, 5, 10, 8, 2, col);
        px(g, 8, 10, 2, 2, '#289c96');
      } else if (id === 'hat_crown_cyber_llama') {
        // Sun Chief Crown (Hammered-gold Andean solar diadem + plumes)
        drawLimb(g, 5, 8, 2, 2, 1.1, 0.7, '#fffef7');
        drawLimb(g, 13, 8, 16, 2, 1.1, 0.7, '#fffef7');
        fillPoly(g, [
          [3, 13], [3, 6], [6, 9], [9, 3], [12, 9], [15, 6], [15, 13],
        ], col);
        fillPoly(g, [
          [4, 12], [9, 4], [14, 12],
        ], '#fff4a3');
        px(g, 3, 11, 12, 2, '#c9881c');
        px(g, 8, 8, 2, 3, '#289c96'); // turquoise cabochon
        px(g, 4, 11, 2, 1, '#c92a42');
        px(g, 12, 11, 2, 1, '#c92a42');
      } else {
        // Generic wilderness hat fallback
        fillEllipse(g, 9, 10.5, 6.8, 2.2, colShd);
        fillEllipse(g, 9, 7.5, 4.6, 3.2, col);
        px(g, 5, 9, 8, 1, colHi);
      }
      return applyOutline(c, '#181014');
    }

    // -----------------------------------------------------------------------
    // FACE SLOT (Bandana, Pine Scarf, Dust Goggles, Carved Mask, Tracker Paint)
    // -----------------------------------------------------------------------
    if (slot === 'Face') {
      if (id === 'face_shades_retro') {
        // Red Frontier Bandana (folded triangle + folkloric dots + knot)
        fillPoly(g, [[2, 4], [15, 4], [9, 13]], col);
        fillPoly(g, [[3, 4], [14, 4], [9, 7]], colHi);
        px(g, 14, 4, 2, 3, colShd); // tied knot
        px(g, 6, 6, 1, 1, '#fffef7');
        px(g, 9, 8, 1, 1, '#fffef7');
        px(g, 11, 6, 1, 1, '#fffef7');
        px(g, 8, 10, 2, 1, '#fffef7');
      } else if (id === 'face_visor_mint') {
        // Cozy Pine Woven Scarf with fringed end
        px(g, 3, 5, 11, 4, col);
        px(g, 4, 5, 9, 1, colHi);
        px(g, 10, 7, 4, 6, colShd);
        px(g, 11, 7, 2, 5, col);
        // Subtle weave & fringe
        px(g, 5, 7, 4, 1, '#ebb438');
        px(g, 10, 13, 1, 2, colHi);
        px(g, 12, 13, 1, 2, colHi);
      } else if (id === 'face_glasses_cozy') {
        // Brass & Leather Wilderness Dust Goggles
        px(g, 2, 7, 14, 2, '#59331c'); // leather strap
        fillEllipse(g, 5.8, 8, 3.0, 2.8, col);
        fillEllipse(g, 12.2, 8, 3.0, 2.8, col);
        fillEllipse(g, 5.8, 8, 1.8, 1.7, '#ffe099');
        fillEllipse(g, 12.2, 8, 1.8, 1.7, '#ffe099');
        px(g, 5, 7, 1, 1, '#ffffff');
        px(g, 11, 7, 1, 1, '#ffffff');
        px(g, 8, 7, 2, 2, colShd); // nose bridge
      } else if (id === 'face_mask_oni') {
        // Carved Folkloric Cedar Spirit Mask
        fillEllipse(g, 9, 8, 5.2, 5.8, col);
        fillEllipse(g, 9, 6.5, 4.0, 3.2, colHi);
        // Carved eyebrows & fierce spirit eyes
        px(g, 5, 5, 3, 1, '#fffef7');
        px(g, 10, 5, 3, 1, '#fffef7');
        px(g, 6, 7, 2, 2, '#181014');
        px(g, 10, 7, 2, 2, '#181014');
        px(g, 6, 7, 1, 1, '#ffe066');
        px(g, 10, 7, 1, 1, '#ffe066');
        // Carved cheek & mouth markings
        px(g, 5, 10, 8, 2, colDeep);
        px(g, 6, 11, 2, 1, '#fffef7');
        px(g, 10, 11, 2, 1, '#fffef7');
      } else if (id === 'face_hud_holo') {
        // Tracker Paint (Ceremonial earth-pigment bars & ochre paint bowl)
        // Carved rawhide/slate palette emblem with bold ochre, crimson & cream trail paint stripes
        fillPoly(g, [[2, 5], [15, 4], [16, 7], [3, 8]], col);
        fillPoly(g, [[3, 5], [14, 4.5], [14, 5.8], [3, 6.3]], '#fff6b8');
        fillPoly(g, [[2, 9], [15, 8], [16, 11], [3, 12]], '#c92a42');
        px(g, 5, 9, 7, 1, '#fffef7');
        px(g, 7, 12, 4, 2, '#289c96');
      } else {
        // Generic trail bandana fallback
        fillPoly(g, [[2, 5], [15, 5], [9, 12]], col);
        px(g, 4, 6, 10, 1, colHi);
      }
      return applyOutline(c, '#181014');
    }

    // -----------------------------------------------------------------------
    // BACK SLOT (Leather Pack, Hide Canteen, Wool Poncho, Quiver, Wolf Pelt, Condor Cloak)
    // -----------------------------------------------------------------------
    if (slot === 'Back') {
      if (id === 'back_pack_school') {
        // Rugged Saddle-Leather Trail Pack with rolled canvas bedroll
        px(g, 4, 2, 10, 3, '#d9cdb8'); // canvas bedroll
        px(g, 5, 2, 8, 1, '#fffdf7');
        px(g, 4, 5, 10, 9, col);
        px(g, 4, 5, 10, 4, colHi); // top flap
        px(g, 4, 9, 10, 1, colShd);
        px(g, 6, 8, 1, 3, '#e6b84c'); // brass buckle L
        px(g, 11, 8, 1, 3, '#e6b84c'); // brass buckle R
        px(g, 6, 3, 1, 3, '#5c331c'); // strap L
        px(g, 11, 3, 1, 3, '#5c331c'); // strap R
      } else if (id === 'back_float_duck') {
        // Stitched Hide Canteen with cork stopper
        px(g, 8, 2, 2, 2, '#8c5a34'); // cork stopper
        px(g, 7, 4, 4, 2, colShd); // neck
        fillEllipse(g, 9, 9.5, 5.2, 4.8, col);
        fillEllipse(g, 8.2, 8.5, 3.2, 2.8, colHi);
        // Leather cross-harness
        drawLimb(g, 5, 7, 13, 12, 0.55, 0.55, '#59331c');
        drawLimb(g, 13, 7, 5, 12, 0.55, 0.55, '#59331c');
        px(g, 8, 9, 2, 2, '#e6b84c');
      } else if (id === 'back_cape_shadow') {
        // Draped Andean Wool Poncho with ochre stripe & fringe
        fillPoly(g, [[6, 2], [12, 2], [15, 12], [3, 12]], col);
        fillPoly(g, [[7, 3], [11, 3], [12, 7], [6, 7]], colHi);
        px(g, 4, 9, 10, 2, '#ebb438');
        px(g, 6, 9, 2, 1, '#289c96');
        px(g, 10, 9, 2, 1, '#289c96');
        // Bottom fringe
        for (let x = 4; x <= 14; x += 2) {
          px(g, x, 12, 1, 2, '#ebe0c9');
        }
      } else if (id === 'back_surf_holo') {
        // Diagonal Bamboo Arrow Quiver overflowing with crisp white fletchings!
        px(g, 4, 2, 2, 3, '#fffef7');
        px(g, 7, 1, 2, 3, '#fffef7');
        px(g, 10, 2, 2, 3, '#e6ebf0');
        px(g, 5, 4, 6, 1, '#c92a42'); // fletching thread
        fillPoly(g, [[4, 4], [11, 5], [14, 13], [8, 14]], col);
        fillPoly(g, [[5, 5], [10, 6], [12, 12], [9, 13]], colHi);
        drawLimb(g, 5, 7, 12, 8, 0.7, 0.7, '#6e4324'); // leather strap band
        drawLimb(g, 7, 11, 13, 12, 0.7, 0.7, '#6e4324');
      } else if (id === 'back_cape_turbo') {
        // Silver-Grey Timber Wolf Pelt Mantle
        fillPoly(g, [[4, 3], [14, 3], [15, 11], [11, 14], [7, 14], [3, 11]], col);
        fillEllipse(g, 9, 5, 5.2, 2.8, '#dce3ea'); // thick pale ruff
        ditherRect(g, 5, 7, 8, 5, colShd, 0);
        px(g, 8, 4, 2, 2, '#fffef7');
        px(g, 7, 12, 4, 2, '#5c6975'); // dark tail tip
      } else if (id === 'back_wings_gold_dragon') {
        // Sweeping Condor Feathered Cloak
        fillPoly(g, [[9, 4], [2, 2], [2, 9], [6, 13], [9, 10]], '#3b2e33');
        fillPoly(g, [[9, 4], [16, 2], [16, 9], [12, 13], [9, 10]], '#3b2e33');
        // Golden sunlit upper mantle feathers
        fillPoly(g, [[9, 4], [3, 3], [4, 7], [9, 8]], col);
        fillPoly(g, [[9, 4], [15, 3], [14, 7], [9, 8]], col);
        px(g, 4, 4, 3, 1, '#fff4a3');
        px(g, 11, 4, 3, 1, '#fff4a3');
        // Carved sun clasp at center
        fillEllipse(g, 9, 6, 1.8, 1.8, '#fff4a3');
        px(g, 9, 6, 1, 1, '#289c96');
      } else {
        // Generic trail pack fallback
        px(g, 4, 3, 10, 10, col);
        px(g, 5, 4, 8, 3, colHi);
        px(g, 7, 8, 4, 2, '#e6b84c');
      }
      return applyOutline(c, '#181014');
    }

    // -----------------------------------------------------------------------
    // AURA SLOT (18 x 18: Warm Glow, Mist Halo, Ember Aura)
    // -----------------------------------------------------------------------
    if (slot === 'Aura') {
      if (id === 'aura_bubble_soft') {
        // Warm Sunlit Campfire Glow Ring
        fillEllipse(g, 9, 9, 6.8, 6.8, col);
        fillEllipse(g, 9, 9, 4.6, 4.6, '#fff3d1');
        // Hollow center hint using rich warm core + sparkle motes
        fillEllipse(g, 9, 9, 2.5, 2.5, '#ffffff');
        px(g, 3, 4, 2, 2, '#ffe066');
        px(g, 14, 13, 2, 2, '#ffe066');
      } else if (id === 'aura_glitch_ring') {
        // Swirling Mountain Mist Halo
        fillEllipse(g, 9, 9, 6.8, 6.2, col);
        fillEllipse(g, 9, 9, 4.5, 4.0, '#e8f7ff');
        // Swirling inner cloud wisps
        fillEllipse(g, 7.5, 7.5, 2.2, 1.6, '#ffffff');
        fillEllipse(g, 11.2, 11.0, 2.0, 1.4, '#8cc8eb');
        px(g, 13, 4, 2, 2, '#ffffff');
      } else if (id === 'aura_eclipse_flame') {
        // Dancing Hearth Ember Aura
        fillEllipse(g, 9, 10, 6.4, 5.8, '#d94326');
        fillPoly(g, [[4, 9], [6, 2], [9, 6], [12, 2], [14, 9], [9, 15]], col);
        fillPoly(g, [[6, 10], [9, 4], [12, 10], [9, 13]], '#ffe066');
        px(g, 8, 8, 2, 3, '#fffef7');
        px(g, 3, 4, 1, 1, '#ffe066');
        px(g, 14, 3, 1, 1, '#ffe066');
      } else {
        fillEllipse(g, 9, 9, 6.5, 6.5, col);
        fillEllipse(g, 9, 9, 4.0, 4.0, colHi);
        fillEllipse(g, 9, 9, 2.0, 2.0, '#fffef7');
      }
      return applyOutline(c, '#181014');
    }

    // -----------------------------------------------------------------------
    // TRAIL SLOT (Gold Dust, Trail Dirt, Leaf Breeze, Petal Wind)
    // -----------------------------------------------------------------------
    if (slot === 'Trail') {
      if (id === 'trail_spark_basic') {
        // Sparkling Gold Dust Motes & 4-Point Sun Glints
        // Big golden star glint right
        px(g, 12, 3, 2, 8, col);
        px(g, 9, 6, 8, 2, col);
        px(g, 12, 6, 2, 2, '#fffef7');
        // Medium star left
        px(g, 5, 7, 1, 5, colHi);
        px(g, 3, 9, 5, 1, colHi);
        px(g, 5, 9, 1, 1, '#fffef7');
        // Trailing dust motes
        px(g, 3, 5, 2, 2, col);
        px(g, 8, 11, 2, 2, colShd);
      } else if (id === 'trail_smoke_puff') {
        // Billowing Prairie/Canyon Hoof-Kick Trail Dirt Puffs
        fillEllipse(g, 5.5, 10, 3.2, 2.6, colShd);
        fillEllipse(g, 10.5, 8.2, 4.2, 3.4, col);
        fillEllipse(g, 11.2, 7.2, 2.5, 1.8, '#f5ebd8');
        fillEllipse(g, 14.2, 10.2, 2.2, 1.8, col);
      } else if (id === 'trail_pixel_dash') {
        // Swirling Forest Leaf Breeze (3 crisp leaves + wind curl)
        drawLimb(g, 2, 11, 10, 9, 0.8, 0.6, '#d8f5e0');
        // Leaf 1 (upper right)
        fillPoly(g, [[10, 4], [15, 2], [14, 7], [9, 7]], col);
        px(g, 11, 4, 3, 1, '#b8f7c8');
        // Leaf 2 (mid left)
        fillPoly(g, [[3, 5], [8, 4], [7, 8], [3, 7]], colHi);
        // Leaf 3 (lower right)
        fillPoly(g, [[9, 10], [15, 9], [14, 13], [10, 12]], colShd);
      } else if (id === 'trail_rainbow_arcade') {
        // Graceful Sakura Petal Wind
        drawLimb(g, 2, 10, 11, 8, 0.7, 0.5, '#ffe8f2');
        // 3 drifting blossom petals
        fillEllipse(g, 6, 5.5, 2.6, 1.8, col);
        px(g, 5, 5, 2, 1, '#ffe0ee');
        fillEllipse(g, 13, 5.0, 2.8, 1.9, colHi);
        px(g, 12, 4, 2, 1, '#fff5fa');
        fillEllipse(g, 11.5, 11.2, 2.7, 1.8, col);
        px(g, 11, 11, 2, 1, '#ffd6e8');
      } else {
        fillEllipse(g, 5.5, 9.5, 3.0, 2.4, col);
        fillEllipse(g, 11.5, 6.5, 3.8, 3.0, colHi);
      }
      return applyOutline(c, '#181014');
    }

    return null;
  }

  global.HappyLlamaRiderSprites = {
    compositeRiderOntoMount,
    buildWeapons,
    renderCosmeticSprite,
  };
})(window);
