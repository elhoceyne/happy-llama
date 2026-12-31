/**
 * Shared 270p Pixel-Art Drawing Toolkit for Happy Llama (`window.HappyLlamaCanvas`).
 * Provides crisp integer-snapped organic primitives + single-pass outer silhouette outlining
 * so modular mount, rider, weapon, obstacle, and boss sprites look detailed yet uncluttered.
 */
(function (global) {
  'use strict';

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    return { c, g };
  }

  function cloneCanvas(src) {
    const { c, g } = makeCanvas(src.width, src.height);
    g.drawImage(src, 0, 0);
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

  /**
   * Draws a smooth tapered anatomical limb segment from (x0,y0) radius r0 to (x1,y1) radius r1.
   */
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

  /**
   * Subtle 50% checkerboard dither texture inside a rectangle for tactile wool/fur/stone/bark shading.
   */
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

  function hexToRgba(hex) {
    const h = (hex || '#181014').replace('#', '');
    return [
      parseInt(h.slice(0, 2), 16) || 24,
      parseInt(h.slice(2, 4), 16) || 16,
      parseInt(h.slice(4, 6), 16) || 20,
      255,
    ];
  }

  /**
   * Single-pass crisp 1px 4-neighbor outer silhouette contour.
   * Paints outlineColor on transparent pixels bordering any opaque pixel (alpha >= 128).
   */
  function applyOutline(canvas, outlineColor) {
    const w = canvas.width;
    const h = canvas.height;
    const g = canvas.getContext('2d');
    const img = g.getImageData(0, 0, w, h);
    const src = img.data;
    const out = new Uint8ClampedArray(src);
    const [or, og, ob, oa] = hexToRgba(outlineColor || '#181014');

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
          out[idx + 3] = oa;
        }
      }
    }
    img.data.set(out);
    g.putImageData(img, 0, 0);
    return canvas;
  }

  global.HappyLlamaCanvas = {
    makeCanvas,
    cloneCanvas,
    px,
    fillEllipse,
    fillPoly,
    drawLimb,
    ditherRect,
    applyOutline,
  };
})(window);
