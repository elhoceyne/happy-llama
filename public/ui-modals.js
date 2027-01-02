/**
 * Store & Modal UI Controller for Happy Llama v14 (Natural Wilderness Mounted Riders Edition).
 * Exports `window.HappyLlamaUI`:
 *  - `paintStoreArt()`: Renders 3 crisp 1px-outlined 32x32 pixel-art store illustrations onto 72x72 canvases.
 *  - `refreshStoreModal(ctx)`: Synchronizes Trail Store balances, pity meters, affordability, hints & daily supply visibility.
 *  - `rebuildStablesModal(ctx)`: Builds the Riders & Mounts Stables modal with crisp 96x84 previews & readable perks.
 *  - `rebuildWardrobeModal(ctx, activeSlot)`: Builds the Trail Gear Wardrobe with slot filter tabs & friendly empty states.
 */
(function (global) {
  'use strict';

  const WARDROBE_SLOTS = ['All', 'Head', 'Face', 'Back', 'Trail', 'Aura'];

  const MOUNT_PERKS = {
    llama: 'Balanced · Spear',
    horse: '+10% SPD · Axe',
    wolf: '+14% SPD · Duck+',
    bear: 'Pierce · Armor',
  };

  function getIconSvg(name, cls) {
    const api = global.HappyLlamaIcons;
    return api && typeof api.svg === 'function' ? api.svg(name, cls) : '';
  }

  function getStarsHtml(filled, total, cls) {
    const api = global.HappyLlamaIcons;
    return api && typeof api.starsHtml === 'function' ? api.starsHtml(filled, total, cls) : `${filled}/${total}`;
  }

  // Cached 32x32 pixel-art store illustrations so repeated paintStoreArt() calls stay instant
  let storeArtCache = null;

  // =========================================================================
  // CANVAS PIXEL HELPERS (Uses window.HappyLlamaCanvas with safe 2D fallback)
  // =========================================================================
  function getCanvasApi() {
    if (global.HappyLlamaCanvas) {
      return global.HappyLlamaCanvas;
    }

    function makeCanvas(w, h) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      return { c, g };
    }

    function px(g, x, y, w, h, color) {
      if (color) g.fillStyle = color;
      g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }

    function fillEllipse(g, cx, cy, rx, ry, color) {
      if (rx <= 0 || ry <= 0) return;
      if (color) g.fillStyle = color;
      const x0 = Math.floor(cx - rx);
      const x1 = Math.ceil(cx + rx);
      const y0 = Math.floor(cy - ry);
      const y1 = Math.ceil(cy + ry);
      for (let y = y0; y <= y1; y++) {
        const ny = (y - cy) / ry;
        const ny2 = ny * ny;
        if (ny2 > 1.0) continue;
        for (let x = x0; x <= x1; x++) {
          const nx = (x - cx) / rx;
          if (nx * nx + ny2 <= 1.0) {
            g.fillRect(x, y, 1, 1);
          }
        }
      }
    }

    function fillPoly(g, pts, color) {
      if (!pts || pts.length < 3) return;
      if (color) g.fillStyle = color;
      let minY = Infinity;
      let maxY = -Infinity;
      for (let i = 0; i < pts.length; i++) {
        if (pts[i][1] < minY) minY = pts[i][1];
        if (pts[i][1] > maxY) maxY = pts[i][1];
      }
      const yStart = Math.floor(minY);
      const yEnd = Math.ceil(maxY);
      for (let y = yStart; y <= yEnd; y++) {
        const scanY = y + 0.5;
        const xs = [];
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const yi = pts[i][1];
          const yj = pts[j][1];
          if ((yi <= scanY && yj > scanY) || (yj <= scanY && yi > scanY)) {
            const t = (scanY - yi) / (yj - yi);
            xs.push(pts[i][0] + t * (pts[j][0] - pts[i][0]));
          }
        }
        xs.sort((a, b) => a - b);
        for (let k = 0; k + 1 < xs.length; k += 2) {
          const x0 = Math.round(xs[k]);
          const x1 = Math.round(xs[k + 1]);
          if (x1 >= x0) g.fillRect(x0, y, x1 - x0 + 1, 1);
        }
      }
    }

    function drawLimb(g, x0, y0, x1, y1, r0, r1, color) {
      if (color) g.fillStyle = color;
      const dist = Math.hypot(x1 - x0, y1 - y0);
      const steps = Math.max(2, Math.ceil(dist * 2.2));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = x0 + (x1 - x0) * t;
        const cy = y0 + (y1 - y0) * t;
        const r = r0 + (r1 - r0) * t;
        if (r <= 0.65) {
          g.fillRect(Math.round(cx), Math.round(cy), 1, 1);
        } else {
          fillEllipse(g, cx, cy, r, r, null);
        }
      }
    }

    function ditherRect(g, x, y, w, h, color, parity) {
      if (color) g.fillStyle = color;
      const x0 = Math.round(x);
      const y0 = Math.round(y);
      const x1 = x0 + Math.round(w);
      const y1 = y0 + Math.round(h);
      const p = (parity | 0) & 1;
      for (let py = y0; py < y1; py++) {
        for (let px0 = x0; px0 < x1; px0++) {
          if (((px0 + py) & 1) === p) {
            g.fillRect(px0, py, 1, 1);
          }
        }
      }
    }

    function applyOutline(canvas, outlineColor) {
      const w = canvas.width;
      const h = canvas.height;
      const g = canvas.getContext('2d');
      const img = g.getImageData(0, 0, w, h);
      const src = img.data;
      const out = new Uint8ClampedArray(src);
      const hex = (outlineColor || '#181014').replace('#', '');
      const or = parseInt(hex.slice(0, 2), 16) || 24;
      const og = parseInt(hex.slice(2, 4), 16) || 16;
      const ob = parseInt(hex.slice(4, 6), 16) || 20;

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const idx = (y * w + x) * 4;
          if (src[idx + 3] >= 128) continue;
          const hit =
            (x > 0 && src[idx - 4 + 3] >= 128) ||
            (x + 1 < w && src[idx + 4 + 3] >= 128) ||
            (y > 0 && src[idx - w * 4 + 3] >= 128) ||
            (y + 1 < h && src[idx + w * 4 + 3] >= 128);
          if (hit) {
            out[idx] = or;
            out[idx + 1] = og;
            out[idx + 2] = ob;
            out[idx + 3] = 255;
          }
        }
      }
      img.data.set(out);
      g.putImageData(img, 0, 0);
      return canvas;
    }

    return { makeCanvas, px, fillEllipse, fillPoly, drawLimb, ditherRect, applyOutline };
  }

  function drawSparkle(api, g, x, y, coreColor, armColor) {
    api.px(g, x, y - 1, 1, 3, armColor);
    api.px(g, x - 1, y, 3, 1, armColor);
    api.px(g, x, y, 1, 1, coreColor);
  }

  // =========================================================================
  // 1. STORE PIXEL-ART ILLUSTRATIONS (32x32, 1px #181014 outlined)
  // =========================================================================

  /**
   * Stitched dark-saddle-leather & cedar Trail Gear Chest with hammered brass
   * corner straps, gold buckle clasp, and glowing star crest.
   */
  function renderTrailChestSprite(api) {
    const { c, g } = api.makeCanvas(32, 32);

    // Domed cedar & saddle-leather lid silhouette
    api.px(g, 7, 6, 18, 1, '#b86d37');
    api.px(g, 5, 7, 22, 1, '#a85f2c');
    api.px(g, 4, 8, 24, 6, '#8c4b22');

    // Warm sunlit cedar lid highlight & plank grooves
    api.px(g, 8, 7, 16, 1, '#cf8246');
    api.px(g, 6, 8, 20, 1, '#b56a33');
    api.px(g, 5, 10, 22, 1, '#633214');
    api.px(g, 4, 13, 24, 1, '#522610');
    api.ditherRect(g, 5, 9, 22, 1, '#9e5728', 0);

    // Lower chest body (rich cedar planks + leather depth)
    api.px(g, 4, 14, 24, 13, '#733b1a');
    api.px(g, 4, 14, 24, 1, '#2e160c'); // Lid-seam shadow
    api.px(g, 5, 15, 22, 1, '#8c4b23'); // Top front plank bevel
    api.px(g, 5, 18, 22, 1, '#4f2510'); // Mid plank groove
    api.px(g, 5, 22, 22, 1, '#4a220e'); // Lower plank groove
    api.px(g, 4, 25, 24, 2, '#4a2310'); // Grounded underside shadow
    api.ditherRect(g, 5, 19, 22, 3, '#633115', 1);

    // Stitched dark saddle-leather vertical straps (left & right)
    const drawStrap = (sx) => {
      api.px(g, sx, 7, 3, 20, '#3d2015');
      api.px(g, sx + 1, 7, 1, 20, '#542d1d');
      api.px(g, sx, 14, 3, 1, '#24110b');
      // Saddle-tan whip stitches along strap center
      for (let sy = 8; sy <= 25; sy += 2) {
        if (sy === 14) continue;
        api.px(g, sx + 1, sy, 1, 1, '#d49d62');
      }
      // Small brass buckle rivets near bottom of strap
      api.px(g, sx + 1, 24, 1, 1, '#f2c94c');
    };
    drawStrap(7);
    drawStrap(22);

    // Hammered brass corner straps & rivets
    // Top-left & top-right corner plates
    api.px(g, 4, 8, 3, 3, '#c78c28');
    api.px(g, 5, 7, 2, 2, '#e8b63a');
    api.px(g, 5, 8, 1, 1, '#fff2a6');
    api.px(g, 4, 10, 3, 1, '#825414');

    api.px(g, 25, 8, 3, 3, '#c78c28');
    api.px(g, 25, 7, 2, 2, '#e8b63a');
    api.px(g, 26, 8, 1, 1, '#fff2a6');
    api.px(g, 25, 10, 3, 1, '#825414');

    // Mid-seam side brass hinges
    api.px(g, 4, 13, 2, 3, '#d99e2e');
    api.px(g, 4, 13, 1, 1, '#ffe46b');
    api.px(g, 26, 13, 2, 3, '#d99e2e');
    api.px(g, 27, 13, 1, 1, '#ffe46b');

    // Bottom-left & bottom-right L-brackets
    api.px(g, 4, 23, 3, 4, '#c78c28');
    api.px(g, 4, 25, 5, 2, '#c78c28');
    api.px(g, 4, 23, 2, 1, '#f2c94c');
    api.px(g, 5, 25, 1, 1, '#fff2a6');
    api.px(g, 4, 26, 5, 1, '#7a4f12');

    api.px(g, 25, 23, 3, 4, '#c78c28');
    api.px(g, 23, 25, 5, 2, '#c78c28');
    api.px(g, 26, 23, 2, 1, '#f2c94c');
    api.px(g, 26, 25, 1, 1, '#fff2a6');
    api.px(g, 23, 26, 5, 1, '#7a4f12');

    // Glowing star crest emblem on upper lid center
    api.px(g, 13, 7, 6, 5, '#472312'); // Recessed medallion backing
    api.px(g, 14, 7, 4, 1, '#f59e0b');
    api.px(g, 15, 6, 2, 7, '#ffe047');
    api.px(g, 13, 9, 6, 2, '#ffe047');
    api.px(g, 14, 8, 4, 3, '#ffea75');
    api.px(g, 15, 9, 2, 1, '#fffce0');

    // Heavy gold buckle clasp across lid seam
    api.px(g, 13, 13, 6, 7, '#8f5810');
    api.px(g, 13, 13, 6, 6, '#e6a825');
    api.px(g, 14, 13, 4, 1, '#ffe875');
    api.px(g, 14, 14, 4, 4, '#5e340e');
    api.px(g, 15, 15, 2, 2, '#29140a'); // Keyhole recess
    api.px(g, 15, 14, 2, 1, '#ffd447'); // Clasp tongue
    api.px(g, 14, 18, 4, 1, '#ffd447');
    api.px(g, 13, 14, 1, 1, '#fff7bd');

    // Single-pass crisp 1px outer silhouette
    api.applyOutline(c, '#181014');

    // Subtle glowing star-crest glint pixels above the lid
    drawSparkle(api, g, 16, 3, '#fffbe0', '#ffd129');
    api.px(g, 10, 4, 1, 1, '#ffe066');
    api.px(g, 22, 4, 1, 1, '#ffe066');

    return c;
  }

  /**
   * Bundle of lush glowing emerald Andean mountain herbs tied with warm twine
   * + soft sunlit golden pollen sparkles.
   */
  function renderMountainHerbSprite(api) {
    const { c, g } = api.makeCanvas(32, 32);

    // Lower bundled stems fanning beneath the twine waist
    api.drawLimb(g, 16, 19, 11, 27, 1.1, 0.9, '#1f542d');
    api.drawLimb(g, 16, 19, 14, 28, 1.2, 1.0, '#2a703b');
    api.drawLimb(g, 16, 19, 17, 28, 1.2, 1.0, '#226132');
    api.drawLimb(g, 16, 19, 20, 27, 1.1, 0.9, '#1c4d29');
    // Fresh cut stem ends
    api.px(g, 11, 27, 1, 1, '#9bf08d');
    api.px(g, 14, 28, 1, 1, '#9bf08d');
    api.px(g, 17, 28, 1, 1, '#84db76');
    api.px(g, 20, 27, 1, 1, '#84db76');

    // Back-layer deep emerald Andean mountain leaves
    api.fillPoly(g, [[14, 19], [6, 14], [5, 9], [10, 10], [15, 16]], '#156334');
    api.fillPoly(g, [[18, 19], [26, 14], [27, 9], [22, 10], [17, 16]], '#156334');
    api.fillPoly(g, [[15, 18], [9, 9], [11, 5], [15, 8], [16, 16]], '#19753c');
    api.fillPoly(g, [[17, 18], [23, 9], [21, 5], [17, 8], [16, 16]], '#19753c');

    // Mid-layer rich emerald foliage blades
    api.fillPoly(g, [[15, 19], [7, 15], [7, 11], [12, 12], [16, 17]], '#22a34e');
    api.fillPoly(g, [[17, 19], [25, 15], [25, 11], [20, 12], [16, 17]], '#22a34e');
    api.fillPoly(g, [[16, 19], [12, 10], [16, 4], [20, 10]], '#27b858');

    // Front-layer sunlit glowing emerald leaves & central veins
    api.fillPoly(g, [[16, 18], [13, 11], [16, 6], [19, 11]], '#4be073');
    api.fillPoly(g, [[15, 19], [9, 14], [10, 12], [14, 14]], '#42d168');
    api.fillPoly(g, [[17, 19], [23, 14], [22, 12], [18, 14]], '#42d168');

    // Crisp luminous leaf highlights & glowing veins
    api.px(g, 16, 6, 1, 9, '#b8ffb0');
    api.px(g, 15, 9, 1, 2, '#86f592');
    api.px(g, 17, 10, 1, 2, '#73ed82');
    api.px(g, 10, 13, 2, 1, '#9ef79c');
    api.px(g, 20, 13, 2, 1, '#9ef79c');
    api.px(g, 11, 7, 1, 2, '#6be880');
    api.px(g, 20, 7, 1, 2, '#6be880');

    // Tiny golden Andean alpine flower buds tucked among the herbs
    api.px(g, 12, 8, 2, 2, '#ffe047');
    api.px(g, 12, 8, 1, 1, '#fffbe0');
    api.px(g, 19, 9, 2, 2, '#ffe047');
    api.px(g, 19, 9, 1, 1, '#fffbe0');
    api.px(g, 15, 14, 2, 1, '#ffe875');

    // Warm hemp twine binding around the waist + neat side knot & tails
    api.px(g, 12, 19, 8, 4, '#9c6632');
    api.px(g, 12, 19, 8, 1, '#e6b873');
    api.px(g, 13, 20, 6, 1, '#c9904c');
    api.px(g, 12, 21, 8, 1, '#e0b06a');
    api.px(g, 13, 22, 6, 1, '#7d4d22');
    // Twine diagonal twist detail
    api.px(g, 14, 19, 1, 3, '#b57b3b');
    api.px(g, 17, 19, 1, 3, '#b57b3b');
    // Knot & dangling ends on right
    api.px(g, 20, 20, 2, 2, '#d9a25b');
    api.px(g, 20, 20, 1, 1, '#f5d296');
    api.px(g, 21, 22, 2, 1, '#c28946');
    api.px(g, 22, 23, 1, 2, '#9c6632');

    // Crisp 1px outer silhouette
    api.applyOutline(c, '#181014');

    // Soft sunlit golden pollen sparkles floating gently around the leaves
    drawSparkle(api, g, 6, 6, '#fffbe0', '#ffd43b');
    drawSparkle(api, g, 26, 7, '#fffbe0', '#ffd43b');
    api.px(g, 4, 15, 1, 1, '#ffe066');
    api.px(g, 27, 17, 1, 1, '#ffe066');
    api.px(g, 9, 4, 1, 1, '#fff4b0');
    api.px(g, 23, 4, 1, 1, '#fff4b0');
    api.px(g, 8, 22, 1, 1, '#ffd43b');

    return c;
  }

  /**
   * Carved wooden Camp Supply Crate wrapped with crimson woven ribbon
   * & a golden sun-coin wax seal.
   */
  function renderCampSupplyCrateSprite(api) {
    const { c, g } = api.makeCanvas(32, 32);

    // Top beveled pine lid face
    api.px(g, 6, 8, 20, 3, '#c78a46');
    api.px(g, 7, 8, 18, 1, '#e0a963');
    api.px(g, 6, 10, 20, 1, '#8c5323');

    // Front wooden crate body
    api.px(g, 5, 11, 22, 16, '#9c5e2c');
    // Recessed horizontal carved wood planks
    api.px(g, 7, 12, 18, 14, '#8c5224');
    api.px(g, 7, 15, 18, 1, '#5e3315');
    api.px(g, 7, 19, 18, 1, '#5e3315');
    api.px(g, 7, 23, 18, 1, '#5e3315');
    api.ditherRect(g, 7, 12, 18, 14, '#7d461d', 0);

    // Chunky carved timber outer frame rails
    api.px(g, 5, 11, 2, 16, '#b37136'); // Left vertical rail
    api.px(g, 25, 11, 2, 16, '#a3642e'); // Right vertical rail
    api.px(g, 5, 11, 22, 2, '#bd7b3c'); // Top front rail
    api.px(g, 5, 25, 22, 2, '#78431b'); // Bottom rail
    api.px(g, 6, 11, 20, 1, '#d69754'); // Top rail glint

    // Forged iron corner nails
    const nail = (nx, ny) => {
      api.px(g, nx, ny, 2, 2, '#3d2820');
      api.px(g, nx, ny, 1, 1, '#9c8a7e');
    };
    nail(6, 12);
    nail(24, 12);
    nail(6, 24);
    nail(24, 24);

    // Crimson woven ribbon (vertical & horizontal bands)
    api.px(g, 14, 8, 4, 19, '#c7283b');
    api.px(g, 14, 8, 1, 19, '#eb4d5f');
    api.px(g, 17, 8, 1, 19, '#8c1726');

    api.px(g, 5, 16, 22, 4, '#c7283b');
    api.px(g, 5, 16, 22, 1, '#eb4d5f');
    api.px(g, 5, 19, 22, 1, '#8c1726');

    // Subtle woven gold thread stitch motif down the ribbon centers
    for (let y = 9; y <= 25; y += 2) {
      api.px(g, 15 + (y & 1), y, 1, 1, '#f2c249');
    }
    for (let x = 6; x <= 25; x += 2) {
      api.px(g, x, 17 + ((x >> 1) & 1), 1, 1, '#f2c249');
    }

    // Festive woven crimson bow perched on top of the crate
    api.fillEllipse(g, 11.5, 6.5, 3.0, 2.0, '#c7283b');
    api.fillEllipse(g, 20.5, 6.5, 3.0, 2.0, '#c7283b');
    api.px(g, 10, 5, 3, 1, '#ff6e7d');
    api.px(g, 19, 5, 3, 1, '#ff6e7d');
    api.px(g, 11, 7, 2, 1, '#8a1625');
    api.px(g, 19, 7, 2, 1, '#8a1625');
    // Center bow knot
    api.px(g, 14, 5, 4, 4, '#d93245');
    api.px(g, 15, 5, 2, 1, '#ff7886');
    api.px(g, 14, 8, 4, 1, '#8c1726');

    // Golden sun-coin wax seal stamped at ribbon crossroads
    api.fillEllipse(g, 15.5, 17.5, 4.2, 4.2, '#9e5d10');
    api.fillEllipse(g, 15.5, 17.5, 3.6, 3.6, '#f0b124');
    api.fillEllipse(g, 15.5, 17.0, 2.8, 2.6, '#ffd94a');
    // Sun rays & bright core
    api.px(g, 15, 15, 2, 5, '#fff3a8');
    api.px(g, 13, 17, 6, 2, '#fff3a8');
    api.px(g, 15, 17, 2, 2, '#fffde0');
    api.px(g, 13, 19, 2, 1, '#c98014');
    api.px(g, 17, 19, 2, 1, '#c98014');

    // Crisp 1px outer silhouette
    api.applyOutline(c, '#181014');

    // Warm sunlit sparkles near the ribbon bow
    drawSparkle(api, g, 6, 5, '#fffbe0', '#ffd43b');
    api.px(g, 26, 5, 1, 1, '#ffe066');
    api.px(g, 27, 7, 1, 1, '#fff4b0');

    return c;
  }

  function blitCrispToCanvas(targetCanvas, srcSprite) {
    if (!targetCanvas || !srcSprite) return;
    const g = targetCanvas.getContext('2d');
    if (!g) return;
    const w = targetCanvas.width || 72;
    const h = targetCanvas.height || 72;
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, w, h);

    // Exact integer upscale (e.g. 2x -> 64x64 centered inside 72x72) for razor-sharp pixels
    const scale = Math.max(1, Math.floor(Math.min(w / srcSprite.width, h / srcSprite.height)));
    const dw = srcSprite.width * scale;
    const dh = srcSprite.height * scale;
    const dx = Math.floor((w - dw) / 2);
    const dy = Math.floor((h - dh) / 2);
    g.drawImage(srcSprite, 0, 0, srcSprite.width, srcSprite.height, dx, dy, dw, dh);
  }

  function paintStoreArt() {
    const api = getCanvasApi();
    if (!storeArtCache) {
      storeArtCache = {
        pack: renderTrailChestSprite(api),
        herb: renderMountainHerbSprite(api),
        daily: renderCampSupplyCrateSprite(api),
      };
    }

    const packCanvas = document.getElementById('store-pack-canvas');
    if (packCanvas) blitCrispToCanvas(packCanvas, storeArtCache.pack);

    const herbCanvas = document.getElementById('store-herb-canvas');
    if (herbCanvas) blitCrispToCanvas(herbCanvas, storeArtCache.herb);

    const dailyCanvas = document.getElementById('store-daily-canvas');
    if (dailyCanvas) blitCrispToCanvas(dailyCanvas, storeArtCache.daily);
  }

  // =========================================================================
  // 2. TRAIL STORE MODAL REFRESH
  // =========================================================================
  function setTextById(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
    return el;
  }

  function updatePackButtonLabel(btnPack, packCost) {
    const labelText = `OPEN PACK ${packCost}`;
    const explicitLabel = document.getElementById('btn-pack-label');
    if (explicitLabel) {
      explicitLabel.textContent = labelText;
      return;
    }
    if (!btnPack) return;

    // Preserve any nested badge element if #btn-pack contains #badge-pack
    const badge = btnPack.querySelector('#badge-pack');
    if (badge) {
      let span = btnPack.querySelector('.pack-btn-label');
      if (!span) {
        Array.from(btnPack.childNodes).forEach((node) => {
          if (node !== badge) btnPack.removeChild(node);
        });
        span = document.createElement('span');
        span.className = 'pack-btn-label';
        btnPack.appendChild(span);
      }
      span.textContent = labelText;
    } else {
      btnPack.textContent = labelText;
    }
  }

  function refreshStoreModal(ctx) {
    if (!ctx || !ctx.profile) return;
    const profile = ctx.profile;
    const coins = Math.max(0, Number(profile.coins) || 0);
    const herbs = Math.max(0, Number(profile.reviveHearts) || 0);
    const packCost = typeof ctx.packCost === 'number' ? ctx.packCost : 15;
    const herbCost = typeof ctx.herbCost === 'number' ? ctx.herbCost : 12;
    const epicPity = Math.max(0, Number(profile.epicPity) || 0);
    const legPity = Math.max(0, Number(profile.legendaryPity) || 0);

    // Header balances
    setTextById('store-coins', String(coins));
    setTextById('store-herbs', String(herbs));

    // Pity counters & progress bars
    setTextById('pity-inline', `${epicPity}/10 · ${legPity}/35`);
    setTextById('store-epic-count', `${epicPity}/10`);
    setTextById('store-mythic-count', `${legPity}/35`);

    const epicFill = document.getElementById('store-epic-fill');
    if (epicFill) {
      epicFill.style.width = `${Math.min(100, Math.round((epicPity / 10) * 100))}%`;
    }
    const mythicFill = document.getElementById('store-mythic-fill');
    if (mythicFill) {
      mythicFill.style.width = `${Math.min(100, Math.round((legPity / 35) * 100))}%`;
    }

    // Trail Gear Pack card
    const canAffordPack = coins >= packCost;
    const btnPack = document.getElementById('btn-pack');
    if (btnPack) {
      btnPack.disabled = !canAffordPack;
      updatePackButtonLabel(btnPack, packCost);
    }
    const badgePack = document.getElementById('badge-pack');
    if (badgePack) {
      badgePack.classList.toggle('hidden', !canAffordPack);
    }
    const packHint = document.getElementById('store-pack-hint');
    if (packHint) {
      if (canAffordPack) {
        packHint.textContent = 'Ready to open!';
        packHint.classList.remove('need-more');
      } else {
        packHint.textContent = `Need ${packCost - coins} more Gold`;
        packHint.classList.add('need-more');
      }
    }

    // Second-Wind Herb card (combine owned count cleanly on one line so all 3 store cards fit comfortably!)
    const canAffordHerb = coins >= herbCost;
    const btnBuyHerb = document.getElementById('btn-buy-herb');
    if (btnBuyHerb) {
      btnBuyHerb.disabled = !canAffordHerb;
    }
    const herbHint = document.getElementById('store-herb-hint');
    if (herbHint) {
      if (canAffordHerb) {
        herbHint.textContent = `Owned: ${herbs} · Auto-offered on tumble!`;
        herbHint.classList.remove('need-more');
      } else {
        herbHint.textContent = `Owned: ${herbs} · Need ${herbCost - coins} more Gold`;
        herbHint.classList.add('need-more');
      }
    }

    // Daily Camp Supply card
    const dailyCard = document.getElementById('store-daily-card');
    if (dailyCard) {
      const canDaily = typeof ctx.canOfferDailyPull === 'function'
        ? Boolean(ctx.canOfferDailyPull())
        : Boolean(ctx.canOfferDailyPull);
      dailyCard.classList.toggle('hidden', !canDaily);
    }
  }

  // =========================================================================
  // 3. RIDERS & MOUNTS STABLES MODAL
  // =========================================================================
  function drawMountPreview(canvas, spr) {
    const g = canvas.getContext('2d');
    if (!g) return;
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, canvas.width, canvas.height);
    if (!spr || !spr.width || !spr.height) return;

    const pad = 4;
    const availW = Math.max(1, canvas.width - pad * 2);
    const availH = Math.max(1, canvas.height - pad * 2);
    const scale = Math.min(availW / spr.width, availH / spr.height);
    const dw = Math.round(spr.width * scale);
    const dh = Math.round(spr.height * scale);
    const dx = Math.floor((canvas.width - dw) / 2);
    const dy = Math.floor((canvas.height - dh) / 2);
    g.drawImage(spr, 0, 0, spr.width, spr.height, dx, dy, dw, dh);
  }

  function rebuildStablesModal(ctx) {
    if (!ctx || !ctx.profile) return;
    const profile = ctx.profile;
    const sprites = ctx.sprites;
    const mountsCatalog = Array.isArray(ctx.mountsCatalog) ? ctx.mountsCatalog : [];
    const coins = Math.max(0, Number(profile.coins) || 0);

    setTextById('stables-coins', String(coins));

    const grid = document.getElementById('stables-grid');
    if (!grid) return;
    grid.innerHTML = '';

    for (const m of mountsCatalog) {
      const unlocked = Boolean(profile.unlockedMounts && profile.unlockedMounts[m.id]);
      const isActive = profile.selectedMount === m.id;
      const bossSlain = !m.reqBoss || Boolean(profile.defeatedBosses && profile.defeatedBosses[m.reqBoss]);
      const canBuy = !unlocked && bossSlain && coins >= m.cost;

      const card = document.createElement('div');
      card.className = `mount-card${isActive ? ' active' : (unlocked ? '' : ' locked')}`;

      const prev = document.createElement('canvas');
      prev.width = 96;
      prev.height = 84;
      const spr = sprites && sprites.mounts && sprites.mounts[m.id] ? sprites.mounts[m.id].preview : null;
      drawMountPreview(prev, spr);
      card.appendChild(prev);

      const title = document.createElement('div');
      title.className = 'mount-title';
      title.textContent = m.name;
      card.appendChild(title);

      const meta = document.createElement('div');
      meta.className = 'mount-meta';
      meta.textContent = `${m.rider} · ${m.weaponLabel}`;
      card.appendChild(meta);

      const perk = document.createElement('div');
      perk.className = 'mount-perk';
      perk.textContent = MOUNT_PERKS[m.id] || m.perk || '';
      card.appendChild(perk);

      const btn = document.createElement('button');
      btn.type = 'button';

      if (isActive) {
        btn.className = 'btn btn-play mount-btn';
        btn.innerHTML = `${getIconSvg('check', 'ic-sm')}<span>RIDING</span>`;
        btn.disabled = true;
      } else if (unlocked) {
        btn.className = 'btn btn-play mount-btn';
        btn.textContent = 'RIDE';
        btn.addEventListener('click', () => {
          if (typeof ctx.onSelectMount === 'function') {
            ctx.onSelectMount(m.id);
          }
        });
      } else if (!bossSlain) {
        btn.className = 'btn btn-subtle mount-btn';
        btn.innerHTML = `${getIconSvg('lock', 'ic-sm')}<span>${m.reqBossLabel}</span>`;
        btn.disabled = true;
      } else {
        btn.className = 'btn btn-pack mount-btn';
        btn.innerHTML = `${getIconSvg('coin', 'ic-sm')}<span>${m.cost} UNLOCK</span>`;
        btn.disabled = !canBuy;
        btn.addEventListener('click', () => {
          if (coins < m.cost) return;
          if (typeof ctx.onUnlockMount === 'function') {
            ctx.onUnlockMount(m);
          }
        });
      }

      card.appendChild(btn);
      grid.appendChild(card);
    }
  }

  // =========================================================================
  // 4. TRAIL GEAR WARDROBE MODAL
  // =========================================================================
  function fallbackDrawItemPreview(targetCanvas, item, sprites) {
    const g = targetCanvas.getContext('2d');
    if (!g) return;
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
    const spr = sprites && typeof sprites.getCosmeticSprite === 'function'
      ? sprites.getCosmeticSprite(item)
      : null;
    if (!spr || !spr.width || !spr.height) return;
    const scale = Math.max(
      2,
      Math.floor(Math.min(targetCanvas.width / spr.width, targetCanvas.height / spr.height) * 0.78)
    );
    const dw = spr.width * scale;
    const dh = spr.height * scale;
    g.drawImage(spr, Math.floor((targetCanvas.width - dw) / 2), Math.floor((targetCanvas.height - dh) / 2), dw, dh);
  }

  function rebuildWardrobeModal(ctx, activeSlot) {
    if (!ctx || !ctx.profile) return;
    const profile = ctx.profile;
    const cosmetics = Array.isArray(ctx.cosmetics) ? ctx.cosmetics : [];
    const ownedMap = profile.owned || {};
    const equippedMap = profile.equipped || {};
    const currentSlot = WARDROBE_SLOTS.includes(activeSlot) ? activeSlot : 'All';

    // Resolve all owned cosmetic items & slot counts
    const ownedItems = [];
    const slotCounts = { All: 0, Head: 0, Face: 0, Back: 0, Trail: 0, Aura: 0 };
    const ownedIds = Object.keys(ownedMap);
    for (const id of ownedIds) {
      if (!ownedMap[id]) continue;
      const item = cosmetics.find((c) => c.id === id);
      if (!item) continue;
      ownedItems.push(item);
      slotCounts.All += 1;
      if (Object.prototype.hasOwnProperty.call(slotCounts, item.slot)) {
        slotCounts[item.slot] += 1;
      }
    }

    // Populate filter pill tabs
    const tabsEl = document.getElementById('wardrobe-tabs');
    if (tabsEl) {
      tabsEl.innerHTML = '';
      for (const slot of WARDROBE_SLOTS) {
        const count = slotCounts[slot] || 0;
        const tab = document.createElement('button');
        tab.type = 'button';
        tab.className = `tab-pill${slot === currentSlot ? ' active' : ''}`;
        tab.dataset.slot = slot;
        tab.setAttribute('aria-pressed', slot === currentSlot ? 'true' : 'false');
        tab.textContent = count > 0 ? `${slot} (${count})` : slot;
        tab.addEventListener('click', () => {
          if (typeof ctx.onSelectSlot === 'function') {
            ctx.onSelectSlot(slot);
          }
        });
        tabsEl.appendChild(tab);
      }
    }

    // Populate filtered wardrobe grid
    const grid = document.getElementById('wardrobe-grid');
    if (!grid) return;
    grid.innerHTML = '';

    const filtered = currentSlot === 'All'
      ? ownedItems
      : ownedItems.filter((item) => item.slot === currentSlot);

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'wardrobe-empty';

      const msg = document.createElement('p');
      msg.className = 'wardrobe-empty-text';
      msg.textContent = currentSlot === 'All'
        ? 'No gear here yet! Open Trail Packs in the Store to collect hats, masks, cloaks, trails, and auras.'
        : `No ${currentSlot} gear owned yet.`;
      empty.appendChild(msg);

      const storeBtn = document.createElement('button');
      storeBtn.type = 'button';
      storeBtn.className = 'btn btn-store';
      storeBtn.innerHTML = `${getIconSvg('store', 'ic-sm')}<span>OPEN TRAIL STORE</span>`;
      storeBtn.addEventListener('click', () => {
        if (typeof ctx.onOpenStore === 'function') {
          ctx.onOpenStore();
        }
      });
      empty.appendChild(storeBtn);

      grid.appendChild(empty);
      return;
    }

    for (const item of filtered) {
      const isEq = equippedMap[item.slot] === item.id;
      const lv = Math.max(1, Math.min(3, Number(ownedMap[item.id]) || 1));

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `cosmetic-card rarity-${item.rarity}${isEq ? ' equipped' : ''}`;

      const thumb = document.createElement('canvas');
      thumb.width = 64;
      thumb.height = 64;
      if (typeof ctx.drawItemPreview === 'function') {
        ctx.drawItemPreview(thumb, item);
      } else {
        fallbackDrawItemPreview(thumb, item, ctx.sprites);
      }
      card.appendChild(thumb);

      const nameEl = document.createElement('div');
      nameEl.className = 'cosmetic-name';
      nameEl.textContent = item.name;
      card.appendChild(nameEl);

      const slotEl = document.createElement('div');
      slotEl.className = 'cosmetic-slot';
      const displayRarity = item.rarity === 'Legendary' ? 'Mythic' : item.rarity;
      slotEl.textContent = `${item.slot} · ${displayRarity}`;
      card.appendChild(slotEl);

      const starsEl = document.createElement('div');
      starsEl.className = 'cosmetic-stars';
      starsEl.innerHTML = getStarsHtml(lv, 3, 'ic-xs');
      card.appendChild(starsEl);

      if (isEq) {
        const chk = document.createElement('span');
        chk.className = 'equipped-check';
        chk.innerHTML = getIconSvg('check', 'ic-xs');
        card.appendChild(chk);
      }

      card.addEventListener('click', () => {
        if (typeof ctx.onToggleEquip === 'function') {
          ctx.onToggleEquip(item, isEq);
        }
      });

      grid.appendChild(card);
    }
  }

  global.HappyLlamaUI = {
    paintStoreArt,
    refreshStoreModal,
    rebuildStablesModal,
    rebuildWardrobeModal,
  };
})(window);
