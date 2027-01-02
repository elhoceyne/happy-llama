/**
 * 270p+ Realistic Pixel-Art Biome & Atmospheric Engine for Happy Llama:
 * - Imperceptible continuous color interpolation (sky, mountains, mist, ground) across long runs
 * - Gradual Sun <-> Moon orbital arc so players naturally drift from sunset -> dusk -> starry night -> dawn
 * - Dramatic Biome Transition Set-Pieces:
 *   * Andean -> Sakura : Rolling golden-pink cloud bank sweep + weathered Pixel Torii Gate
 *   * Sakura -> Tundra : Dramatic dark Mountain Cave Tunnel (rock arch, stalactites, glowing ice crystals)
 *   * Tundra -> Neon   : Electric storm cloud + lightning flash into Cyberpunk Overpass Arch
 *   * Neon -> Andean   : Neon tunnel exit into warm Golden Dawn sunbreak!
 */
(function (global) {
  'use strict';

  const BAYER4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];

  function hexToRgb(hex) {
    const h = hex.replace('#', '');
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16),
    ];
  }

  function lerpRgb(a, b, t) {
    const r = Math.round(a[0] + (b[0] - a[0]) * t);
    const g = Math.round(a[1] + (b[1] - a[1]) * t);
    const bl = Math.round(a[2] + (b[2] - a[2]) * t);
    return `rgb(${r},${g},${bl})`;
  }

  function lerpHex(hexA, hexB, t) {
    if (t <= 0.001) return hexA;
    if (t >= 0.999) return hexB;
    return lerpRgb(hexToRgb(hexA), hexToRgb(hexB), t);
  }

  const BIOMES = [
    {
      id: 'andean',
      name: 'ANDEAN SUNSET',
      isNight: false,
      celestialHeight: 0.34, // Warm golden sun descending
      sky: ['#231942', '#3f265c', '#6e3562', '#a8485b', '#d96b4e', '#f49d52', '#ffd373', '#ffebad'],
      sunCore: '#fff9d6',
      sunGlowRgb: [255, 206, 102],
      mistRgb: [255, 198, 128],
      farLit: '#8f4c68', farShd: '#522a4d', snowCap: '#ffe8cc',
      midLit: '#b05b4c', midShd: '#6e353f',
      nearLit: '#618f45', nearShd: '#395e36',
      groundTop: '#6ac44d', groundHi: '#a4ed68', groundEdge: '#3e8537',
      groundSoil: '#7d462e', groundDeep: '#4a261b',
      weatherType: 'dust', weatherColor: '#ffe799',
      transitionStyle: 'cloud_torii', // Exiting Andean -> Entering Sakura
    },
    {
      id: 'sakura',
      name: 'SAKURA MEADOW',
      isNight: false,
      celestialHeight: 0.56, // Sun setting low into twilight as crescent moon begins peeking
      sky: ['#26234d', '#3e3870', '#625294', '#8e6ab0', '#bd82bd', '#e39ec9', '#fac2dc', '#ffe3ef'],
      sunCore: '#fff7fb',
      sunGlowRgb: [255, 185, 220],
      mistRgb: [255, 212, 232],
      farLit: '#7967a6', farShd: '#4d4178', snowCap: '#fff2fa',
      midLit: '#9a71ad', midShd: '#664982',
      nearLit: '#639e68', nearShd: '#3a6e4c',
      groundTop: '#5ac476', groundHi: '#96f09e', groundEdge: '#358250',
      groundSoil: '#694946', groundDeep: '#3d282b',
      weatherType: 'petals', weatherColor: '#ff96c5',
      transitionStyle: 'mountain_cave', // Exiting Sakura -> Entering Tundra via Mountain Cave!
    },
    {
      id: 'tundra',
      name: 'AURORA TUNDRA',
      isNight: true,
      celestialHeight: 0.28, // High luminous full moon + northern lights
      sky: ['#070d21', '#0c1838', '#132752', '#1c3b6e', '#26538a', '#3570a3', '#4f91ba', '#78b7d4'],
      sunCore: '#ebf8ff',
      sunGlowRgb: [84, 245, 200],
      mistRgb: [130, 214, 245],
      farLit: '#3a6294', farShd: '#1b3157', snowCap: '#e8f7ff',
      midLit: '#4c7aa8', midShd: '#284973',
      nearLit: '#7ba7cc', nearShd: '#4a7299',
      groundTop: '#eef9ff', groundHi: '#ffffff', groundEdge: '#a6d2ed',
      groundSoil: '#6893ba', groundDeep: '#3b5d82',
      weatherType: 'snow', weatherColor: '#ffffff',
      hasAurora: true,
      transitionStyle: 'storm_overpass', // Exiting Tundra -> Entering Neon City via lightning + overpass
    },
    {
      id: 'canyon',
      name: 'RED ROCK CANYON',
      isNight: true,
      celestialHeight: 0.42, // Warm amber desert moon over red sandstone mesas!
      sky: ['#0b091a', '#17122b', '#2b1b38', '#4a263b', '#6e353b', '#94483a', '#b86242', '#d98657'],
      sunCore: '#ffe6b3',
      sunGlowRgb: [255, 196, 110],
      mistRgb: [217, 134, 87],
      farLit: '#7a372e', farShd: '#451d24', snowCap: '#a8513a',
      midLit: '#964434', midShd: '#592528',
      nearLit: '#6e452b', nearShd: '#3d251b',
      groundTop: '#b87644', groundHi: '#e09f63', groundEdge: '#7d4928',
      groundSoil: '#542e1d', groundDeep: '#2e1710',
      weatherType: 'dust', weatherColor: '#ffd49e',
      isCity: false,
      isCanyon: true,
      transitionStyle: 'dawn_tunnel', // Exiting Red Canyon -> Emerging into Golden Andean Dawn!
    },
  ];

  // Precompute RGB arrays for fast smooth frame interpolation
  for (const b of BIOMES) {
    b.skyRgb = b.sky.map(hexToRgb);
  }

  function hashInt(n) {
    let x = (n * 374761393) | 0;
    x = ((x ^ (x >> 13)) * 1274126177) | 0;
    return ((x ^ (x >> 16)) >>> 0) / 4294967296;
  }

  class BiomeRenderer {
    constructor() {
      this.biomes = BIOMES;
      this.weatherParticles = Array.from({ length: 50 }, (_, i) => ({
        x: (i * 41) % 480,
        y: (i * 29) % 340,
        size: (i % 3 === 0) ? 2 : 1,
        phase: i * 0.65,
      }));
      this.birds = Array.from({ length: 5 }, (_, i) => ({
        x: 60 + i * 74,
        y: 36 + (i % 3) * 18,
        phase: i * 1.1,
      }));
      this.splashes = Array.from({ length: 10 }, (_, i) => ({
        x: i * 48,
        t: i * 0.17,
      }));
    }

    getBiome(index) {
      return this.biomes[((index % this.biomes.length) + this.biomes.length) % this.biomes.length];
    }

    updateWeather(dt, vw, vh, groundY, biome, speedMult) {
      for (const p of this.weatherParticles) {
        if (biome.weatherType === 'rain') {
          p.x -= 65 * speedMult * dt;
          p.y += 225 * dt;
        } else if (biome.weatherType === 'petals') {
          p.x -= (26 * speedMult + Math.sin(p.phase) * 10) * dt;
          p.y += (18 + Math.cos(p.phase) * 5) * dt;
          p.phase += dt * 3.2;
        } else if (biome.weatherType === 'snow') {
          p.x -= (18 * speedMult + Math.sin(p.phase) * 7) * dt;
          p.y += 22 * dt;
          p.phase += dt * 2.1;
        } else {
          p.x -= 22 * speedMult * dt;
          p.y += Math.sin(p.phase) * 6 * dt;
          p.phase += dt * 2.0;
        }
        if (p.x < -8) p.x = vw + 6;
        if (p.y > groundY + 4) { p.y = -4; p.x = Math.random() * vw; }
        if (p.y < -8) p.y = groundY - 8;
      }

      for (const b of this.birds) {
        b.x -= (14 + speedMult * 6) * dt;
        b.phase += dt * 7;
        if (b.x < -16) { b.x = vw + 20; b.y = 28 + Math.random() * Math.max(30, groundY * 0.25); }
      }

      if (biome.isCity) {
        for (const s of this.splashes) {
          s.t += dt * 2.2;
          s.x -= 60 * speedMult * dt;
          if (s.t >= 1) { s.t = 0; s.x = Math.random() * vw; }
          if (s.x < -10) s.x = vw + 10;
        }
      }
    }

    /**
     * Draws continuously interpolated sky + imperceptible Sun <-> Moon orbital arc + parallax layers.
     * @param {number} biomeProgress01 Continuous progress [0..1) inside the current biome for seamless pre-blending!
     */
    drawBackground(g, vw, vh, groundY, scrollDist, biomeIdx, biomeProgress01, nowSec) {
      const cur = this.getBiome(biomeIdx);
      const nxt = this.getBiome(biomeIdx + 1);

      // Start smoothly blending sky & sun/moon during the final 35% of each biome so transitions feel organic!
      const blendT = biomeProgress01 > 0.65 ? (biomeProgress01 - 0.65) / 0.35 : 0;
      const smoothT = blendT * blendT * (3 - 2 * blendT);

      // 1. Continuously interpolated Bayer-dithered atmospheric sky
      this._drawBlendedDitheredSky(g, vw, groundY, cur, nxt, smoothT);

      // 2. Imperceptible Gradual Sun <-> Moon Orbital Arc!
      // Full continuous cycle phase across all 4 biomes: 0..2 = Sun arc (day/sunset/dusk), 2..4 = Moon arc (night/dawn)
      const cyclePos = ((biomeIdx % 4) + biomeProgress01); // 0..4
      this._drawContinuousSunAndMoon(g, vw, groundY, cyclePos, cur, nxt, smoothT);

      // 3. Gradual Starfield & Northern Lights Aurora Fade
      const nightStrength = (cur.isNight ? 1 : 0) * (1 - smoothT) + (nxt.isNight ? 1 : 0) * smoothT;
      if (nightStrength > 0.05) {
        for (let i = 0; i < 40; i++) {
          const sx = (i * 61 + 13) % vw;
          const sy = (i * 23 + 5) % Math.max(24, Math.floor(groundY * 0.56));
          const bright = ((Math.floor(nowSec * 2.5) + i) % 6) === 0;
          const alpha = (bright ? 0.95 : 0.50) * nightStrength;
          g.fillStyle = `rgba(235, 245, 255, ${alpha.toFixed(2)})`;
          g.fillRect(sx, sy, 1, 1);
          if (bright && i % 4 === 0 && nightStrength > 0.4) {
            g.fillRect(sx - 1, sy, 3, 1);
            g.fillRect(sx, sy - 1, 1, 3);
          }
        }
      }

      const auroraStrength = (cur.hasAurora ? 1 : 0) * (1 - smoothT) + (nxt.hasAurora ? 1 : 0) * smoothT;
      if (auroraStrength > 0.05) {
        for (let x = 0; x < vw; x += 2) {
          const w1 = Math.sin(x * 0.022 + nowSec * 1.1) * 11 + Math.cos(x * 0.011 - nowSec * 0.7) * 8;
          const ay = Math.floor(groundY * 0.22 + w1);
          const colH = 22 + Math.floor(Math.sin(x * 0.04 + nowSec * 2) * 8);
          g.fillStyle = `rgba(72, 245, 192, ${(0.32 * auroraStrength).toFixed(2)})`;
          g.fillRect(x, ay, 2, colH);
          g.fillStyle = `rgba(148, 92, 255, ${(0.22 * auroraStrength).toFixed(2)})`;
          g.fillRect(x, ay + Math.floor(colH * 0.55), 2, Math.floor(colH * 0.65));
          if (x % 4 === 0) {
            g.fillStyle = `rgba(195, 255, 235, ${(0.45 * auroraStrength).toFixed(2)})`;
            g.fillRect(x, ay + colH - 3, 2, 3);
          }
        }
      }

      // 4. Rim-Lit Layered Pixel Clouds & Distant Birds
      if (!cur.isCity || smoothT > 0.5) {
        this._drawClouds(g, vw, groundY, scrollDist * 0.06, cur, nxt, smoothT);
        if (!cur.isNight && nightStrength < 0.5) {
          g.fillStyle = lerpHex(cur.farShd, nxt.farShd, smoothT);
          for (const b of this.birds) {
            const bx = Math.floor(b.x);
            const by = Math.floor(b.y);
            const flap = Math.sin(b.phase) > 0 ? -1 : 1;
            g.fillRect(bx, by, 2, 1);
            g.fillRect(bx - 2, by + flap, 2, 1);
            g.fillRect(bx + 2, by + flap, 2, 1);
          }
        }
      }

      // 5. Far Mountain Peaks / City Skyline (colors smoothly cross-tinted!)
      const farLit = lerpHex(cur.farLit, nxt.farLit, smoothT);
      const farShd = lerpHex(cur.farShd, nxt.farShd, smoothT);
      const snowCap = lerpHex(cur.snowCap, nxt.snowCap, smoothT);
      const midLit = lerpHex(cur.midLit, nxt.midLit, smoothT);
      const midShd = lerpHex(cur.midShd, nxt.midShd, smoothT);

      if (cur.isCity) {
        this._drawCityLayer(g, vw, groundY, scrollDist * 0.14, farShd, farLit, 92, 36, 1);
      } else {
        this._drawRidgedMountains(g, vw, groundY, scrollDist * 0.12, farLit, farShd, snowCap, 'far', cur.isCanyon);
      }

      // Blended Atmospheric Mist
      const mR = Math.round(cur.mistRgb[0] + (nxt.mistRgb[0] - cur.mistRgb[0]) * smoothT);
      const mG = Math.round(cur.mistRgb[1] + (nxt.mistRgb[1] - cur.mistRgb[1]) * smoothT);
      const mB = Math.round(cur.mistRgb[2] + (nxt.mistRgb[2] - cur.mistRgb[2]) * smoothT);
      g.fillStyle = `rgba(${mR},${mG},${mB},0.24)`;
      g.fillRect(0, groundY - 40, vw, 40);

      if (cur.isCity) {
        this._drawCityLayer(g, vw, groundY, scrollDist * 0.30, midShd, midLit, 60, 28, 2);
      } else {
        this._drawRidgedMountains(g, vw, groundY, scrollDist * 0.28, midLit, midShd, snowCap, 'mid', cur.isCanyon);
      }

      this._drawNearFoothills(g, vw, groundY, scrollDist * 0.45, cur, nxt, smoothT);
      this._drawNearProps(g, vw, groundY, scrollDist * 0.62, cur, nowSec);

      // Subtle atmospheric figure-ground veil behind the active running lane so the Llama,
      // red/amber hazards, lime/gold trampolines, and coins pop with unmistakable contrast!
      g.fillStyle = `rgba(${mR},${mG},${mB},0.14)`;
      g.fillRect(0, groundY - 64, vw, 64);
    }

    /**
     * Renders dramatic foreground cinematic biome transition set-pieces!
     * @param {object|null} transition { active, style, progress01, nextName }
     */
    drawTransitionForeground(g, vw, vh, groundY, transition, nowSec) {
      if (!transition || !transition.active) return;
      const p = transition.progress01; // 0.0 -> 1.0 (biome swaps at p = 0.50!)
      const env = Math.sin(p * Math.PI); // 0 -> 1 at peak -> 0

      if (transition.style === 'mountain_cave' || transition.style === 'dawn_tunnel') {
        // DRAMATIC NATURAL MOUNTAIN CAVE / SANDSTONE CAVERN PASSAGE!
        const isCave = transition.style === 'mountain_cave';
        const rockDark = isCave ? '#17111c' : '#261414';
        const rockMid = isCave ? '#33283b' : '#4f2820';
        const rockHi = isCave ? '#ffe082' : '#ffb74d';

        const roofDrop = Math.floor(env * (groundY - 58));
        if (roofDrop > 2) {
          g.fillStyle = rockDark;
          g.fillRect(0, 0, vw, roofDrop);
          g.fillStyle = rockMid;
          g.fillRect(0, Math.max(0, roofDrop - 10), vw, 10);

          const beamStep = 26;
          const scrollOff = Math.floor(p * 320) % beamStep;
          for (let x = -scrollOff; x < vw + beamStep; x += beamStep) {
            const stalH = 8 + ((Math.abs(x * 7) % 14));
            g.fillStyle = rockDark;
            g.fillRect(x, roofDrop - 2, 10, stalH);
            g.fillStyle = rockMid;
            g.fillRect(x + 2, roofDrop - 2, 6, Math.max(4, stalH - 4));
            // Natural amber quartz / torch-lit rock rim
            g.fillStyle = rockHi;
            g.fillRect(x + 4, roofDrop + stalH - 5, 2, 4);
          }
        }

        const darkAlpha = Math.pow(env, 1.3) * 0.68;
        g.fillStyle = `rgba(14, 10, 18, ${darkAlpha.toFixed(2)})`;
        g.fillRect(0, 0, vw, vh);

        // Warm amber dust & firefly glints drifting inside the cavern
        if (env > 0.35) {
          for (let i = 0; i < 14; i++) {
            const cx = Math.floor(((i * 53 - p * 380) % vw + vw) % vw);
            const cy = Math.floor(roofDrop + 6 + (i * 19) % Math.max(20, groundY - roofDrop - 12));
            g.fillStyle = (i % 2 === 0) ? '#ffe082' : '#ffb74d';
            g.fillRect(cx, cy, 2, 2);
          }
        }
      } else if (transition.style === 'cloud_torii') {
        // DRAMATIC ROLLING CLOUD BANK SWEEP + WEATHERED PIXEL TORII ARCH!
        const cloudX = Math.floor(vw * 1.25 - p * (vw * 2.5));
        // Thick multi-layered rolling mist clouds sweeping across the valley
        g.fillStyle = `rgba(255, 232, 240, ${(env * 0.72).toFixed(2)})`;
        for (let i = 0; i < 7; i++) {
          const cx = cloudX + i * 36 - 80;
          const cy = Math.floor(groundY * 0.45 + Math.sin(i * 1.4) * 34);
          this._fillCircle(g, cx, cy, Math.floor(28 + env * 22));
        }

        // Sweeping crimson Pixel Torii Gate rushing past at midpoint!
        const gateX = Math.floor(vw + 40 - p * (vw + 120));
        g.fillStyle = '#24182b';
        g.fillRect(gateX, groundY - 82, 10, 82);
        g.fillRect(gateX + 48, groundY - 82, 10, 82);
        g.fillRect(gateX - 12, groundY - 88, 82, 10);
        g.fillRect(gateX - 4, groundY - 72, 66, 7);
        g.fillStyle = '#d9264b';
        g.fillRect(gateX + 2, groundY - 80, 6, 80);
        g.fillRect(gateX + 50, groundY - 80, 6, 80);
        g.fillRect(gateX - 10, groundY - 86, 78, 6);
        g.fillRect(gateX - 2, groundY - 70, 62, 4);
      } else if (transition.style === 'storm_overpass') {
        // DRAMATIC STORM CLOUD + LIGHTNING FLASH + CYBERPUNK OVERPASS ARCH!
        // Dark thunderhead ceiling
        const cloudDrop = Math.floor(env * 62);
        g.fillStyle = `rgba(18, 12, 38, ${(env * 0.78).toFixed(2)})`;
        g.fillRect(0, 0, vw, cloudDrop);

        // Crisp electric lightning flash right near midpoint (0.44..0.56)
        const flashDist = Math.abs(p - 0.50);
        if (flashDist < 0.08) {
          const flashAlpha = (1 - flashDist / 0.08) * 0.75;
          g.fillStyle = `rgba(210, 248, 255, ${flashAlpha.toFixed(2)})`;
          g.fillRect(0, 0, vw, vh);
          // Jagged pixel lightning bolt
          let lx = Math.floor(vw * 0.65);
          g.fillStyle = '#ffffff';
          for (let ly = 0; ly < groundY; ly += 8) {
            lx += ((ly % 16 === 0) ? -5 : 6);
            g.fillRect(lx, ly, 3, 9);
          }
        }

        // Natural Red-Sandstone Canyon Cliff Pillar sweeping past
        const cliffX = Math.floor(vw + 50 - p * (vw + 150));
        g.fillStyle = '#291512';
        g.fillRect(cliffX, 0, 18, groundY);
        g.fillStyle = '#6e3428';
        g.fillRect(cliffX + 3, 0, 11, groundY);
        g.fillStyle = '#a8553b';
        g.fillRect(cliffX + 4, 8, 3, groundY - 12);
      }
    }

    drawGround(g, vw, vh, groundY, scrollDist, biome) {
      const tile = 24;
      const offset = Math.floor(scrollDist) % tile;

      g.fillStyle = biome.groundDeep;
      g.fillRect(0, groundY + 14, vw, vh - groundY);
      g.fillStyle = biome.groundSoil;
      g.fillRect(0, groundY + 5, vw, 11);
      g.fillStyle = biome.groundEdge;
      g.fillRect(0, groundY + 4, vw, 3);
      g.fillStyle = biome.groundTop;
      g.fillRect(0, groundY, vw, 5);
      g.fillStyle = biome.groundHi;
      g.fillRect(0, groundY, vw, 2);

      for (let x = -offset; x < vw + tile; x += tile) {
        const idx = Math.floor((scrollDist + x) / tile);
        if (biome.isCity) {
          g.fillStyle = '#ffe047';
          g.fillRect(x + 4, groundY + 9, 10, 2);
          g.fillStyle = (idx % 2 === 0) ? 'rgba(76, 232, 255, 0.35)' : 'rgba(255, 71, 214, 0.35)';
          g.fillRect(x + 2, groundY + 2, 16, 2);
          g.fillRect(x + 6, groundY + 15, 12, 3);
        } else {
          g.fillStyle = biome.groundEdge;
          g.fillRect(x + 3, groundY + 5, 5, 2);
          g.fillRect(x + 14, groundY + 5, 4, 3);
          g.fillStyle = biome.groundDeep;
          g.fillRect(x + 6, groundY + 10, 4, 2);
          g.fillRect(x + 16, groundY + 12, 5, 2);
          g.fillStyle = biome.groundSoil;
          g.fillRect(x + 10, groundY + 18, 6, 3);

          g.fillStyle = biome.groundHi;
          g.fillRect(x + 2, groundY - 2, 1, 2);
          g.fillRect(x + 4, groundY - 1, 1, 1);
          g.fillRect(x + 13, groundY - 2, 1, 2);
          if (biome.id === 'andean' && (idx % 2 === 0)) {
            g.fillStyle = '#ffe047';
            g.fillRect(x + 8, groundY - 2, 2, 2);
          } else if (biome.id === 'sakura' && (idx % 2 === 0)) {
            g.fillStyle = '#ff96c5';
            g.fillRect(x + 9, groundY - 2, 2, 1);
            g.fillRect(x + 18, groundY - 1, 2, 1);
          }
        }
      }

      if (biome.isCity) {
        g.fillStyle = 'rgba(163, 247, 255, 0.55)';
        for (const s of this.splashes) {
          const rad = Math.floor(s.t * 5) + 1;
          g.fillRect(Math.floor(s.x - rad), groundY + 2, rad * 2, 1);
        }
      }
    }

    drawWeather(g, biome) {
      g.fillStyle = biome.weatherColor;
      for (const p of this.weatherParticles) {
        const px = Math.floor(p.x);
        const py = Math.floor(p.y);
        if (biome.weatherType === 'rain') {
          g.fillRect(px, py, 1, 7);
          g.fillRect(px + 1, py - 2, 1, 3);
        } else if (biome.weatherType === 'petals') {
          g.fillStyle = '#ff96c5';
          g.fillRect(px, py, 2, 2);
          g.fillStyle = '#ffd9eb';
          g.fillRect(px + 1, py, 1, 1);
        } else {
          g.fillRect(px, py, p.size, p.size);
        }
      }
    }

    _drawContinuousSunAndMoon(g, vw, groundY, cyclePos, cur, nxt, smoothT) {
      // Sun orbits slowly from high-right (cyclePos=0) down below horizon (cyclePos=2.1),
      // while Moon rises seamlessly from horizon (cyclePos=1.7) to high-left/center (cyclePos=2.7) and sets at dawn (cyclePos=4.0)!
      const horizonY = groundY + 18;
      const peakY = Math.floor(groundY * 0.24);

      // Sun arc (visible roughly cyclePos in [0..2.15] and [3.75..4.0])
      const sunAngle = (cyclePos / 4) * Math.PI * 2; // 0 = high afternoon, PI/2 = sunset, PI = midnight, 3PI/2 = dawn
      const sunElev = Math.cos(sunAngle - 0.55); // >0 above horizon
      if (sunElev > -0.15) {
        const sunX = Math.floor(vw * (0.76 - (cyclePos % 4) * 0.14));
        const sunY = Math.floor(horizonY - (sunElev + 0.15) * (horizonY - peakY) * 0.92);
        const sunVis = Math.max(0, Math.min(1, (sunElev + 0.15) * 1.4));
        g.fillStyle = `rgba(255, 206, 102, ${(0.22 * sunVis).toFixed(2)})`;
        this._fillCircle(g, sunX, sunY, 32);
        this._fillCircle(g, sunX, sunY, 20);
        g.fillStyle = `rgba(255, 249, 214, ${sunVis.toFixed(2)})`;
        this._fillCircle(g, sunX, sunY, 12);
      }

      // Moon arc (exact opposite phase: rises smoothly as sun sets!)
      const moonElev = -sunElev;
      if (moonElev > -0.15) {
        const moonX = Math.floor(vw * (0.28 + ((cyclePos + 2) % 4) * 0.14));
        const moonY = Math.floor(horizonY - (moonElev + 0.15) * (horizonY - peakY) * 0.92);
        const moonVis = Math.max(0, Math.min(1, (moonElev + 0.15) * 1.4));
        const glowRgb = cur.isCanyon ? [255, 196, 110] : [115, 240, 210];
        g.fillStyle = `rgba(${glowRgb[0]}, ${glowRgb[1]}, ${glowRgb[2]}, ${(0.20 * moonVis).toFixed(2)})`;
        this._fillCircle(g, moonX, moonY, 30);
        this._fillCircle(g, moonX, moonY, 19);
        g.fillStyle = `rgba(238, 249, 255, ${moonVis.toFixed(2)})`;
        this._fillCircle(g, moonX, moonY, 11);
        // Subtle pixel moon craters
        g.fillStyle = `rgba(176, 206, 232, ${(0.55 * moonVis).toFixed(2)})`;
        g.fillRect(moonX - 4, moonY - 3, 3, 3);
        g.fillRect(moonX + 2, moonY + 2, 4, 3);
      }
    }

    _drawBlendedDitheredSky(g, vw, groundY, cur, nxt, smoothT) {
      const bands = cur.skyRgb.length;
      const segH = groundY / (bands - 1);
      // Render 4px Bayer-dithered horizontal strips (fast & zero texture churn during continuous fade!)
      for (let y = 0; y < groundY; y++) {
        const f = y / segH;
        const idx = Math.min(bands - 2, Math.floor(f));
        const frac = f - idx;
        const colA = lerpRgb(cur.skyRgb[idx], nxt.skyRgb[idx], smoothT);
        const colB = lerpRgb(cur.skyRgb[idx + 1], nxt.skyRgb[idx + 1], smoothT);

        const rowB = BAYER4[y & 3];
        if (frac < 0.06) {
          g.fillStyle = colA;
          g.fillRect(0, y, vw, 1);
        } else if (frac > 0.94) {
          g.fillStyle = colB;
          g.fillRect(0, y, vw, 1);
        } else {
          g.fillStyle = colA;
          g.fillRect(0, y, vw, 1);
          g.fillStyle = colB;
          for (let bx = 0; bx < 4; bx++) {
            if (frac > (rowB[bx] + 0.5) / 16) {
              for (let x = bx; x < vw; x += 4) g.fillRect(x, y, 1, 1);
            }
          }
        }
      }
    }

    _drawClouds(g, vw, groundY, scroll, cur, nxt, smoothT) {
      const span = vw + 90;
      const hiA = cur.id === 'andean' ? '#ffebd1' : (cur.id === 'sakura' ? '#fff2f8' : '#d6eeff');
      const hiB = nxt.id === 'andean' ? '#ffebd1' : (nxt.id === 'sakura' ? '#fff2f8' : '#d6eeff');
      const shdA = cur.id === 'andean' ? '#db9384' : (cur.id === 'sakura' ? '#cfa1c4' : '#7ca4cc');
      const shdB = nxt.id === 'andean' ? '#db9384' : (nxt.id === 'sakura' ? '#cfa1c4' : '#7ca4cc');
      const hi = lerpHex(hiA, hiB, smoothT);
      const shd = lerpHex(shdA, shdB, smoothT);

      for (let i = 0; i < 5; i++) {
        const cx = Math.floor(((i * 98 + 20 - scroll) % span + span) % span - 45);
        const cy = Math.floor(groundY * (0.14 + (i % 3) * 0.12));
        g.fillStyle = shd;
        g.fillRect(cx + 2, cy + 4, 34, 5);
        g.fillRect(cx + 8, cy, 22, 6);
        g.fillStyle = hi;
        g.fillRect(cx + 4, cy + 2, 30, 4);
        g.fillRect(cx + 10, cy - 3, 18, 5);
        g.fillRect(cx + 15, cy - 5, 9, 3);
      }
    }

    _drawRidgedMountains(g, vw, groundY, scroll, litCol, shdCol, snowCap, depth, isMesa) {
      const spacing = depth === 'far' ? 76 : 58;
      const offset = Math.floor(scroll) % spacing;
      const startIdx = Math.floor(scroll / spacing);
      const maxH = depth === 'far' ? Math.floor(groundY * 0.50) : Math.floor(groundY * 0.30);

      for (let i = -1; i <= Math.ceil(vw / spacing) + 2; i++) {
        const id = startIdx + i;
        const peakX = i * spacing - offset + Math.floor(spacing * 0.5);
        const h = Math.floor(maxH * (0.62 + hashInt(id * 17 + (depth === 'far' ? 3 : 9)) * 0.42));
        const halfW = Math.floor(h * (depth === 'far' ? 1.15 : 1.35));
        const mesaCut = isMesa ? Math.floor(h * 0.30) : 0;

        for (let row = mesaCut; row < h; row++) {
          const y = groundY - h + row;
          const span = Math.max(1, Math.floor((row / h) * halfW));
          const ridgeShift = isMesa ? 0 : Math.floor(Math.sin(row * 0.16 + id) * 2.5);
          g.fillStyle = shdCol;
          g.fillRect(peakX - span, y, span + ridgeShift, 1);
          g.fillStyle = litCol;
          g.fillRect(peakX + ridgeShift, y, Math.max(1, span - ridgeShift), 1);

          if (!isMesa && depth === 'far' && row < Math.floor(h * 0.24)) {
            g.fillStyle = snowCap;
            g.fillRect(peakX + ridgeShift, y, Math.max(1, Math.floor((span - ridgeShift) * 0.95)), 1);
          } else if (isMesa && row < mesaCut + 3) {
            // Sun/moonlit flat red-sandstone mesa rim!
            g.fillStyle = snowCap;
            g.fillRect(peakX - span, y, span * 2, 1);
          }
        }
      }
    }

    _drawCityLayer(g, vw, groundY, scroll, shdCol, litCol, maxH, step, seed) {
      const offset = Math.floor(scroll) % step;
      const startIdx = Math.floor(scroll / step);
      for (let i = -1; i <= Math.ceil(vw / step) + 2; i++) {
        const id = startIdx + i;
        const x = i * step - offset;
        const h = Math.floor(maxH * (0.45 + hashInt(id * 31 + seed) * 0.65));
        const w = step - 2;
        g.fillStyle = shdCol;
        g.fillRect(x, groundY - h, w, h);
        g.fillStyle = litCol;
        g.fillRect(x + w - 4, groundY - h, 4, h);

        if (id % 3 === 0) {
          g.fillStyle = litCol;
          g.fillRect(x + Math.floor(w * 0.5), groundY - h - 10, 1, 10);
          g.fillStyle = '#ff425e';
          g.fillRect(x + Math.floor(w * 0.5), groundY - h - 11, 2, 2);
        }

        for (let wy = groundY - h + 4; wy < groundY - 8; wy += 5) {
          for (let wx = x + 3; wx < x + w - 5; wx += 4) {
            const r = hashInt(id * 101 + wx * 7 + wy * 13);
            if (r > 0.55) {
              g.fillStyle = r > 0.85 ? '#ff47d6' : (r > 0.70 ? '#4ce8ff' : '#ffe699');
              g.fillRect(wx, wy, 2, 3);
            }
          }
        }
      }
    }

    _drawNearFoothills(g, vw, groundY, scroll, cur, nxt, smoothT) {
      if (cur.isCity) return;
      const nearLit = lerpHex(cur.nearLit, nxt.nearLit, smoothT);
      const nearShd = lerpHex(cur.nearShd, nxt.nearShd, smoothT);
      for (let x = 0; x < vw; x += 2) {
        const wx = x + scroll;
        const h = Math.floor(14 + Math.sin(wx * 0.025) * 6 + Math.cos(wx * 0.011) * 5);
        g.fillStyle = nearShd;
        g.fillRect(x, groundY - h, 2, h);
        g.fillStyle = nearLit;
        g.fillRect(x, groundY - h, 2, 3);
      }
    }

    _drawNearProps(g, vw, groundY, scroll, biome) {
      const step = 84;
      const offset = Math.floor(scroll) % step;
      const startIdx = Math.floor(scroll / step);

      for (let i = -1; i <= Math.ceil(vw / step) + 2; i++) {
        const id = startIdx + i;
        if (Math.abs(id) % 2 !== 0) continue;
        const x = i * step - offset;

        if (biome.id === 'sakura') {
          g.fillStyle = '#472d2b';
          g.fillRect(x + 16, groundY - 22, 5, 22);
          g.fillRect(x + 12, groundY - 28, 6, 8);
          g.fillRect(x + 20, groundY - 26, 6, 5);
          g.fillStyle = '#6e4742';
          g.fillRect(x + 17, groundY - 21, 2, 20);
          g.fillStyle = '#d45b95';
          this._fillCircle(g, x + 18, groundY - 30, 14);
          this._fillCircle(g, x + 8, groundY - 26, 10);
          this._fillCircle(g, x + 28, groundY - 26, 10);
          g.fillStyle = '#ff94c2';
          this._fillCircle(g, x + 18, groundY - 33, 12);
          this._fillCircle(g, x + 9, groundY - 28, 8);
          this._fillCircle(g, x + 27, groundY - 29, 8);
          g.fillStyle = '#ffe0f0';
          this._fillCircle(g, x + 16, groundY - 37, 7);
          this._fillCircle(g, x + 25, groundY - 33, 5);
        } else if (biome.id === 'tundra') {
          g.fillStyle = '#3d2820';
          g.fillRect(x + 13, groundY - 10, 4, 10);
          for (let tier = 0; tier < 4; tier++) {
            const ty = groundY - 12 - tier * 8;
            const tw = 14 - tier * 3;
            g.fillStyle = '#184d47';
            g.fillRect(x + 15 - tw, ty, tw * 2, 7);
            g.fillStyle = '#287564';
            g.fillRect(x + 15 - tw + 2, ty - 2, tw * 2 - 4, 4);
            g.fillStyle = '#eef9ff';
            g.fillRect(x + 15 - tw + 2, ty - 3, tw * 2 - 4, 2);
          }
        } else if (biome.id === 'andean') {
          // Low weathered Andean stone terrace wall & highland tuft (stays <= 13px so foreground overhang arches stay 100% open!)
          g.fillStyle = '#4f323d';
          g.fillRect(x + 2, groundY - 10, 26, 10);
          g.fillRect(x + 7, groundY - 13, 14, 4);
          g.fillStyle = '#694649';
          g.fillRect(x + 3, groundY - 9, 10, 4);
          g.fillRect(x + 15, groundY - 9, 11, 4);
          g.fillRect(x + 8, groundY - 12, 11, 3);
          g.fillStyle = '#8a5d58';
          g.fillRect(x + 3, groundY - 9, 10, 1);
          g.fillRect(x + 15, groundY - 9, 11, 1);
          g.fillRect(x + 8, groundY - 12, 11, 1);
          g.fillStyle = '#456b3a';
          g.fillRect(x + 21, groundY - 11, 4, 2);
          g.fillRect(x + 4, groundY - 11, 3, 2);
        } else {
          // Moonlit Red-Rock Canyon Saguaro Cactus!
          g.fillStyle = '#1b3622';
          g.fillRect(x + 13, groundY - 30, 6, 30);
          g.fillRect(x + 7, groundY - 22, 6, 4);
          g.fillRect(x + 7, groundY - 28, 4, 8);
          g.fillRect(x + 19, groundY - 18, 6, 4);
          g.fillRect(x + 21, groundY - 26, 4, 10);
          g.fillStyle = '#366b3c';
          g.fillRect(x + 14, groundY - 29, 3, 29);
          g.fillRect(x + 8, groundY - 27, 2, 7);
          g.fillRect(x + 22, groundY - 25, 2, 8);
          g.fillStyle = '#6da65d';
          g.fillRect(x + 14, groundY - 29, 1, 22);
        }
      }
    }

    _fillCircle(g, cx, cy, r) {
      const r2 = r * r;
      for (let dy = -r; dy <= r; dy++) {
        const dx = Math.floor(Math.sqrt(Math.max(0, r2 - dy * dy)));
        g.fillRect(cx - dx, cy + dy, dx * 2 + 1, 1);
      }
    }
  }

  global.HappyLlamaBiomes = new BiomeRenderer();
})(window);
