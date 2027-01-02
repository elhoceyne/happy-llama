/**
 * Modular Pixel-Art Sprite Bank Assembler (`window.HappyLlamaSprites`).
 * Composes:
 *  - `HappyLlamaMountSprites` (56x48 8-frame biomechanical quadruped mounts + 4-frame duckRun + jump/down)
 *  - `HappyLlamaRiderSprites` (seated folkloric riders with stirrups, reins, cloth sway, 2-phase throw, weapons & gear)
 *  - `HappyLlamaWorldSprites` (46 grounded natural biome obstacles, overhangs, spires, hawks, boulders & 4-frame bosses)
 */
(function (global) {
  'use strict';

  const Mounts = global.HappyLlamaMountSprites;
  const Riders = global.HappyLlamaRiderSprites;
  const World = global.HappyLlamaWorldSprites;

  class PixelSpriteBank {
    constructor() {
      this.mounts = {};
      for (const id of ['llama', 'horse', 'wolf', 'bear']) {
        const raw = Mounts.buildMountFrames(id);
        const run = raw.run.map((f, i) => Riders.compositeRiderOntoMount(f, id, 'ride', i));
        const duckRun = raw.duckRun.map((f, i) => Riders.compositeRiderOntoMount(f, id, 'duck', i));
        this.mounts[id] = {
          run,
          duckRun,
          takeoff: Riders.compositeRiderOntoMount(raw.takeoff, id, 'jump', 1),
          apex: Riders.compositeRiderOntoMount(raw.apex, id, 'jump', 3),
          fall: Riders.compositeRiderOntoMount(raw.fall, id, 'jump', 5),
          throwWindup: Riders.compositeRiderOntoMount(raw.run[1], id, 'throwWindup', 1),
          throwRelease: Riders.compositeRiderOntoMount(raw.run[2], id, 'throwRelease', 2),
          down: Riders.compositeRiderOntoMount(raw.down, id, 'down', 0),
          preview: run[1],
        };
      }

      this.weapons = Riders.buildWeapons();

      const w = World.buildWorldSprites();
      this.obstacles = w.obstacles;
      this.overhangs = w.overhangs;
      this.tallSpires = w.tallSpires;
      this.mushroomIdle = w.mushroomIdle;
      this.mushroomSprung = w.mushroomSprung;
      this.hawkFrames = w.hawkFrames;
      this.featherWarn = w.featherWarn;
      this.boulderFrames = w.boulderFrames;
      this.coinFrames = w.coinFrames;
      this.totemTokenFrames = w.totemTokenFrames;
      this.bosses = w.bosses;
      this.bossRock = w.bossRock;

      this._cosmeticCache = {};
    }

    getCosmeticSprite(item) {
      if (!item) return null;
      if (!Object.prototype.hasOwnProperty.call(this._cosmeticCache, item.id)) {
        this._cosmeticCache[item.id] = Riders.renderCosmeticSprite(item);
      }
      return this._cosmeticCache[item.id];
    }
  }

  global.HappyLlamaSprites = new PixelSpriteBank();
})(window);
