/**
 * Natural Obstacles, Collectibles, Hazards & Wilderness Bosses for Happy Llama
 * (100% Natural Wilderness Edition).
 *
 * Exposes `window.HappyLlamaWorldSprites = { buildWorldSprites() }` using
 * `window.HappyLlamaCanvas` primitives with single-pass outer outlining so
 * every organic sprite reads cleanly against Bayer-dithered wilderness biomes.
 */
(function (global) {
  'use strict';

  const OUTLINE = '#181014';

  function getToolkit() {
    const H = global.HappyLlamaCanvas;
    if (!H) {
      throw new Error('HappyLlamaCanvas must be loaded before sprites-world.js');
    }
    return H;
  }

  // =========================================================================
  // LOCAL ORGANIC PIXEL HELPERS
  // =========================================================================

  function drawGrassTufts(H, g, yBase, xs, hi, mid, dark) {
    for (let i = 0; i < xs.length; i++) {
      const x = xs[i];
      H.px(g, x, yBase, 3, 1, dark);
      H.px(g, x, yBase - 1, 2, 1, mid);
      H.px(g, x + (i % 2), yBase - 2, 1, 2, hi);
      if (i % 2 === 0) {
        H.px(g, x + 2, yBase - 1, 1, 1, mid);
      }
    }
  }

  function drawSnowBase(H, g, yBase, x0, x1) {
    H.px(g, x0, yBase, x1 - x0 + 1, 1, '#9fcce8');
    H.px(g, x0 + 1, yBase - 1, Math.max(1, x1 - x0 - 1), 1, '#ddf4ff');
    for (let x = x0 + 2; x <= x1 - 2; x += 5) {
      H.px(g, x, yBase - 2, 3, 1, '#ffffff');
    }
  }

  function drawPebbleBase(H, g, yBase, xs, hi, mid, dark) {
    for (let i = 0; i < xs.length; i++) {
      const x = xs[i];
      H.px(g, x, yBase, 3, 1, dark);
      H.px(g, x, yBase - 1, 2, 1, i % 2 === 0 ? hi : mid);
    }
  }

  /**
   * Draws an unmistakable bright golden-tan hemp rope lashing knot at (cx, cy).
   */
  function drawRopeKnot(H, g, cx, cy, r) {
    const rad = r || 2.1;
    H.fillEllipse(g, cx, cy, rad + 0.3, rad + 0.2, '#855317');
    H.fillEllipse(g, cx - 0.2, cy - 0.2, rad - 0.1, rad - 0.2, '#dfa53a');
    H.px(g, cx - 1, cy - 1, 2, 1, '#ffea9c');
    H.px(g, cx, cy, 1, 1, '#a66d1f');
    H.px(g, cx - 1, cy + 1, 2, 1, '#f0be54');
  }

  /**
   * Draws a weathered timber log/beam with lit upper edge and shaded lower edge.
   */
  function drawTimberLog(H, g, x0, y0, x1, y1, r, hi, mid, dark) {
    H.drawLimb(g, x0, y0, x1, y1, r, r, dark);
    H.drawLimb(g, x0, y0 - 0.4, x1, y1 - 0.4, Math.max(0.6, r - 0.4), Math.max(0.6, r - 0.4), mid);
    H.drawLimb(g, x0, y0 - 0.9, x1, y1 - 0.9, Math.max(0.4, r - 1.0), Math.max(0.4, r - 1.0), hi);
  }

  // =========================================================================
  // 1. GROUND OBSTACLES (32x26) — [solidRockOrIce, breakableWoodBarricade]
  //    Grounded at y = 24 (outline sits cleanly on y = 25).
  // =========================================================================

  function buildAndeanSolid(H) {
    const { c, g } = H.makeCanvas(32, 26);

    // Layered faceted Andean granite boulder (x: 3..23, y: 7..24)
    H.fillPoly(g, [
      [3, 24], [4, 16], [8, 10], [14, 7], [20, 10], [23, 16], [24, 24],
    ], '#564f5e');
    // Sunlit upper-left granite plane
    H.fillPoly(g, [
      [4, 23], [5, 16], [8, 10], [14, 7], [16, 12], [13, 19], [9, 23],
    ], '#857d8c');
    // Warm sunlit crest ridge
    H.fillPoly(g, [
      [6, 15], [9, 10], [14, 7], [17, 9], [13, 12], [9, 15],
    ], '#c2b9be');
    H.px(g, 11, 8, 4, 1, '#e6dcd8');
    // Deep right shadow facet
    H.fillPoly(g, [
      [16, 12], [20, 10], [23, 16], [24, 24], [14, 24], [14, 18],
    ], '#403a4a');
    H.ditherRect(g, 14, 15, 7, 8, '#322d3b', 0);
    H.ditherRect(g, 6, 16, 6, 6, '#6e6775', 1);
    // Natural granite crevice crack
    H.px(g, 14, 11, 1, 3, '#28232e');
    H.px(g, 15, 14, 1, 4, '#28232e');
    H.px(g, 13, 18, 2, 1, '#28232e');
    H.px(g, 12, 19, 1, 3, '#28232e');

    // Prickly pear cactus growing from right rocky cleft (x: 19..28, y: 6..23)
    H.fillEllipse(g, 23, 18, 3.6, 4.6, '#2d6634');
    H.fillEllipse(g, 22.3, 17.5, 2.8, 3.8, '#4e9c49');
    H.fillEllipse(g, 21.5, 16.5, 1.3, 2.2, '#78c95b');
    // Upper angled cactus pad
    H.fillEllipse(g, 25.5, 11.5, 2.7, 3.5, '#2d6634');
    H.fillEllipse(g, 25.0, 11.0, 2.0, 2.9, '#56ab4e');
    H.px(g, 24, 9, 1, 3, '#88db67');
    // Tiny spines
    H.px(g, 21, 15, 1, 1, '#eef2be');
    H.px(g, 24, 18, 1, 1, '#eef2be');
    H.px(g, 26, 11, 1, 1, '#eef2be');
    // Prickly pear crimson-gold bloom
    H.px(g, 24, 7, 3, 2, '#d93d3d');
    H.px(g, 25, 6, 2, 2, '#ff7754');
    H.px(g, 25, 6, 1, 1, '#ffe478');

    // Grounded Andean soil & grass tufts at y = 24
    H.px(g, 3, 24, 24, 1, '#4f2d1e');
    H.px(g, 5, 23, 19, 1, '#75442d');
    drawGrassTufts(H, g, 24, [3, 9, 17, 24], '#a4ed68', '#6ac44d', '#3a7d34');

    return H.applyOutline(c, OUTLINE);
  }

  function buildAndeanBreakable(H) {
    const { c, g } = H.makeCanvas(32, 26);

    // Back diagonal cedar log
    drawTimberLog(H, g, 6, 23, 25, 8, 2.2, '#c9854d', '#91562d', '#542d18');
    // Center upright stake
    drawTimberLog(H, g, 15.5, 23, 15.5, 5, 2.0, '#d69558', '#995b30', '#593119');
    // Front diagonal crossed cedar log
    drawTimberLog(H, g, 25, 23, 7, 8, 2.2, '#d9985c', '#9e5f32', '#593119');
    // Horizontal cross-rail
    drawTimberLog(H, g, 4, 16.5, 27, 16.5, 1.8, '#dea062', '#a16234', '#5c331a');

    // Splintered wood-grain highlights & end-grain notches
    H.px(g, 15, 5, 2, 1, '#f0be82');
    H.px(g, 6, 7, 2, 1, '#edb679');
    H.px(g, 24, 7, 2, 1, '#edb679');
    H.px(g, 8, 16, 4, 1, '#754222');
    H.px(g, 20, 16, 4, 1, '#754222');

    // Bright golden-tan hemp rope cross-lashings (instant breakable wood readability!)
    drawRopeKnot(H, g, 15.5, 15.5, 2.6);
    drawRopeKnot(H, g, 10, 16.5, 1.8);
    drawRopeKnot(H, g, 21.5, 16.5, 1.8);

    // Grounded Andean dirt & grass tufts
    H.px(g, 4, 24, 24, 1, '#4f2d1e');
    drawGrassTufts(H, g, 24, [4, 12, 20, 26], '#a4ed68', '#6ac44d', '#3a7d34');

    return H.applyOutline(c, OUTLINE);
  }

  function buildSakuraSolid(H) {
    const { c, g } = H.makeCanvas(32, 26);

    // Broad river-stone base boulder
    H.fillEllipse(g, 15.5, 19.5, 11.5, 5.2, '#495261');
    H.fillEllipse(g, 14.5, 18.5, 10.2, 4.3, '#6e798a');
    H.fillEllipse(g, 12.5, 17.0, 7.2, 2.6, '#96a2b2');
    H.ditherRect(g, 16, 18, 9, 5, '#3b4352', 0);

    // Middle stacked cairn stone
    H.fillEllipse(g, 16.0, 12.8, 7.8, 4.0, '#4d5666');
    H.fillEllipse(g, 15.0, 12.0, 6.8, 3.2, '#788496');
    H.fillEllipse(g, 13.5, 10.8, 4.5, 1.8, '#a6b2c2');

    // Top balanced river pebble
    H.fillEllipse(g, 15.5, 7.5, 4.6, 2.6, '#535d6e');
    H.fillEllipse(g, 14.8, 6.9, 3.6, 1.9, '#8895a8');
    H.px(g, 13, 6, 4, 1, '#c0ccd9');

    // Lush emerald moss drapery over upper stones
    H.fillPoly(g, [
      [8, 12], [11, 9], [17, 9], [20, 11], [19, 13], [15, 12], [11, 14], [9, 15],
    ], '#357d44');
    H.px(g, 10, 10, 7, 2, '#5cc264');
    H.px(g, 11, 9, 4, 1, '#94eb88');
    H.px(g, 6, 16, 5, 2, '#3d8f4c');
    H.px(g, 7, 15, 3, 1, '#79d676');

    // Delicate fallen pink sakura petals resting on cairn
    H.px(g, 13, 5, 2, 1, '#ffcce3');
    H.px(g, 14, 6, 1, 1, '#ff8fc0');
    H.px(g, 20, 14, 2, 1, '#ffb8d8');
    H.px(g, 9, 17, 2, 1, '#ffcce3');

    // Grounded mossy pebbles & meadow grass
    H.px(g, 4, 24, 24, 1, '#3d282b');
    drawGrassTufts(H, g, 24, [4, 11, 20, 25], '#96f09e', '#5ac476', '#327849');

    return H.applyOutline(c, OUTLINE);
  }

  function buildSakuraBreakable(H) {
    const { c, g } = H.makeCanvas(32, 26);

    // Crossed weathered golden-olive bamboo stakes with beveled sharpened tips
    drawTimberLog(H, g, 6, 23, 12, 6, 1.9, '#e6d483', '#b8a24d', '#6e5e26');
    drawTimberLog(H, g, 25, 23, 19, 6, 1.9, '#e6d483', '#b8a24d', '#6e5e26');
    drawTimberLog(H, g, 12, 23, 24, 7, 1.8, '#ded07c', '#ad9845', '#695922');
    drawTimberLog(H, g, 19, 23, 7, 7, 1.8, '#e8d787', '#b5a04a', '#6e5e26');
    // Horizontal bamboo cross-bar
    drawTimberLog(H, g, 4, 15.5, 27, 15.5, 1.6, '#f0df92', '#bfa952', '#706026');

    // Crisp bamboo node rings
    H.px(g, 8, 12, 3, 1, '#54471c');
    H.px(g, 19, 11, 3, 1, '#54471c');
    H.px(g, 10, 19, 3, 1, '#54471c');
    H.px(g, 19, 19, 3, 1, '#54471c');
    H.px(g, 15, 14, 1, 3, '#54471c');

    // Bright golden-tan hemp rope lashings + dangling tie ends
    drawRopeKnot(H, g, 10, 15.5, 2.2);
    drawRopeKnot(H, g, 21, 15.5, 2.2);
    drawRopeKnot(H, g, 15.5, 12.5, 2.1);
    H.px(g, 15, 15, 1, 3, '#e3ad42');

    // Grounded grass & pebbles
    H.px(g, 4, 24, 24, 1, '#3d282b');
    drawGrassTufts(H, g, 24, [4, 13, 21, 26], '#96f09e', '#5ac476', '#327849');

    return H.applyOutline(c, OUTLINE);
  }

  function buildTundraSolid(H) {
    const { c, g } = H.makeCanvas(32, 26);

    // Left angled glacier ice shard
    H.fillPoly(g, [
      [4, 23], [5, 14], [9, 9], [13, 14], [12, 23],
    ], '#2c72ad');
    H.fillPoly(g, [
      [5, 22], [6, 14], [9, 9], [10, 16], [8, 22],
    ], '#85d9fa');
    H.px(g, 8, 10, 1, 4, '#ffffff');

    // Right angled glacier shard
    H.fillPoly(g, [
      [19, 23], [21, 11], [25, 8], [27, 15], [27, 23],
    ], '#1f5387');
    H.fillPoly(g, [
      [20, 22], [21, 11], [25, 8], [24, 16], [22, 22],
    ], '#5cb8eb');
    H.px(g, 24, 9, 1, 4, '#e6faff');

    // Towering center crystalline glacier crag
    H.fillPoly(g, [
      [8, 23], [10, 11], [16, 4], [21, 10], [23, 23],
    ], '#2c72ad');
    // Sunlit left ice facet
    H.fillPoly(g, [
      [9, 22], [11, 11], [16, 4], [16, 15], [14, 22],
    ], '#7fd6fa');
    // Specular ridge & crystalline sheen
    H.fillPoly(g, [
      [11, 12], [16, 4], [17, 7], [13, 14],
    ], '#dff8ff');
    H.px(g, 15, 5, 2, 3, '#ffffff');
    // Deep cobalt right facet + internal fracture glints
    H.fillPoly(g, [
      [16, 15], [17, 7], [21, 10], [23, 23], [15, 23],
    ], '#1c4a7a');
    H.ditherRect(g, 16, 13, 5, 8, '#28649e', 1);
    H.px(g, 14, 12, 1, 4, '#ffffff');
    H.px(g, 18, 13, 1, 3, '#b8efff');
    H.px(g, 12, 18, 2, 1, '#e6fbff');

    // Packed snowdrift grounded at y = 24
    drawSnowBase(H, g, 24, 3, 28);

    return H.applyOutline(c, OUTLINE);
  }

  function buildTundraBreakable(H) {
    const { c, g } = H.makeCanvas(32, 26);

    // Warm weathered pine/driftwood barricade (clear warm contrast against cold blue ice!)
    drawTimberLog(H, g, 5, 23, 25, 7, 2.1, '#c98e5b', '#8f5b36', '#52311d');
    drawTimberLog(H, g, 26, 23, 6, 7, 2.1, '#d19762', '#96613a', '#57351f');
    drawTimberLog(H, g, 4, 15.5, 27, 15.5, 1.8, '#d49a66', '#99633c', '#593620');
    drawTimberLog(H, g, 15.5, 23, 15.5, 6, 1.7, '#c78c59', '#8c5935', '#4f2f1b');

    // Subtle snow frosting on top edges only so wood stays dominant
    H.px(g, 6, 6, 3, 1, '#eef9ff');
    H.px(g, 22, 6, 3, 1, '#eef9ff');
    H.px(g, 14, 5, 3, 1, '#ffffff');
    H.px(g, 5, 14, 4, 1, '#d9f2ff');
    H.px(g, 22, 14, 4, 1, '#d9f2ff');

    // Bright golden-tan hemp rope lashings
    drawRopeKnot(H, g, 15.5, 14.8, 2.5);
    drawRopeKnot(H, g, 9.5, 15.5, 1.8);
    drawRopeKnot(H, g, 21.5, 15.5, 1.8);

    // Snow tufts grounded at y = 24
    drawSnowBase(H, g, 24, 3, 28);

    return H.applyOutline(c, OUTLINE);
  }

  function buildCanyonSolid(H) {
    const { c, g } = H.makeCanvas(32, 26);

    // Stratified red-sandstone boulder (x: 3..21, y: 8..24)
    H.fillPoly(g, [
      [3, 24], [4, 15], [7, 10], [13, 8], [19, 10], [21, 16], [22, 24],
    ], '#9e402c');
    // Horizontal sedimentary sandstone bands
    H.px(g, 7, 10, 12, 2, '#e39656');
    H.px(g, 5, 14, 15, 2, '#c9653a');
    H.px(g, 4, 18, 17, 2, '#7a2b24');
    H.px(g, 4, 21, 17, 2, '#b55132');
    // Sunlit top ochre ridge
    H.fillPoly(g, [
      [7, 10], [13, 8], [18, 10], [14, 11], [8, 12],
    ], '#f5be7a');
    // Right shadow plane
    H.fillPoly(g, [
      [15, 10], [19, 10], [21, 16], [22, 24], [15, 24],
    ], '#5e2120');
    H.ditherRect(g, 14, 13, 6, 9, '#47181a', 0);

    // Flowering saguaro cactus stump on right (x: 19..28, y: 5..24)
    H.fillEllipse(g, 23, 15.5, 3.2, 8.5, '#275731');
    H.fillEllipse(g, 22.3, 15.2, 2.5, 8.0, '#468c48');
    // Vertical ribbed cactus flutes
    H.px(g, 21, 9, 1, 14, '#70ba61');
    H.px(g, 23, 8, 1, 15, '#2f6b39');
    H.px(g, 25, 10, 1, 13, '#214a2b');
    // Short saguaro side arm
    H.drawLimb(g, 25, 16, 27.5, 15, 1.5, 1.3, '#275731');
    H.drawLimb(g, 27.5, 15, 27.5, 11.5, 1.4, 1.3, '#468c48');
    H.px(g, 27, 11, 1, 4, '#70ba61');
    // Creamy-gold desert blossoms on crown
    H.px(g, 21, 6, 4, 2, '#fff5cc');
    H.px(g, 22, 5, 2, 1, '#f7c948');
    H.px(g, 27, 10, 2, 1, '#fff5cc');

    // Grounded canyon soil & dry pebbles at y = 24
    H.px(g, 3, 24, 24, 1, '#4a2617');
    drawPebbleBase(H, g, 24, [3, 9, 16, 24], '#e09f63', '#b87644', '#6b3b20');

    return H.applyOutline(c, OUTLINE);
  }

  function buildCanyonBreakable(H) {
    const { c, g } = H.makeCanvas(32, 26);

    // Sun-bleached weathered desert ranch posts + split rails + diagonal brace
    drawTimberLog(H, g, 7.5, 23, 7.5, 6, 2.0, '#dbb07d', '#a67649', '#5e3b24');
    drawTimberLog(H, g, 23.5, 23, 23.5, 6, 2.0, '#dbb07d', '#a67649', '#5e3b24');
    // Diagonal brace
    drawTimberLog(H, g, 8, 22, 23, 9, 1.7, '#d1a471', '#996a40', '#593722');
    // Twin horizontal split ranch rails
    drawTimberLog(H, g, 3.5, 10.5, 27.5, 10.5, 1.6, '#e3ba88', '#ad7c4e', '#633f26');
    drawTimberLog(H, g, 3.5, 18.0, 27.5, 18.0, 1.6, '#e3ba88', '#ad7c4e', '#633f26');

    // Weathered dry wood cracks
    H.px(g, 12, 10, 5, 1, '#754c2c');
    H.px(g, 14, 18, 5, 1, '#754c2c');

    // Bright golden-tan hemp rope lashings at joints
    drawRopeKnot(H, g, 7.5, 10.5, 2.0);
    drawRopeKnot(H, g, 23.5, 10.5, 2.0);
    drawRopeKnot(H, g, 7.5, 18.0, 2.0);
    drawRopeKnot(H, g, 23.5, 18.0, 2.0);
    drawRopeKnot(H, g, 15.5, 15.0, 2.0);

    // Canyon pebbles grounded at y = 24
    H.px(g, 4, 24, 23, 1, '#4a2617');
    drawPebbleBase(H, g, 24, [4, 11, 19, 25], '#e09f63', '#b87644', '#6b3b20');

    return H.applyOutline(c, OUTLINE);
  }

  // =========================================================================
  // 2. OVERHANGS (52x44) — DUCK UNDER
  //    Twin rooted pillars at x = 2..7 (outline 1..8) and x = 44..49 (outline 43..50).
  //    Overhang stays strictly within y = 2..18 (outline y = 1..19), leaving
  //    the lower 24px (y = 20..43) across x = 9..42 100% OPEN!
  //    Grounded firmly at y = 42 (outline on y = 43).
  // =========================================================================

  function drawBarkPillar(H, g, x0, yTop, yBot, hi, mid, dark) {
    H.px(g, x0, yTop, 6, yBot - yTop + 1, mid);
    H.px(g, x0, yTop, 2, yBot - yTop + 1, hi);
    H.px(g, x0 + 4, yTop, 2, yBot - yTop + 1, dark);
    // Organic vertical bark grooves
    for (let y = yTop + 2; y < yBot - 2; y += 5) {
      H.px(g, x0 + 2, y, 1, 3, dark);
      H.px(g, x0 + 1, y + 1, 1, 2, hi);
    }
    // Root flare at bottom (stays inside x0..x0+5 so opening remains unobstructed)
    H.px(g, x0, yBot - 1, 6, 2, dark);
    H.px(g, x0 + 1, yBot - 2, 3, 2, mid);
  }

  function buildAndeanOverhang(H) {
    const { c, g } = H.makeCanvas(52, 44);

    // Sturdy gnarled Andean timber pillars (x = 2..7, x = 44..49)
    drawBarkPillar(H, g, 2, 12, 42, '#9e6840', '#704428', '#452616');
    drawBarkPillar(H, g, 44, 12, 42, '#9e6840', '#704428', '#452616');

    // Heavy gnarled overhead cedar beam (y = 5..14)
    H.fillPoly(g, [
      [2, 7], [14, 5], [27, 6], [39, 5], [49, 7],
      [49, 14], [38, 13], [26, 15], [13, 13], [2, 14],
    ], '#704428');
    // Sunlit top ridge & shaded underside
    H.px(g, 3, 6, 45, 2, '#a66f44');
    H.px(g, 3, 12, 45, 2, '#452616');
    H.ditherRect(g, 5, 9, 41, 3, '#57331d', 0);
    // Wooden dowels / peg joints on pillars
    H.px(g, 4, 9, 2, 2, '#d6a469');
    H.px(g, 46, 9, 2, 2, '#d6a469');

    // Lush mossy crown along top of beam (y = 2..7)
    for (let x = 4; x <= 45; x += 6) {
      H.fillEllipse(g, x + 2, 5, 3.8, 2.2, '#3a8238');
      H.fillEllipse(g, x + 1.5, 4.3, 2.8, 1.5, '#6ac44d');
      H.px(g, x + 1, 3, 2, 1, '#a4ed68');
    }

    // Hanging thorny emerald vines & crimson mountain berries (strictly y <= 18!)
    const vineXs = [11, 18, 25, 33, 40];
    for (let i = 0; i < vineXs.length; i++) {
      const vx = vineXs[i];
      const len = i % 2 === 0 ? 4 : 3;
      H.px(g, vx, 14, 2, len, '#2d6630');
      H.px(g, vx, 14, 1, len, '#5eb84b');
      H.px(g, vx + 1, 14 + len - 1, 1, 1, '#98e063');
      if (i % 2 === 1) {
        H.px(g, vx, 16, 2, 2, '#d93d45');
        H.px(g, vx, 16, 1, 1, '#ff8075');
      }
    }

    // Grounded grass tufts at pillar roots (staying inside x=1..8 and x=43..50)
    drawGrassTufts(H, g, 42, [2, 5, 44, 47], '#a4ed68', '#6ac44d', '#3a7d34');

    return H.applyOutline(c, OUTLINE);
  }

  function buildSakuraOverhang(H) {
    const { c, g } = H.makeCanvas(52, 44);

    // Weathered warm-cedar temple/forest arch pillars
    drawBarkPillar(H, g, 2, 11, 42, '#995c48', '#6e3d33', '#422220');
    drawBarkPillar(H, g, 44, 11, 42, '#995c48', '#6e3d33', '#422220');

    // Gently arched cedar lintel beam (y = 6..14)
    H.fillPoly(g, [
      [2, 8], [16, 6], [35, 6], [49, 8],
      [49, 14], [35, 12], [16, 12], [2, 14],
    ], '#6e3d33');
    H.px(g, 4, 7, 44, 2, '#a3654e');
    H.px(g, 4, 12, 44, 2, '#422220');

    // Layered pink & white cherry blossom boughs draping the arch (y = 2..17)
    const clusters = [
      [8, 6, 6.2, 3.6], [17, 5, 6.8, 3.4], [26, 5, 7.2, 3.5],
      [35, 5, 6.8, 3.4], [43, 6, 6.2, 3.6],
      [13, 12, 4.6, 3.0], [26, 13, 5.2, 3.2], [39, 12, 4.6, 3.0],
    ];
    for (const [cx, cy, rx, ry] of clusters) {
      H.fillEllipse(g, cx, cy + 1, rx, ry, '#b85386');
      H.fillEllipse(g, cx, cy, rx - 0.6, ry - 0.4, '#f29bc5');
      H.fillEllipse(g, cx - 1, cy - 0.8, rx * 0.6, ry * 0.55, '#ffd9ec');
    }
    // Blossom petal accents hanging neatly to y = 17..18
    H.px(g, 13, 16, 2, 2, '#ff9ec7');
    H.px(g, 25, 16, 3, 2, '#ffd9ec');
    H.px(g, 26, 17, 2, 1, '#f29bc5');
    H.px(g, 38, 16, 2, 2, '#ff9ec7');
    // Tiny green leaf buds tucked in
    H.px(g, 19, 11, 2, 2, '#4ca862');
    H.px(g, 32, 11, 2, 2, '#4ca862');

    // Mossy cedar root tufts grounded at y = 42
    drawGrassTufts(H, g, 42, [2, 5, 44, 47], '#96f09e', '#5ac476', '#327849');

    return H.applyOutline(c, OUTLINE);
  }

  function buildTundraOverhang(H) {
    const { c, g } = H.makeCanvas(52, 44);

    // Frost-barked dark pine trunks
    drawBarkPillar(H, g, 2, 11, 42, '#755c54', '#4d3934', '#2b1e1d');
    drawBarkPillar(H, g, 44, 11, 42, '#755c54', '#4d3934', '#2b1e1d');
    // Frost rime streaks on bark
    for (let y = 16; y < 38; y += 6) {
      H.px(g, 2, y, 2, 2, '#b8ddf2');
      H.px(g, 44, y + 2, 2, 2, '#b8ddf2');
    }

    // Heavy frost-timber arch beam (y = 6..13)
    H.px(g, 2, 7, 48, 7, '#4d3934');
    H.px(g, 2, 7, 48, 2, '#755c54');
    H.px(g, 2, 12, 48, 2, '#2b1e1d');

    // Thick sculpted snowdrift cap across the top (y = 2..8)
    H.fillPoly(g, [
      [2, 8], [4, 4], [14, 2], [26, 3], [38, 2], [48, 4], [49, 8],
    ], '#b8e2f8');
    H.fillPoly(g, [
      [3, 7], [6, 3], [15, 2], [26, 3], [37, 2], [46, 4], [48, 7],
    ], '#eef9ff');
    H.px(g, 8, 3, 12, 2, '#ffffff');
    H.px(g, 31, 3, 12, 2, '#ffffff');

    // Sharp translucent-blue icicles pointing down from underside (y = 13..18, outline tip y = 19)
    const icicles = [
      [11, 4], [17, 5], [23, 4], [29, 5], [35, 4], [40, 5],
    ];
    for (const [ix, len] of icicles) {
      H.fillPoly(g, [
        [ix - 1, 13], [ix + 2, 13], [ix + 1, 13 + len], [ix, 13 + len],
      ], '#4aa8de');
      H.px(g, ix, 13, 1, len, '#c9f3ff');
      H.px(g, ix, 13, 1, 2, '#ffffff');
      H.px(g, ix + 1, 14, 1, Math.max(1, len - 2), '#24669e');
    }

    // Banked snowdrifts at pillar bases (staying inside x=1..8 and x=43..50)
    drawSnowBase(H, g, 42, 2, 7);
    drawSnowBase(H, g, 42, 44, 49);

    return H.applyOutline(c, OUTLINE);
  }

  function buildCanyonOverhang(H) {
    const { c, g } = H.makeCanvas(52, 44);

    // Sculpted red-sandstone natural arch!
    // Left & right eroded stone pillars (x = 2..7 and x = 44..49)
    H.px(g, 2, 12, 6, 31, '#a64730');
    H.px(g, 44, 12, 6, 31, '#a64730');

    // Smooth curved natural stone bridge arch (y = 2..16)
    H.fillPoly(g, [
      [2, 15], [2, 6], [10, 3], [26, 2], [42, 3], [49, 6], [49, 15],
      [44, 18], [41, 14], [33, 12], [18, 12], [10, 14], [7, 18],
    ], '#a64730');

    // Sedimentary sandstone strata across the arch & pillars
    H.px(g, 5, 4, 41, 2, '#f0b878');
    H.px(g, 3, 7, 46, 2, '#d47442');
    H.px(g, 3, 10, 46, 2, '#7d2f25');
    // Underside arch shadow rim
    H.fillPoly(g, [
      [9, 13], [18, 11], [33, 11], [42, 13], [41, 14], [33, 12], [18, 12], [10, 14],
    ], '#541e1f');

    // Horizontal strata bands on pillars
    for (let y = 16; y <= 40; y += 6) {
      H.px(g, 2, y, 6, 2, '#d47442');
      H.px(g, 2, y + 3, 6, 1, '#6e2822');
      H.px(g, 44, y, 6, 2, '#d47442');
      H.px(g, 44, y + 3, 6, 1, '#6e2822');
    }
    // Sunlit left pillar highlight & right shadow edge
    H.px(g, 2, 13, 1, 29, '#f0b878');
    H.px(g, 6, 14, 2, 28, '#662420');
    H.px(g, 44, 13, 1, 29, '#e09a5e');
    H.px(g, 48, 14, 2, 28, '#541d1d');
    // Natural erosion cracks
    H.px(g, 22, 4, 1, 5, '#5e221e');
    H.px(g, 34, 6, 1, 4, '#5e221e');

    // Canyon pebbles grounded at pillar bases (x=2..7, x=44..49)
    drawPebbleBase(H, g, 42, [2, 5, 44, 47], '#e09f63', '#b87644', '#6b3b20');

    return H.applyOutline(c, OUTLINE);
  }

  // =========================================================================
  // 3. TALL SPIRES (26x48) — DOUBLE-LEAP NATURAL LANDMARK
  //    Grounded firmly at y = 46 (outline sits cleanly on y = 47).
  // =========================================================================

  function buildAndeanSpire(H) {
    const { c, g } = H.makeCanvas(26, 48);

    // Stepped mossy stone plinth at base (y = 40..46)
    H.px(g, 4, 43, 18, 4, '#5a5563');
    H.px(g, 5, 40, 16, 3, '#7b7485');
    H.px(g, 5, 40, 12, 1, '#a8a0b0');
    H.px(g, 16, 41, 5, 5, '#3e3a47');

    // Carved cedar trail totem shaft (x = 8..17, y = 10..40)
    H.px(g, 8, 10, 10, 31, '#854e2b');
    H.px(g, 8, 10, 3, 31, '#b87744');
    H.px(g, 15, 10, 3, 31, '#522c19');
    H.ditherRect(g, 11, 13, 4, 26, '#6e3d21', 0);

    // Carved turquoise, gold & terracotta geometric Andean inlays
    H.px(g, 9, 34, 8, 3, '#39a89c');
    H.px(g, 10, 35, 6, 1, '#75e6d5');
    H.px(g, 9, 17, 8, 2, '#d9553b');
    H.px(g, 10, 17, 5, 1, '#f79563');

    // Carved sun-face mask mid-shaft (y = 22..31)
    H.px(g, 9, 22, 8, 9, '#a16336');
    H.px(g, 10, 23, 6, 7, '#d99c57');
    H.px(g, 10, 24, 2, 2, '#2d1c17');
    H.px(g, 14, 24, 2, 2, '#2d1c17');
    H.px(g, 10, 24, 1, 1, '#6ef0dd');
    H.px(g, 14, 24, 1, 1, '#6ef0dd');
    H.px(g, 11, 28, 4, 1, '#592e18');
    H.px(g, 12, 26, 2, 2, '#f5d278');

    // Outstretched carved condor crest wings (x = 2..23, y = 5..14)
    H.fillPoly(g, [
      [2, 7], [9, 6], [10, 14], [4, 13], [2, 10],
    ], '#9c6035');
    H.fillPoly(g, [
      [23, 7], [16, 6], [15, 14], [21, 13], [23, 10],
    ], '#6e3d21');
    // Wing feather inlays
    H.px(g, 3, 8, 5, 2, '#e8b658');
    H.px(g, 4, 11, 4, 1, '#39a89c');
    H.px(g, 17, 8, 5, 2, '#c78c36');
    H.px(g, 17, 11, 4, 1, '#2b8077');

    // Condor head finial crowning totem (y = 2..11)
    H.fillPoly(g, [
      [9, 11], [9, 4], [13, 2], [16, 4], [16, 11],
    ], '#b87744');
    H.px(g, 11, 3, 4, 2, '#e8ba68');
    H.px(g, 10, 6, 2, 2, '#ffe066');
    H.px(g, 14, 6, 2, 2, '#ffe066');
    H.px(g, 12, 8, 2, 3, '#f2c44d');

    // Grass tufts grounded at y = 46
    drawGrassTufts(H, g, 46, [4, 11, 19], '#a4ed68', '#6ac44d', '#3a7d34');

    return H.applyOutline(c, OUTLINE);
  }

  function buildSakuraSpire(H) {
    const { c, g } = H.makeCanvas(26, 48);

    // Broad stepped mossy stone pedestal (y = 39..46)
    H.px(g, 4, 43, 18, 4, '#545e6e');
    H.px(g, 6, 39, 14, 4, '#737f91');
    H.px(g, 6, 39, 10, 1, '#a4b0c2');

    // Carved lantern stone pillar shaft (x = 9..16, y = 22..39)
    H.px(g, 9, 22, 8, 18, '#737f91');
    H.px(g, 9, 22, 2, 18, '#a0acc0');
    H.px(g, 15, 22, 2, 18, '#4a5363');
    // Emerald moss streaks down stone shaft
    H.px(g, 9, 25, 3, 5, '#4da85a');
    H.px(g, 10, 26, 1, 3, '#82de7e');
    H.px(g, 14, 33, 3, 4, '#3a8549');

    // Lantern firebox platform (y = 20..23)
    H.px(g, 6, 21, 14, 2, '#8b97a8');
    H.px(g, 6, 22, 14, 1, '#4f5869');

    // Hollowed stone lantern firebox with warm golden candle glow (y = 14..21)
    H.px(g, 7, 14, 12, 7, '#646f80');
    H.px(g, 7, 14, 2, 7, '#99a5b8');
    H.px(g, 17, 14, 2, 7, '#434b59');
    // Glowing interior flame window
    H.px(g, 10, 15, 6, 5, '#d97828');
    H.px(g, 11, 16, 4, 4, '#f7bc45');
    H.px(g, 12, 17, 2, 2, '#fff5b8');

    // Curved mossy pagoda roof eaves (x = 2..23, y = 6..14)
    H.fillPoly(g, [
      [2, 12], [6, 8], [13, 6], [20, 8], [23, 12], [21, 14], [4, 14],
    ], '#5c6678');
    H.fillPoly(g, [
      [3, 11], [7, 8], [13, 6], [19, 8], [16, 11], [6, 11],
    ], '#8d99ab');
    // Lush moss patch & sakura petals on pagoda roof
    H.fillPoly(g, [
      [4, 11], [8, 7], [13, 7], [11, 10], [6, 12],
    ], '#4ca85a');
    H.px(g, 7, 8, 4, 2, '#85e080');
    H.px(g, 16, 9, 2, 2, '#ff9ec7');
    H.px(g, 17, 8, 2, 1, '#ffd9ec');

    // Lotus stone finial top (y = 2..6)
    H.fillPoly(g, [
      [10, 6], [12, 2], [13, 2], [15, 6],
    ], '#8d99ab');
    H.px(g, 12, 3, 1, 3, '#c4d0e0');

    // Meadow grass tufts at base (y = 46)
    drawGrassTufts(H, g, 46, [4, 12, 19], '#96f09e', '#5ac476', '#327849');

    return H.applyOutline(c, OUTLINE);
  }

  function buildTundraSpire(H) {
    const { c, g } = H.makeCanvas(26, 48);

    // Towering faceted glacier pinnacle (y = 2..45)
    H.fillPoly(g, [
      [5, 45], [7, 25], [10, 10], [13, 2], [16, 11], [19, 26], [21, 45],
    ], '#296da8');
    // Bright sunlit left crystal plane
    H.fillPoly(g, [
      [6, 44], [8, 25], [10, 10], [13, 2], [13, 22], [12, 44],
    ], '#82d7fa');
    // Razor white specular crest
    H.fillPoly(g, [
      [10, 12], [13, 2], [14, 7], [11, 20],
    ], '#e6fbff');
    H.px(g, 12, 3, 2, 5, '#ffffff');
    // Deep glacial shadow plane
    H.fillPoly(g, [
      [13, 12], [16, 11], [19, 26], [21, 45], [12, 45], [13, 24],
    ], '#1a497a');
    H.ditherRect(g, 13, 20, 6, 20, '#265f99', 0);

    // Left flanking crystal shard
    H.fillPoly(g, [
      [3, 45], [3, 30], [7, 20], [10, 31], [9, 45],
    ], '#3584bf');
    H.fillPoly(g, [
      [4, 44], [4, 30], [7, 20], [7, 34], [6, 44],
    ], '#a3e4fc');
    H.px(g, 6, 22, 1, 5, '#ffffff');

    // Right flanking crystal shard
    H.fillPoly(g, [
      [16, 45], [18, 24], [22, 17], [23, 31], [22, 45],
    ], '#194370');
    H.fillPoly(g, [
      [17, 44], [19, 25], [22, 17], [20, 32],
    ], '#56b3e6');
    H.px(g, 21, 18, 1, 5, '#dff8ff');

    // Crisp internal frost fracture lines
    H.px(g, 11, 18, 2, 1, '#ffffff');
    H.px(g, 13, 19, 2, 1, '#c9f3ff');
    H.px(g, 10, 32, 3, 1, '#ffffff');
    H.px(g, 15, 29, 2, 1, '#a3e4fc');

    // Banked snowdrift at base (y = 46)
    drawSnowBase(H, g, 46, 2, 23);

    return H.applyOutline(c, OUTLINE);
  }

  function buildCanyonSpire(H) {
    const { c, g } = H.makeCanvas(26, 48);

    // Broad stepped sandstone base (y = 35..46)
    H.fillPoly(g, [
      [3, 46], [5, 37], [8, 34], [18, 34], [21, 37], [22, 46],
    ], '#9e412c');
    // Wind-carved narrower banded hoodoo neck (y = 16..35)
    H.fillPoly(g, [
      [7, 35], [9, 26], [8, 16], [17, 16], [16, 26], [18, 35],
    ], '#b04d33');
    // Overhanging sculpted flat-topped capstone boulder (y = 3..17)
    H.fillPoly(g, [
      [4, 15], [3, 8], [7, 3], [19, 3], [22, 8], [21, 15], [16, 17], [9, 17],
    ], '#c9623a');

    // Crisp horizontal geological strata bands
    H.px(g, 6, 4, 14, 2, '#f5c27f');
    H.px(g, 4, 8, 18, 2, '#e08e51');
    H.px(g, 4, 12, 17, 2, '#7d2c24');
    H.px(g, 9, 19, 8, 2, '#e09255');
    H.px(g, 9, 24, 7, 2, '#752923');
    H.px(g, 8, 29, 9, 2, '#d47644');
    H.px(g, 6, 36, 14, 2, '#e09255');
    H.px(g, 4, 41, 17, 2, '#702722');

    // Right shadow side for strong 3D pillar depth
    H.fillPoly(g, [
      [15, 4], [19, 3], [22, 8], [21, 15], [15, 16],
    ], '#662321');
    H.px(g, 14, 17, 3, 18, '#5e201f');
    H.px(g, 16, 35, 5, 11, '#591e1e');
    H.ditherRect(g, 13, 18, 3, 15, '#7a2c24', 1);
    // Sunlit left rim highlight
    H.px(g, 4, 7, 2, 5, '#f5c27f');
    H.px(g, 9, 18, 1, 15, '#ebaa6c');

    // Grounded desert gravel & scrub at y = 46
    drawPebbleBase(H, g, 46, [3, 10, 17, 21], '#e09f63', '#b87644', '#6b3b20');

    return H.applyOutline(c, OUTLINE);
  }

  // =========================================================================
  // 4. BOUNCE MUSHROOMS (30x22) — Idle & Sprung Amanita Forest Toadstool
  //    Grounded firmly at y = 20 (outline sits cleanly on y = 21).
  // =========================================================================

  function buildMushroom(H, sprung) {
    const { c, g } = H.makeCanvas(30, 22);
    const capY = sprung ? 6.0 : 8.2;
    const capRx = sprung ? 12.6 : 11.4;
    const capRy = sprung ? 4.8 : 5.2;
    const stalkTop = sprung ? 9 : 11;
    const stalkHalf = sprung ? 2.6 : 3.6;

    // Cream stalk with subtle bulbous base (y = stalkTop..20)
    H.fillPoly(g, [
      [15 - stalkHalf - 1, 20],
      [15 - stalkHalf, stalkTop],
      [15 + stalkHalf, stalkTop],
      [15 + stalkHalf + 1, 20],
    ], '#e6d8be');
    // Left highlight & right warm beige shadow on stalk
    H.px(g, 15 - stalkHalf, stalkTop, 2, 20 - stalkTop, '#faf2e1');
    H.px(g, 15 + stalkHalf - 1, stalkTop, 2, 20 - stalkTop, '#b8a082');
    // Delicate mushroom skirt ring
    H.px(g, 15 - stalkHalf - 1, stalkTop + 3, stalkHalf * 2 + 2, 1, '#c9b293');

    // Shaded radial under-cap gills
    const gillY = Math.round(capY + capRy * 0.65);
    H.fillEllipse(g, 15, gillY, capRx - 1.4, sprung ? 2.6 : 2.1, '#9c7c60');
    H.fillEllipse(g, 15, gillY - 0.5, capRx - 2.2, 1.5, '#d9c4a5');
    for (let gx = 7; gx <= 23; gx += 3) {
      H.px(g, gx, gillY, 1, 2, '#7a5d47');
    }

    // Plump glossy Amanita crimson dome cap
    H.fillEllipse(g, 15, capY, capRx, capRy, '#a61c28');
    H.fillEllipse(g, 14.6, capY - 0.7, capRx - 0.8, capRy - 0.7, '#d92e2e');
    // Glossy sunlit top-left scarlet crescent
    H.fillEllipse(g, 12.2, capY - 2.0, capRx * 0.55, capRy * 0.48, '#f55642');
    H.px(g, 9, Math.round(capY - capRy + 1.5), 7, 1, '#ff9075');

    // Organic cream Amanita spots across cap
    const spots = sprung
      ? [[6, 5, 2, 2], [11, 3, 3, 2], [17, 2, 2, 2], [22, 4, 2, 2], [14, 6, 3, 2], [25, 6, 2, 1]]
      : [[6, 7, 2, 2], [11, 5, 3, 2], [17, 4, 2, 2], [22, 6, 2, 2], [14, 8, 3, 2], [24, 9, 2, 1]];
    for (const [sx, sy, sw, sh] of spots) {
      H.px(g, sx, sy, sw, sh, '#fff7e3');
      H.px(g, sx + sw - 1, sy + sh - 1, 1, 1, '#dfd0b4');
    }

    // Vibrant forest grass tufts hugging stalk base at y = 20
    drawGrassTufts(H, g, 20, [7, 11, 17, 21], '#8ef078', '#4eb854', '#2b6e35');

    return H.applyOutline(c, OUTLINE);
  }

  // =========================================================================
  // 5. HAWK / FALCON FRAMES (4 frames, 32x18, flying LEFT!)
  //    4-stage wingbeat: 0=High upstroke, 1=Glide, 2=Power downstroke, 3=Tuck
  // =========================================================================

  function buildHawkFrames(H) {
    const frames = [];
    const bodyYs = [10, 9, 7, 8];

    for (let f = 0; f < 4; f++) {
      const { c, g } = H.makeCanvas(32, 18);
      const by = bodyYs[f];

      // Far wing (behind body for depth on upstroke & glide)
      if (f === 0) {
        H.fillPoly(g, [
          [11, by - 1], [15, 2], [21, 1], [19, by - 1],
        ], '#4f2c1f');
        H.px(g, 16, 2, 4, 2, '#7d4a32');
      } else if (f === 1) {
        H.fillPoly(g, [
          [11, by - 1], [18, 4], [24, 5], [20, by],
        ], '#4f2c1f');
      } else if (f === 3) {
        H.fillPoly(g, [
          [12, by - 1], [18, 4], [22, 6], [19, by],
        ], '#4f2c1f');
      }

      // Fanned barred tail (right side, x = 23..30)
      const tailTilt = f === 2 ? 2 : (f === 0 ? -1 : 0);
      H.fillPoly(g, [
        [22, by - 1], [30, by - 2 + tailTilt], [30, by + 2 + tailTilt], [22, by + 2],
      ], '#633a28');
      H.px(g, 25, by - 1 + tailTilt, 2, 3, '#ded0b6');
      H.px(g, 28, by - 1 + tailTilt, 2, 3, '#332224');

      // Sleek tapered raptor torso (x = 7..23)
      H.fillEllipse(g, 15, by + 0.5, 7.6, 2.8, '#7a4830');
      H.fillEllipse(g, 15, by + 1.6, 6.2, 1.6, '#e8dac2'); // Cream breast/belly
      H.px(g, 12, by + 2, 5, 1, '#c4ae8d'); // Belly barring
      // Tucked golden talons under belly
      H.px(g, 17, by + 3, 3, 1, '#e8b338');
      H.px(g, 16, by + 3, 1, 1, '#9e6c1a');

      // Crisp white falcon head facing LEFT (x = 2..9)
      H.fillEllipse(g, 6.5, by - 0.5, 3.0, 2.4, '#f7f3eb');
      H.px(g, 5, by - 3, 4, 2, '#4a2e26'); // Dark falcon crown cap
      H.px(g, 5, by - 1, 2, 2, '#291e22'); // Fierce eye + malar cheek stripe
      H.px(g, 5, by - 1, 1, 1, '#ffdf66'); // Glinting eye
      // Sharp hooked golden beak (x = 1..4)
      H.fillPoly(g, [
        [4, by - 1], [1, by], [2, by + 2], [4, by + 1],
      ], '#f5c542');
      H.px(g, 1, by + 1, 1, 1, '#996414');

      // Near primary wing (smooth 4-stage wingbeat!)
      if (f === 0) {
        // High upstroke: swept high above back with fanned dark primary tips
        H.fillPoly(g, [
          [11, by], [14, 1], [23, 2], [20, 7], [17, by + 1],
        ], '#8c5538');
        H.fillPoly(g, [
          [14, 1], [23, 2], [21, 5], [15, 4],
        ], '#382424');
        H.px(g, 14, 5, 5, 2, '#ba7c52');
        H.px(g, 15, 2, 2, 1, '#ede0c8');
      } else if (f === 1) {
        // Glide: wide horizontal outstretched wing
        H.fillPoly(g, [
          [10, by - 1], [17, 5], [27, 6], [24, 10], [15, by + 1],
        ], '#8c5538');
        H.px(g, 14, 6, 9, 2, '#bd8057');
        H.px(g, 22, 6, 5, 3, '#332224');
        H.px(g, 13, 9, 8, 1, '#e8dac2');
      } else if (f === 2) {
        // Power downstroke: sweeping forcefully downward with barred cream underside
        H.fillPoly(g, [
          [10, by], [19, by + 1], [22, 15], [15, 16], [11, 12],
        ], '#7a4830');
        H.fillPoly(g, [
          [12, by + 2], [18, by + 2], [19, 13], [14, 13],
        ], '#e8dac2');
        H.px(g, 14, 13, 7, 3, '#332224');
        H.px(g, 13, 11, 5, 1, '#b59a77');
      } else {
        // Swept tuck / recovery: streamlined folded wing along flank
        H.fillPoly(g, [
          [10, by - 1], [18, by - 3], [24, by], [20, by + 3], [12, by + 2],
        ], '#8c5538');
        H.px(g, 13, by - 2, 7, 2, '#bd8057');
        H.px(g, 20, by - 1, 4, 3, '#332224');
      }

      frames.push(H.applyOutline(c, OUTLINE));
    }
    return frames;
  }

  // =========================================================================
  // 6. FEATHER WARNING EMBLEM (18x18)
  // =========================================================================

  function buildFeatherWarn(H) {
    const { c, g } = H.makeCanvas(18, 18);

    // Organic diagonal falcon feather plume (bottom-left quill to top-right tip)
    H.fillPoly(g, [
      [5, 12], [6, 7], [11, 3], [15, 2], [15, 6], [11, 11], [6, 13],
    ], '#8c5436');
    // Barred cream & dark-brown raptor feather pattern
    H.fillPoly(g, [
      [7, 7], [11, 3], [15, 2], [14, 5], [10, 8],
    ], '#b87a52');
    H.px(g, 8, 6, 3, 2, '#f0e2c6');
    H.px(g, 12, 3, 3, 2, '#362324');
    H.px(g, 11, 7, 3, 2, '#f0e2c6');
    H.px(g, 7, 10, 3, 2, '#4a2b20');
    // Subtle sunlit gold warning glint at feather tip
    H.px(g, 13, 2, 2, 1, '#ffe478');
    // Natural feather barb notches cut cleanly out
    g.clearRect(8, 5, 1, 1);
    g.clearRect(12, 9, 1, 1);
    // Crisp central ivory rachis (quill shaft)
    H.drawLimb(g, 2, 15, 14, 3, 0.55, 0.45, '#f7f0dc');
    H.px(g, 2, 15, 2, 1, '#d6c8ad');

    return H.applyOutline(c, OUTLINE);
  }

  // =========================================================================
  // 7. ROLLING FACETED BOULDER FRAMES (4 frames, 24x24, rotating 90° CCW)
  // =========================================================================

  function buildBoulderFrames(H) {
    const frames = [];
    // Irregular 9-vertex craggy granite silhouette centered around (11.5, 11.5)
    const basePts = [
      [-8.2, -3.5], [-4.8, -8.5], [1.8, -9.2], [7.4, -6.2],
      [9.4, -0.5], [7.6, 6.2], [2.2, 9.1], [-4.6, 8.2], [-8.8, 3.4],
    ];
    // Internal landmarks that visibly rotate 90° CCW per frame (rolling LEFT)
    const crackBase = [[-4.5, -2.5], [-0.5, 0.5], [4.2, -1.2], [2.5, 3.8]];
    const mossBase = [-3.5, -5.0];
    const quartzBase = [3.8, 3.5];

    function rotCCW(dx, dy, step) {
      let x = dx;
      let y = dy;
      for (let s = 0; s < step; s++) {
        const nx = y;
        const ny = -x;
        x = nx;
        y = ny;
      }
      return [11.5 + x, 11.5 + y];
    }

    for (let f = 0; f < 4; f++) {
      const { c, g } = H.makeCanvas(24, 24);
      const pts = basePts.map(([dx, dy]) => rotCCW(dx, dy, f));

      // Base craggy granite silhouette
      H.fillPoly(g, pts, '#6b6573');

      // Directional 3D rock lighting (sunlight always upper-left, deep shadow lower-right!)
      // Use pixel-masked shading over the filled rock silhouette
      const img = g.getImageData(0, 0, 24, 24);
      const d = img.data;
      for (let y = 0; y < 24; y++) {
        for (let x = 0; x < 24; x++) {
          const i = (y * 24 + x) * 4;
          if (d[i + 3] < 128) continue;
          const nx = (x - 11.5) / 9.5;
          const ny = (y - 11.5) / 9.5;
          // Upper-left directional illumination dot product
          const light = -nx * 0.72 - ny * 0.68;
          const dither = ((x + y) & 1) ? 0.08 : -0.08;
          const v = light + dither;
          if (v > 0.52) {
            d[i] = 196; d[i + 1] = 189; d[i + 2] = 194; // Sunlit ridge
          } else if (v > 0.14) {
            d[i] = 148; d[i + 1] = 141; d[i + 2] = 152; // Lit granite
          } else if (v > -0.25) {
            d[i] = 107; d[i + 1] = 101; d[i + 2] = 115; // Mid granite
          } else if (v > -0.58) {
            d[i] = 74; d[i + 1] = 69; d[i + 2] = 84;   // Shadow facet
          } else {
            d[i] = 48; d[i + 1] = 44; d[i + 2] = 56;   // Deep underside
          }
        }
      }
      g.putImageData(img, 0, 0);

      // Rotated geological crack + bright ridge bevel so rotation reads cleanly
      const cPts = crackBase.map(([dx, dy]) => rotCCW(dx, dy, f));
      for (let k = 0; k < cPts.length - 1; k++) {
        H.drawLimb(g, cPts[k][0], cPts[k][1], cPts[k + 1][0], cPts[k + 1][1], 0.55, 0.55, '#2b2633');
      }
      const [mx, my] = rotCCW(mossBase[0], mossBase[1], f);
      H.fillEllipse(g, mx, my, 2.0, 1.5, '#4b8c4a');
      H.px(g, mx - 1, my - 1, 2, 1, '#7fc965');

      const [qx, qy] = rotCCW(quartzBase[0], quartzBase[1], f);
      H.px(g, qx, qy, 2, 2, '#d6ced1');
      H.px(g, qx, qy, 1, 1, '#f5f0eb');

      frames.push(H.applyOutline(c, OUTLINE));
    }
    return frames;
  }

  // =========================================================================
  // 8. SPINNING ANTIQUE GOLD COINS (4 frames, 14x14)
  // =========================================================================

  function buildCoinFrames(H) {
    const widths = [5.0, 3.4, 1.4, 3.4];
    const frames = [];

    for (let f = 0; f < 4; f++) {
      const { c, g } = H.makeCanvas(14, 14);
      const rx = widths[f];

      if (f === 2) {
        // Gleaming milled coin edge-on
        H.fillEllipse(g, 6.5, 6.5, 1.4, 5.2, '#8a5814');
        H.px(g, 6, 2, 2, 9, '#e8b33c');
        H.px(g, 6, 3, 1, 5, '#fff5b8');
        H.px(g, 7, 5, 1, 2, '#a36b1c');
      } else {
        // Visible rim thickness on 3/4 turns
        const edgeOff = f === 1 ? 0.9 : (f === 3 ? -0.9 : 0);
        if (edgeOff !== 0) {
          H.fillEllipse(g, 6.5 + edgeOff, 6.5, rx, 5.2, '#8a5814');
        }
        // Main hammered antique gold coin body
        H.fillEllipse(g, 6.5, 6.5, rx, 5.2, '#c98b24');
        H.fillEllipse(g, 6.2, 6.2, Math.max(1.2, rx - 0.6), 4.6, '#f2c249');
        // Recessed inner relief face
        if (rx >= 3.2) {
          H.fillEllipse(g, 6.5, 6.5, rx - 1.5, 3.4, '#b87a1c');
          H.fillEllipse(g, 6.3, 6.3, rx - 1.9, 3.0, '#e3ad36');
          // Embossed sun-diamond motif in center
          H.px(g, 6, 5, 2, 3, '#fff09e');
          H.px(g, 5, 6, rx > 4 ? 4 : 3, 1, '#fff09e');
          H.px(g, 7, 7, 1, 1, '#996016');
        }
        // Top-left specular highlight arc
        H.px(g, Math.round(6.5 - rx * 0.5), 2, Math.max(2, Math.round(rx * 0.7)), 1, '#fff7c2');
      }

      frames.push(H.applyOutline(c, OUTLINE));
    }
    return frames;
  }

  // =========================================================================
  // 9. CARVED JADE-AND-GOLD SUN MEDALLION (2 frames, 18x18)
  // =========================================================================

  function buildTotemTokenFrames(H) {
    const frames = [];
    for (let f = 0; f < 2; f++) {
      const { c, g } = H.makeCanvas(18, 18);
      const bright = f === 1;

      // 8 carved antique-gold sun rays around outer bezel
      const rayCol = bright ? '#ffe885' : '#e6ad35';
      const rayShd = '#945d16';
      H.px(g, 7, 1, 4, 16, rayShd);
      H.px(g, 1, 7, 16, 4, rayShd);
      H.px(g, 8, 1, 2, 16, rayCol);
      H.px(g, 1, 8, 16, 2, rayCol);
      // Diagonal rays
      H.fillPoly(g, [[3, 3], [6, 4], [14, 14], [11, 14]], rayCol);
      H.fillPoly(g, [[14, 3], [11, 4], [3, 14], [6, 14]], rayCol);

      // Circular antique gold bezel ring
      H.fillEllipse(g, 8.5, 8.5, 6.2, 6.2, '#9c6419');
      H.fillEllipse(g, 8.2, 8.2, 5.7, 5.7, '#f2c144');
      H.px(g, 5, 3, 5, 1, '#fff6bd');

      // Polished carved emerald-jade inner medallion
      H.fillEllipse(g, 8.5, 8.5, 4.3, 4.3, '#1a5c46');
      H.fillEllipse(g, 8.2, 8.2, 3.8, 3.8, '#2f966f');
      H.fillEllipse(g, 7.6, 7.4, 2.5, 2.3, '#58cc9a');

      // Carved golden sun-eye glyph inside jade
      H.px(g, 7, 7, 4, 4, '#d99e2b');
      H.px(g, 8, 8, 2, 2, '#fff09e');
      H.px(g, 8, 6, 2, 1, '#f2c144');
      H.px(g, 8, 11, 2, 1, '#f2c144');
      H.px(g, 6, 8, 1, 2, '#f2c144');
      H.px(g, 11, 8, 1, 2, '#f2c144');

      // Frame 1 radiant diagonal shimmer gleam across jade & gold
      if (bright) {
        H.drawLimb(g, 5, 11, 11, 5, 0.55, 0.55, '#b8ffe0');
        H.px(g, 8, 2, 2, 1, '#ffffff');
        H.px(g, 2, 8, 1, 2, '#ffffff');
      }

      frames.push(H.applyOutline(c, OUTLINE));
    }
    return frames;
  }

  // =========================================================================
  // 10. BOSSES (62x52, 4 frames each, ALL facing LEFT!)
  // =========================================================================

  /**
   * ANDEAN BOSS: GREAT CONDOR (62x52, 4 frames, facing LEFT)
   * Majestic 4-frame wingbeat, dark charcoal/slate layered wing feathers with
   * pale Andean secondary band, fluffy white neck ruff, crimson comb,
   * huge hooked gold beak, grasping golden talons.
   */
  function buildAndeanBoss(H) {
    const frames = [];
    const bodyBobs = [2, 0, -2, 0];

    for (let f = 0; f < 4; f++) {
      const { c, g } = H.makeCanvas(62, 52);
      const dy = bodyBobs[f];

      // --- FAR WING (background depth) ---
      if (f === 0) {
        // High upstroke far wing
        H.fillPoly(g, [
          [24, 24 + dy], [27, 4], [43, 2], [41, 13], [35, 24 + dy],
        ], '#222430');
        H.fillPoly(g, [
          [29, 12], [40, 9], [39, 15], [30, 17],
        ], '#9aa6b8');
      } else if (f === 1) {
        // Soaring far wing
        H.fillPoly(g, [
          [24, 22 + dy], [34, 8], [52, 6], [46, 17], [34, 24 + dy],
        ], '#222430');
        H.fillPoly(g, [
          [34, 13], [47, 10], [45, 15], [34, 17],
        ], '#9aa6b8');
      } else if (f === 2) {
        // Downstroke: far wing trailing high-back
        H.fillPoly(g, [
          [25, 22 + dy], [33, 9], [46, 10], [40, 20 + dy],
        ], '#222430');
      } else {
        // Recovery far wing lifting
        H.fillPoly(g, [
          [25, 23 + dy], [31, 6], [47, 6], [41, 18 + dy],
        ], '#222430');
      }

      // --- FANNED TAIL FEATHERS (right side, x = 44..59) ---
      const tailY = 29 + dy + (f === 2 ? 2 : 0);
      H.fillPoly(g, [
        [42, tailY - 4], [58, tailY - 6], [60, tailY], [57, tailY + 6], [42, tailY + 4],
      ], '#262836');
      H.px(g, 46, tailY - 3, 10, 2, '#3d4154');
      H.px(g, 46, tailY + 1, 9, 2, '#3d4154');
      H.px(g, 56, tailY - 4, 3, 2, '#1a1b24');
      H.px(g, 56, tailY + 2, 3, 2, '#1a1b24');

      // --- MUSCULAR DARK CONDOR TORSO ---
      H.fillEllipse(g, 33, 28 + dy, 12.5, 7.6, '#232530');
      H.fillEllipse(g, 32, 26.8 + dy, 11.0, 6.2, '#35384a');
      H.fillEllipse(g, 30, 25.0 + dy, 7.2, 3.6, '#484d63');
      H.ditherRect(g, 24, 29 + dy, 15, 5, '#1d1e29', 0);

      // --- GRASPING GOLDEN TALONS (below torso) ---
      const talY = 36 + dy + (f === 1 ? 1 : (f === 2 ? -1 : 0));
      // Far leg
      H.drawLimb(g, 33, 33 + dy, 31, talY + 4, 2.0, 1.4, '#b88225');
      H.drawLimb(g, 31, talY + 4, 26, talY + 6, 1.1, 0.7, '#d99e32');
      // Near leg + splayed raptor claws
      H.drawLimb(g, 28, 33 + dy, 25, talY + 5, 2.3, 1.6, '#e8b53f');
      H.drawLimb(g, 25, talY + 5, 19, talY + 7, 1.2, 0.8, '#f7cf59');
      H.drawLimb(g, 25, talY + 5, 23, talY + 9, 1.2, 0.8, '#e8b53f');
      H.drawLimb(g, 25, talY + 5, 29, talY + 8, 1.1, 0.7, '#c78f28');
      // Curved obsidian claw tips
      H.px(g, 18, talY + 7, 2, 2, '#241d21');
      H.px(g, 22, talY + 9, 2, 2, '#241d21');
      H.px(g, 29, talY + 8, 2, 2, '#241d21');

      // --- FLUFFY WHITE NECK RUFF ---
      H.fillEllipse(g, 21.5, 24.5 + dy, 4.8, 5.4, '#c7bfb4');
      H.fillEllipse(g, 20.8, 23.8 + dy, 4.2, 4.8, '#f2eee6');
      H.fillEllipse(g, 19.5, 22.0 + dy, 2.6, 2.6, '#ffffff');
      // Fluffy ruff feather scallops
      H.px(g, 18, 28 + dy, 2, 2, '#ebe5da');
      H.px(g, 21, 29 + dy, 2, 2, '#d6cfc3');

      // --- BARE CRIMSON HEAD, CARUNCLE COMB & HOOKED GOLD BEAK (facing LEFT) ---
      const hx = 13;
      const hy = 22 + dy;
      // Neck & bare weathered crimson head
      H.drawLimb(g, 20, 23 + dy, hx + 1, hy, 3.6, 3.5, '#b8424b');
      H.fillEllipse(g, hx, hy, 4.6, 3.8, '#cc5259');
      H.fillEllipse(g, hx - 0.5, hy - 1.0, 3.0, 2.0, '#e36f71');
      // Prominent fleshy crimson condor comb (caruncle) on crown
      H.fillPoly(g, [
        [hx - 3, hy - 3], [hx - 1, hy - 7], [hx + 3, hy - 7], [hx + 5, hy - 4], [hx + 3, hy - 2],
      ], '#c92e3d');
      H.px(g, hx - 1, hy - 6, 4, 2, '#f0565e');
      H.px(g, hx, hy - 7, 2, 1, '#ff8787');
      // Fierce golden-amber raptor eye + dark brow
      H.px(g, hx - 2, hy - 2, 4, 1, '#5e1a24');
      H.px(g, hx - 2, hy - 1, 3, 2, '#1c1216');
      H.px(g, hx - 2, hy - 1, 2, 1, '#ffe052');
      // Huge hooked golden-ivory raptor beak (opens slightly on power downstroke f=2!)
      H.fillPoly(g, [
        [hx - 3, hy - 2], [hx - 9, hy - 1], [hx - 11, hy + 2], [hx - 9, hy + 4], [hx - 7, hy + 2], [hx - 3, hy + 2],
      ], '#f2c44d');
      H.px(g, hx - 8, hy - 1, 5, 1, '#fff0a6');
      H.px(g, hx - 11, hy + 2, 2, 2, '#7d4e16');
      if (f === 2) {
        // Screaming lower mandible agape
        H.fillPoly(g, [
          [hx - 3, hy + 2], [hx - 8, hy + 5], [hx - 4, hy + 5],
        ], '#c78c28');
        H.px(g, hx - 6, hy + 2, 3, 2, '#8a1e2e');
      } else {
        H.px(g, hx - 7, hy + 2, 4, 1, '#b87c20');
      }

      // --- NEAR WING (centerpiece 4-frame majestic wingbeat!) ---
      if (f === 0) {
        // High majestic upstroke
        H.fillPoly(g, [
          [26, 25 + dy], [22, 11], [30, 3], [46, 4], [43, 17], [37, 26 + dy],
        ], '#2f3242');
        // Pale silver-white Andean Condor secondary wing patch
        H.fillPoly(g, [
          [26, 15], [33, 8], [43, 9], [40, 17], [30, 21],
        ], '#d6dfeb');
        H.px(g, 31, 10, 9, 3, '#f2f6fc');
        // Slotted dark wingtip finger feathers
        H.px(g, 43, 3, 6, 2, '#1f212b');
        H.px(g, 45, 6, 6, 2, '#1f212b');
        H.px(g, 44, 9, 5, 2, '#2a2d3b');
      } else if (f === 1) {
        // Wide soaring spread
        H.fillPoly(g, [
          [24, 24 + dy], [34, 13], [55, 11], [57, 18], [44, 25 + dy], [28, 28 + dy],
        ], '#2f3242');
        // Gleaming white secondary wing band
        H.fillPoly(g, [
          [28, 20 + dy], [38, 14], [52, 14], [47, 20 + dy], [32, 24 + dy],
        ], '#dce4f0');
        H.px(g, 36, 15, 12, 2, '#ffffff');
        // Slotted wingtip primaries
        H.px(g, 54, 11, 5, 2, '#1f212b');
        H.px(g, 55, 14, 5, 2, '#1f212b');
        H.px(g, 53, 17, 5, 2, '#2a2d3b');
      } else if (f === 2) {
        // Power DOWNSTROKE: sweeping dramatically downward with splayed primaries!
        H.fillPoly(g, [
          [24, 24 + dy], [38, 24 + dy], [47, 41], [36, 48], [22, 43], [19, 31 + dy],
        ], '#2b2e3d');
        // Broad pale secondary band along upper mid-wing
        H.fillPoly(g, [
          [23, 28 + dy], [36, 28 + dy], [41, 36], [28, 38],
        ], '#d6dfeb');
        H.px(g, 26, 29 + dy, 10, 3, '#f2f6fc');
        // Splayed dark primary feather tips at bottom
        H.px(g, 25, 43, 3, 5, '#1c1e26');
        H.px(g, 30, 45, 3, 5, '#1c1e26');
        H.px(g, 36, 45, 3, 5, '#1c1e26');
        H.px(g, 42, 41, 4, 4, '#242733');
      } else {
        // Recovery sweep: mid-arc lifting back up
        H.fillPoly(g, [
          [24, 25 + dy], [32, 16 + dy], [52, 17 + dy], [50, 29 + dy], [35, 32 + dy], [25, 29 + dy],
        ], '#2f3242');
        H.fillPoly(g, [
          [28, 22 + dy], [45, 20 + dy], [44, 26 + dy], [30, 27 + dy],
        ], '#cfd9e8');
        H.px(g, 32, 21 + dy, 11, 2, '#eef3fa');
        H.px(g, 49, 18 + dy, 6, 2, '#1c1e26');
        H.px(g, 48, 22 + dy, 6, 2, '#1c1e26');
        H.px(g, 46, 26 + dy, 5, 2, '#242733');
      }

      frames.push(H.applyOutline(c, OUTLINE));
    }
    return frames;
  }

  /**
   * SAKURA BOSS: RAZOR-TUSK BOAR (62x52, 4 frames, facing LEFT)
   * Massive 4-frame charging hoof cycle, bristling spine ridge, shaded dark-umber
   * hide, fierce glowing eye, twin curved ivory tusks. Grounded at y = 50.
   */
  function buildSakuraBoss(H) {
    const frames = [];
    // 4-frame gallop hoof coordinates [nearFrontX, nearFrontY, farFrontX, farFrontY, nearBackX, nearBackY, farBackX, farBackY, bodyDy]
    const poses = [
      [13, 47, 23, 50, 49, 48, 56, 44, 0],
      [19, 50, 27, 46, 43, 50, 51, 47, 1],
      [25, 45, 16, 47, 38, 46, 46, 49, -2],
      [16, 48, 21, 50, 46, 50, 54, 46, -1],
    ];

    for (let f = 0; f < 4; f++) {
      const { c, g } = H.makeCanvas(62, 52);
      const [nfx, nfy, ffx, ffy, nbx, nby, fbx, fby, dy] = poses[f];

      // --- FAR LEGS (darker silhouette depth) ---
      H.drawLimb(g, 24, 34 + dy, ffx, ffy - 2, 3.6, 2.2, '#2e1b18');
      H.px(g, ffx - 2, ffy - 2, 4, 3, '#1d1519');
      H.drawLimb(g, 46, 33 + dy, fbx, fby - 2, 3.8, 2.1, '#2e1b18');
      H.px(g, fbx - 2, fby - 2, 4, 3, '#1d1519');

      // --- CURLING TUFTED BOAR TAIL (right side) ---
      const tailLift = f === 2 ? -3 : (f === 0 ? 1 : 0);
      H.drawLimb(g, 51, 24 + dy, 57, 20 + dy + tailLift, 1.5, 1.1, '#3d241e');
      H.fillEllipse(g, 58, 19 + dy + tailLift, 2.2, 1.8, '#261514');

      // --- BRISTLING DORSAL SPINE RIDGE (coarse wild boar crest!) ---
      const spikes = [
        [17, 13], [21, 10], [26, 9], [31, 10], [36, 11], [41, 13], [46, 15], [50, 18],
      ];
      for (let i = 0; i < spikes.length; i++) {
        const [sx, sy] = spikes[i];
        const puff = (f === 1 || f === 2) ? -1 : 0;
        H.fillPoly(g, [
          [sx - 2, sy + 6 + dy], [sx, sy + puff + dy], [sx + 3, sy + 6 + dy],
        ], i % 2 === 0 ? '#2b1a18' : '#4a2e25');
        H.px(g, sx, sy + puff + dy, 1, 3, '#825747');
      }

      // --- MASSIVE BARREL-CHESTED TORSO ---
      H.fillEllipse(g, 34, 26 + dy, 19.5, 12.2, '#3d241e');
      H.fillEllipse(g, 32, 24.5 + dy, 17.5, 10.5, '#5e3b2e');
      // Heavy muscular shoulder hump & sunlit upper back
      H.fillEllipse(g, 26, 21 + dy, 11.0, 7.2, '#784e3d');
      H.fillEllipse(g, 24, 18.5 + dy, 6.8, 3.6, '#966650');
      // Tactile coarse bristle dither along belly & flanks
      H.ditherRect(g, 20, 30 + dy, 26, 7, '#2c1816', 0);
      H.ditherRect(g, 34, 22 + dy, 14, 7, '#4d2f25', 1);

      // Caught pink sakura petals in the wild boar's dorsal bristles
      H.px(g, 29, 14 + dy, 2, 2, '#ff9ec7');
      H.px(g, 30, 14 + dy, 1, 1, '#ffd9ec');
      H.px(g, 42, 18 + dy, 2, 1, '#ffb8d8');

      // --- NEAR MUSCULAR LEGS + CLOVEN OBSIDIAN HOOVES ---
      // Near front leg
      H.drawLimb(g, 21, 33 + dy, nfx, nfy - 2, 4.4, 2.5, '#4d2f25');
      H.drawLimb(g, 20, 32 + dy, nfx - 0.5, nfy - 3, 2.5, 1.5, '#734a3a');
      H.fillPoly(g, [
        [nfx - 3, nfy], [nfx - 2, nfy - 3], [nfx + 2, nfy - 3], [nfx + 2, nfy],
      ], '#261e24');
      H.px(g, nfx - 2, nfy - 2, 2, 1, '#544652');
      // Near hind leg
      H.drawLimb(g, 44, 32 + dy, nbx, nby - 2, 4.8, 2.4, '#4d2f25');
      H.drawLimb(g, 43, 31 + dy, nbx - 0.5, nby - 3, 2.6, 1.4, '#734a3a');
      H.fillPoly(g, [
        [nbx - 3, nby], [nbx - 2, nby - 3], [nbx + 2, nby - 3], [nbx + 2, nby],
      ], '#261e24');
      H.px(g, nbx - 2, nby - 2, 2, 1, '#544652');

      // --- FAR CURVED IVORY TUSK (peeking behind snout) ---
      H.fillPoly(g, [
        [9, 32 + dy], [4, 27 + dy], [5, 22 + dy], [8, 26 + dy], [12, 30 + dy],
      ], '#cfc2a7');

      // --- LOWERED CHARGING HEAD & SNOUT (facing LEFT) ---
      const hx = 14;
      const hy = 27 + dy;
      H.fillPoly(g, [
        [hx + 8, hy - 9], [hx - 3, hy - 6], [hx - 9, hy + 1], [hx - 7, hy + 8],
        [hx + 4, hy + 9], [hx + 10, hy + 4],
      ], '#543429');
      H.fillPoly(g, [
        [hx + 6, hy - 8], [hx - 2, hy - 5], [hx - 7, hy + 1], [hx + 4, hy + 1],
      ], '#784e3d');
      // Swept-back tufted boar ears
      H.fillPoly(g, [
        [hx + 3, hy - 7], [hx + 8, hy - 13], [hx + 10, hy - 7],
      ], '#3d241e');
      H.px(g, hx + 6, hy - 10, 2, 3, '#8f5d52');

      // Flat armored snout disc + dark flaring nostrils
      H.fillEllipse(g, hx - 7.5, hy + 4.0, 2.6, 3.6, '#8f5c52');
      H.fillEllipse(g, hx - 8.2, hy + 3.5, 1.5, 2.4, '#b57b6e');
      H.px(g, hx - 9, hy + 3, 1, 2, '#2b1616');
      H.px(g, hx - 7, hy + 4, 1, 2, '#2b1616');

      // Heavy furious brow ridge + FIERCE GLOWING AMBER-RED EYE!
      H.px(g, hx - 3, hy - 3, 6, 2, '#2b1715');
      H.px(g, hx - 2, hy - 1, 4, 3, '#1a0e10');
      H.px(g, hx - 2, hy - 1, 3, 2, '#ff4824');
      H.px(g, hx - 2, hy - 1, 2, 1, '#ffe46b');

      // --- MASSIVE NEAR CURVED RAZOR IVORY TUSK ---
      H.fillPoly(g, [
        [hx - 2, hy + 7], [hx - 8, hy + 5], [hx - 12, hy - 2], [hx - 11, hy - 7],
        [hx - 8, hy - 2], [hx - 5, hy + 2], [hx + 1, hy + 4],
      ], '#dfd2b8');
      H.fillPoly(g, [
        [hx - 3, hy + 5], [hx - 8, hy + 3], [hx - 11, hy - 3], [hx - 11, hy - 7], [hx - 9, hy - 2],
      ], '#fff9eb');
      H.px(g, hx - 4, hy + 6, 4, 1, '#9c8c72');

      frames.push(H.applyOutline(c, OUTLINE));
    }
    return frames;
  }

  /**
   * TUNDRA BOSS: GLACIER MAMMOTH (62x52, 4 frames, facing LEFT)
   * Heavy 4-frame lumbering march, shaggy snow-dusted fur hump, sweeping trunk
   * animation, towering curved ivory tusks. Grounded at y = 50.
   */
  function buildTundraBoss(H) {
    const frames = [];
    // [nearFrontX, nearFrontY, farFrontX, farFrontY, nearBackX, nearBackY, farBackX, farBackY, bodyDy, trunkCurl]
    const poses = [
      [25, 50, 32, 48, 46, 48, 52, 50, 0, 0],
      [27, 50, 29, 50, 44, 50, 50, 48, 1, 1],
      [30, 48, 24, 50, 49, 50, 45, 48, -1, 2],
      [26, 49, 28, 50, 47, 50, 49, 50, 0, 1],
    ];

    for (let f = 0; f < 4; f++) {
      const { c, g } = H.makeCanvas(62, 52);
      const [nfx, nfy, ffx, ffy, nbx, nby, fbx, fby, dy, trunkMode] = poses[f];

      // --- FAR COLUMNAR LEGS ---
      H.drawLimb(g, 30, 33 + dy, ffx, ffy - 1, 4.4, 3.8, '#36211c');
      H.px(g, ffx - 3, ffy - 1, 2, 2, '#998f80');
      H.drawLimb(g, 49, 32 + dy, fbx, fby - 1, 4.4, 3.6, '#36211c');
      H.px(g, fbx - 3, fby - 1, 2, 2, '#998f80');

      // --- SHORT SHAGGY TAIL (right) ---
      H.drawLimb(g, 54, 24 + dy, 58, 30 + dy, 1.5, 1.2, '#472c23');
      H.px(g, 57, 30 + dy, 2, 3, '#2b1915');

      // --- FAR TOWERING IVORY TUSK (behind trunk) ---
      H.fillPoly(g, [
        [17, 25 + dy], [9, 27 + dy], [4, 21 + dy], [5, 15 + dy], [7, 20 + dy], [12, 24 + dy],
      ], '#cfc5b0');

      // --- COLOSSAL WOOLLY BODY & HIGH SHOULDER HUMP ---
      // Rear flank
      H.fillEllipse(g, 44, 25 + dy, 12.2, 11.4, '#4a2f25');
      H.fillEllipse(g, 43, 24 + dy, 10.6, 9.8, '#694536');
      // High sloped muscular shoulder hump
      H.fillEllipse(g, 31, 20 + dy, 12.0, 12.0, '#59392d');
      H.fillEllipse(g, 30, 18.5 + dy, 10.5, 10.2, '#78503e');
      // Shaggy hanging wool skirt fringe along underside
      for (let sx = 22; sx <= 52; sx += 4) {
        H.fillPoly(g, [
          [sx, 33 + dy], [sx + 2, 38 + dy + (sx % 8 === 0 ? 1 : 0)], [sx + 4, 33 + dy],
        ], sx < 38 ? '#4f3227' : '#3d251e');
      }
      H.ditherRect(g, 24, 26 + dy, 26, 8, '#3b241d', 0);
      H.ditherRect(g, 26, 16 + dy, 16, 8, '#8c614c', 1);

      // --- NEAR COLUMNAR SHAGGY LEGS + PALE TOENAILS ---
      H.drawLimb(g, 27, 33 + dy, nfx, nfy - 1, 5.0, 4.2, '#5c3b2e');
      H.drawLimb(g, 25.5, 32 + dy, nfx - 1, nfy - 2, 2.8, 2.4, '#7d5441');
      H.px(g, nfx - 4, nfy - 1, 2, 2, '#d9ccb6');
      H.px(g, nfx - 1, nfy - 1, 2, 2, '#bfb19b');

      H.drawLimb(g, 45, 33 + dy, nbx, nby - 1, 4.8, 4.0, '#523429');
      H.drawLimb(g, 43.5, 32 + dy, nbx - 1, nby - 2, 2.5, 2.1, '#734d3b');
      H.px(g, nbx - 4, nby - 1, 2, 2, '#d9ccb6');
      H.px(g, nbx - 1, nby - 1, 2, 2, '#bfb19b');

      // --- TOWERING DOMED SHAGGY HEAD (facing LEFT) ---
      const hx = 20;
      const hy = 15 + dy;
      H.fillEllipse(g, hx, hy, 7.6, 8.8, '#5c3b2e');
      H.fillEllipse(g, hx - 0.8, hy - 1.2, 6.2, 7.2, '#7d5441');
      H.fillEllipse(g, hx - 1.0, hy - 5.2, 4.8, 3.8, '#8f634d'); // Iconic high woolly dome
      // Small weathered woolly ear
      H.fillEllipse(g, hx + 6.5, hy + 2.5, 3.0, 4.2, '#472c23');
      H.fillEllipse(g, hx + 6.0, hy + 2.0, 1.8, 2.8, '#6e4939');

      // --- SCULPTED SNOW & GLACIAL FROST DUSTING ACROSS CROWN & HUMP ---
      H.fillPoly(g, [
        [15, 11 + dy], [17, 6 + dy], [22, 6 + dy], [26, 9 + dy],
        [33, 8 + dy], [42, 11 + dy], [49, 15 + dy], [46, 18 + dy],
        [36, 14 + dy], [25, 13 + dy],
      ], '#a3d3ed');
      H.fillPoly(g, [
        [16, 10 + dy], [18, 6 + dy], [22, 6 + dy], [27, 9 + dy],
        [34, 8 + dy], [41, 11 + dy], [47, 15 + dy], [42, 15 + dy],
        [34, 12 + dy], [24, 11 + dy],
      ], '#e8f7ff');
      H.px(g, 18, 6 + dy, 4, 2, '#ffffff');
      H.px(g, 30, 9 + dy, 8, 2, '#ffffff');

      // --- STOIC ICY-AMBER EYE UNDER FROSTED BROW ---
      H.px(g, hx - 5, hy + 1, 5, 2, '#36211c');
      H.px(g, hx - 4, hy + 3, 3, 2, '#1c1216');
      H.px(g, hx - 4, hy + 3, 2, 1, '#ffd966');

      // --- SWEEPING SHAGGY TRUNK ANIMATION ---
      if (trunkMode === 0) {
        // Low sweeping forward
        H.drawLimb(g, 14, 21 + dy, 10, 32 + dy, 3.6, 2.4, '#6e4939');
        H.drawLimb(g, 10, 32 + dy, 6, 40 + dy, 2.3, 1.5, '#59392d');
        H.drawLimb(g, 6, 40 + dy, 2.5, 37 + dy, 1.4, 1.1, '#7d5441');
      } else if (trunkMode === 1) {
        // Curling mid-forward
        H.drawLimb(g, 14, 21 + dy, 9, 30 + dy, 3.6, 2.4, '#6e4939');
        H.drawLimb(g, 9, 30 + dy, 4, 34 + dy, 2.3, 1.5, '#59392d');
        H.drawLimb(g, 4, 34 + dy, 3, 29 + dy, 1.4, 1.1, '#7d5441');
      } else {
        // Trumpet swing raised high-forward!
        H.drawLimb(g, 14, 21 + dy, 8, 26 + dy, 3.6, 2.3, '#6e4939');
        H.drawLimb(g, 8, 26 + dy, 3, 22 + dy, 2.2, 1.4, '#59392d');
        H.drawLimb(g, 3, 22 + dy, 5, 17 + dy, 1.4, 1.1, '#7d5441');
      }

      // --- TOWERING NEAR CURVED IVORY TUSK ---
      H.fillPoly(g, [
        [18, 24 + dy], [14, 31 + dy], [7, 31 + dy], [2, 23 + dy], [3, 14 + dy],
        [5, 19 + dy], [9, 26 + dy], [14, 26 + dy], [19, 21 + dy],
      ], '#dfd5be');
      H.fillPoly(g, [
        [17, 23 + dy], [13, 29 + dy], [7, 29 + dy], [3, 22 + dy], [3, 14 + dy],
        [4, 20 + dy], [8, 27 + dy], [14, 27 + dy],
      ], '#fffaf0');
      H.px(g, 8, 30 + dy, 6, 1, '#9c907b');

      frames.push(H.applyOutline(c, OUTLINE));
    }
    return frames;
  }

  /**
   * CANYON BOSS: CANYON SCORPION (62x52, 4 frames, facing LEFT)
   * 4-frame skittering legs, segmented rust-crimson armored carapace, snapping
   * front pincers, arching segmented tail with gleaming golden stinger!
   * Grounded at y = 50.
   */
  function buildCanyonBoss(H) {
    const frames = [];
    // [pincerGap, tailDx, tailDy, legPhase]
    const states = [
      [3.5, 0, 0, 0],
      [0.6, -2, 1, 1],
      [2.2, 1, -1, 2],
      [4.2, -1, 0, 3],
    ];

    for (let f = 0; f < 4; f++) {
      const { c, g } = H.makeCanvas(62, 52);
      const [pGap, tdx, tdy, lp] = states[f];

      // --- FAR SKITTERING LEGS (dark background silhouette) ---
      for (let i = 0; i < 4; i++) {
        const baseX = 25 + i * 5;
        const step = ((i + lp) % 2 === 0) ? -2 : 2;
        const footY = ((i + lp) % 2 === 0) ? 49 : 46;
        H.drawLimb(g, baseX, 36, baseX + step - 2, 41, 1.3, 1.0, '#4a1518');
        H.drawLimb(g, baseX + step - 2, 41, baseX + step - 4, footY, 1.0, 0.7, '#360e12');
      }

      // --- FAR FRONT PINCER (slightly higher & recessed behind near pincer) ---
      H.drawLimb(g, 19, 30, 12, 26, 2.2, 1.8, '#731d1c');
      H.fillPoly(g, [
        [13, 25], [8, 22], [3, 24 - pGap * 0.4], [9, 26],
      ], '#8c2620');
      H.fillPoly(g, [
        [13, 27], [7, 29], [4, 27 + pGap * 0.3], [9, 27],
      ], '#6b1919');

      // --- ARCHING SEGMENTED TAIL (METASOMA) + GLEAMING GOLDEN STINGER ---
      const tailSegs = [
        [45, 31, 3.6],
        [51, 29 + tdy * 0.3, 3.3],
        [55, 23 + tdy * 0.5, 3.0],
        [54 + tdx * 0.3, 15 + tdy * 0.7, 2.8],
        [48 + tdx * 0.5, 9 + tdy, 2.6],
        [40 + tdx * 0.7, 7 + tdy, 2.5],
        [32 + tdx * 0.9, 8 + tdy, 2.4],
      ];
      for (let i = 0; i < tailSegs.length; i++) {
        const [sx, sy, sr] = tailSegs[i];
        H.fillEllipse(g, sx, sy, sr + 0.4, sr, '#6e1b1b');
        H.fillEllipse(g, sx - 0.4, sy - 0.5, sr - 0.2, sr - 0.4, '#b83828');
        H.fillEllipse(g, sx - 0.8, sy - 1.0, Math.max(1.0, sr - 1.2), Math.max(0.8, sr - 1.4), '#eb7444');
        if (i > 0) {
          // Dark chitin joint seam between segments
          H.px(g, sx - 1, sy + 1, 2, 1, '#3b0e12');
        }
      }
      // Bulbous crimson venom telson
      const vx = 25 + tdx;
      const vy = 10 + tdy;
      H.fillEllipse(g, vx, vy, 3.4, 2.8, '#8c2220');
      H.fillEllipse(g, vx - 0.4, vy - 0.6, 2.5, 1.9, '#db4f35');
      H.px(g, vx - 1, vy - 2, 3, 1, '#ff9d5c');
      // GLEAMING CURVED GOLDEN VENOM STINGER pointing LEFT!
      H.fillPoly(g, [
        [vx - 2, vy - 2], [vx - 7, vy - 1], [vx - 10, vy + 3], [vx - 6, vy + 2], [vx - 2, vy + 2],
      ], '#e6a324');
      H.fillPoly(g, [
        [vx - 3, vy - 1], [vx - 7, vy - 1], [vx - 10, vy + 3], [vx - 7, vy + 1],
      ], '#fff29e');
      H.px(g, vx - 10, vy + 3, 1, 1, '#ffffff');

      // --- SEGMENTED RUST-CRIMSON ARMORED CARAPACE (x = 17..47, y = 25..39) ---
      // Base abdominal hull
      H.fillEllipse(g, 33, 32, 14.8, 6.8, '#6b1a1a');
      // 5 overlapping curved chitin armor plates
      for (let p = 0; p < 5; p++) {
        const px0 = 21 + p * 5;
        const py0 = 26 + Math.abs(p - 2) * 0.6;
        H.fillEllipse(g, px0 + 2, py0 + 5, 3.6, 6.0 - Math.abs(p - 2) * 0.4, '#8f2521');
        H.fillEllipse(g, px0 + 1.5, py0 + 3.8, 3.0, 4.6 - Math.abs(p - 2) * 0.3, '#c94630');
        H.px(g, px0, Math.round(py0 + 1), 3, 2, '#f28b4b'); // Specular armor ridge
        H.px(g, px0 + 4, Math.round(py0 + 2), 1, 8, '#451014'); // Plate seam
      }
      H.ditherRect(g, 22, 35, 22, 3, '#4a1216', 0);

      // --- ARMORED CEPHALOTHORAX, EYES & MANDIBLES (facing LEFT) ---
      H.fillEllipse(g, 20, 32.5, 5.2, 5.0, '#9e2c24');
      H.fillEllipse(g, 19, 31.2, 4.0, 3.4, '#d95336');
      H.px(g, 17, 29, 4, 1, '#f79859');
      // Gleaming golden-amber scorpion cluster eyes
      H.px(g, 16, 31, 2, 2, '#ffe066');
      H.px(g, 19, 31, 2, 2, '#ffae33');
      H.px(g, 16, 31, 1, 1, '#ffffff');
      // Sharp front chelicerae mandibles
      H.px(g, 14, 34, 2, 2, '#4a1216');
      H.px(g, 13, 35, 2, 1, '#f0b12e');

      // --- NEAR ARTICULATED SKITTERING LEGS (4 bold jointed legs) ---
      for (let i = 0; i < 4; i++) {
        const hipX = 23 + i * 6;
        const lift = ((i + lp) % 2 === 0) ? 0 : -3;
        const stride = ((i + lp) % 2 === 0) ? -2 : 2;
        const kneeX = hipX + stride - 1;
        const kneeY = 41 + lift * 0.5;
        const footX = hipX + stride - 3;
        const footY = 50 + lift;
        H.drawLimb(g, hipX, 36, kneeX, kneeY, 1.8, 1.4, '#b83728');
        H.px(g, kneeX - 1, kneeY - 1, 2, 1, '#f28b4b');
        H.drawLimb(g, kneeX, kneeY, footX, footY, 1.3, 0.8, '#85221e');
        H.px(g, footX - 1, footY, 2, 1, '#4a1216');
      }

      // --- MASSIVE SNAPPING NEAR FRONT PINCER (PEDIPALP) ---
      // Armored forearm
      H.drawLimb(g, 20, 34, 13, 34, 2.8, 2.4, '#a62f26');
      H.px(g, 14, 32, 5, 1, '#f28b4b');
      // Broad armored claw palm
      H.fillEllipse(g, 10.5, 34, 3.6, 3.4, '#8f2420');
      H.fillEllipse(g, 10.0, 33.2, 2.8, 2.5, '#d44c33');
      H.px(g, 9, 31, 3, 1, '#f79859');
      // Upper snapping claw blade
      const topY = Math.round(32 - pGap);
      H.fillPoly(g, [
        [10, 33], [5, topY - 1], [1, topY + 2], [4, topY + 3], [9, 34],
      ], '#c94630');
      H.px(g, 3, topY, 4, 1, '#ff9d5c');
      // Lower snapping claw blade
      const botY = Math.round(36 + pGap);
      H.fillPoly(g, [
        [10, 35], [5, botY + 1], [2, botY - 1], [5, botY - 2], [9, 35],
      ], '#9e2a22');
      H.px(g, 3, botY - 1, 3, 1, '#e67845');

      frames.push(H.applyOutline(c, OUTLINE));
    }
    return frames;
  }

  // =========================================================================
  // 11. BOSS PROJECTILE — HURLED JAGGED ROCK / GUST (18x16)
  // =========================================================================

  function buildBossRock(H) {
    const { c, g } = H.makeCanvas(18, 16);

    // Trailing earthen wind-gust streaks moving left (trailing right: x = 10..16)
    H.px(g, 10, 4, 6, 2, '#d9c2a3');
    H.px(g, 12, 4, 4, 1, '#fff3d9');
    H.px(g, 11, 8, 6, 2, '#c7ab8b');
    H.px(g, 10, 11, 5, 2, '#b09072');

    // Angular jagged hurled wilderness boulder core (x = 2..12, y = 2..13)
    H.fillPoly(g, [
      [2, 8], [4, 3], [9, 2], [12, 5], [12, 11], [8, 13], [3, 12],
    ], '#5c4b47');
    // Sunlit upper-left jagged rock facet
    H.fillPoly(g, [
      [2, 8], [4, 3], [9, 2], [9, 6], [5, 9],
    ], '#a38d82');
    H.px(g, 5, 3, 4, 2, '#d9c8ba');
    // Deep lower-right shadow plane + fracture crack
    H.fillPoly(g, [
      [8, 6], [12, 5], [12, 11], [8, 13], [5, 11],
    ], '#3d302e');
    H.px(g, 6, 6, 2, 1, '#241b1b');
    H.px(g, 7, 7, 1, 3, '#241b1b');

    return H.applyOutline(c, OUTLINE);
  }

  // =========================================================================
  // PUBLIC BUILDER API
  // =========================================================================

  function buildWorldSprites() {
    const H = getToolkit();
    return {
      obstacles: {
        andean: [buildAndeanSolid(H), buildAndeanBreakable(H)],
        sakura: [buildSakuraSolid(H), buildSakuraBreakable(H)],
        tundra: [buildTundraSolid(H), buildTundraBreakable(H)],
        canyon: [buildCanyonSolid(H), buildCanyonBreakable(H)],
      },
      overhangs: {
        andean: buildAndeanOverhang(H),
        sakura: buildSakuraOverhang(H),
        tundra: buildTundraOverhang(H),
        canyon: buildCanyonOverhang(H),
      },
      tallSpires: {
        andean: buildAndeanSpire(H),
        sakura: buildSakuraSpire(H),
        tundra: buildTundraSpire(H),
        canyon: buildCanyonSpire(H),
      },
      mushroomIdle: buildMushroom(H, false),
      mushroomSprung: buildMushroom(H, true),
      hawkFrames: buildHawkFrames(H),
      featherWarn: buildFeatherWarn(H),
      boulderFrames: buildBoulderFrames(H),
      coinFrames: buildCoinFrames(H),
      totemTokenFrames: buildTotemTokenFrames(H),
      bosses: {
        andean: buildAndeanBoss(H),
        sakura: buildSakuraBoss(H),
        tundra: buildTundraBoss(H),
        canyon: buildCanyonBoss(H),
      },
      bossRock: buildBossRock(H),
    };
  }

  global.HappyLlamaWorldSprites = {
    buildWorldSprites,
  };
})(window);
