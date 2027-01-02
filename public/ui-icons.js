/**
 * Happy Llama v20 — Carved-Timber / Sunlit-Gold Inline SVG Registry & Pixel-Art Totem Painter
 * Zero Unicode emojis or dingbats. Exports `window.HappyLlamaIcons`.
 */
(function (global) {
  'use strict';

  const INK = '#181014';

  // Handcrafted 24x24 viewBox SVG inner paths (carved-timber, sunlit-gold, emerald, bone-rim)
  const ICONS = {
    // --- Economy / Meta ---
    coin:
      `<circle cx="12" cy="12" r="9.5" fill="#d98a1c" stroke="${INK}" stroke-width="2"/>` +
      `<circle cx="12" cy="11.4" r="7.4" fill="#ffe04d" stroke="#a65f0e" stroke-width="1.2"/>` +
      `<polygon points="12,6.2 13.5,9.8 17.3,10.1 14.3,12.5 15.2,16.2 12,14.2 8.8,16.2 9.7,12.5 6.7,10.1 10.5,9.8" fill="#fff7bf" stroke="#a65f0e" stroke-width="0.9" stroke-linejoin="round"/>`,

    trophy:
      `<path d="M6.5 4h11v4.8a5.5 5.5 0 0 1-11 0V4z" fill="#ffe04d" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M6.5 5.5H3.5a2 2 0 0 0 0 4h3M17.5 5.5h3a2 2 0 0 1 0 4h-3" fill="none" stroke="#d98a1c" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M10 14h4v3.5h3.5V20h-11v-2.5H10V14z" fill="#d98a1c" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M9.5 6.2h5v1.6h-5z" fill="#fff7bf"/>`,

    herb:
      `<path d="M12 20V11" stroke="#2d6e39" stroke-width="2.2" stroke-linecap="round"/>` +
      `<path d="M12 14C6.5 14 4 9.5 5 5.2c4.3-.8 8 2.2 7 8.8z" fill="#40c965" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M12 12.5c5.2 0 7.8-4.2 7-8.2-4.2-.8-7.6 2-7 8.2z" fill="#9ef7b0" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M9.5 16.5h5" stroke="#d98a1c" stroke-width="2.2" stroke-linecap="round"/>`,

    totem:
      `<rect x="6" y="3" width="12" height="18" rx="2.5" fill="#8c5838" stroke="${INK}" stroke-width="1.8"/>` +
      `<path d="M8 7h8M8 12h8M8 17h8" stroke="#3f2619" stroke-width="1.6" stroke-linecap="round"/>` +
      `<circle cx="10" cy="9.5" r="1.3" fill="#ffe04d"/>` +
      `<circle cx="14" cy="9.5" r="1.3" fill="#ffe04d"/>` +
      `<path d="M10 14.5h4" stroke="#f3e3c6" stroke-width="1.8" stroke-linecap="round"/>`,

    gift:
      `<rect x="4" y="9.5" width="16" height="11" rx="2" fill="#8c5328" stroke="${INK}" stroke-width="1.8"/>` +
      `<rect x="3" y="6.5" width="18" height="3.8" rx="1.2" fill="#b36d36" stroke="${INK}" stroke-width="1.8"/>` +
      `<rect x="10.2" y="6.5" width="3.6" height="14" fill="#c92a42" stroke="${INK}" stroke-width="1.4"/>` +
      `<path d="M12 6.5c-2.6 0-4.5-1.2-4.5-2.6S9.2 2.2 12 5.2c2.8-3 4.5-2.7 4.5-1.3S14.6 6.5 12 6.5z" fill="#e6455a" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<circle cx="12" cy="13.5" r="2.1" fill="#ffe04d" stroke="${INK}" stroke-width="1.2"/>`,

    streak:
      `<path d="M12.5 2.6c1.2 3.2 4.8 4.8 4.8 9.2a5.5 5.5 0 0 1-11 0c0-2.6 1.5-4.7 2.8-6.1.1 1.6 1 2.5 1.8 2.7-.6-2.4.4-4.5 1.6-5.8z" fill="#eb8a24" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M12 10.2c1.2 1.4 2.3 2.5 2.3 4.2a2.5 2.5 0 0 1-5 0c0-1.3.9-2.5 2.7-4.2z" fill="#ffe04d"/>` +
      `<path d="M6.5 20.5h11" stroke="#694430" stroke-width="2.4" stroke-linecap="round"/>`,

    star:
      `<polygon points="12,2.6 14.9,8.4 21.3,9.3 16.6,13.8 17.8,20.2 12,17.1 6.2,20.2 7.4,13.8 2.7,9.3 9.1,8.4" fill="#ffe04d" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<polygon points="12,5.3 13.7,9.1 17.7,9.7 14.8,12.5 15.5,16.5 12,14.5" fill="#fff7bf"/>`,

    starHollow:
      `<polygon points="12,2.8 14.8,8.5 21.1,9.4 16.5,13.8 17.6,20 12,17 6.4,20 7.5,13.8 2.9,9.4 9.2,8.5" fill="#2e1c14" stroke="#9e8268" stroke-width="1.8" stroke-linejoin="round"/>`,

    check:
      `<path d="M4.5 12.6l5 5.1 10-10.6" fill="none" stroke="${INK}" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M4.5 12.6l5 5.1 10-10.6" fill="none" stroke="#f3e3c6" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`,

    lock:
      `<path d="M7.5 10.5V7.8a4.5 4.5 0 0 1 9 0v2.7" fill="none" stroke="#c7bfb6" stroke-width="2.4" stroke-linecap="round"/>` +
      `<rect x="5" y="10.2" width="14" height="10.5" rx="2.4" fill="#694430" stroke="${INK}" stroke-width="1.8"/>` +
      `<circle cx="12" cy="14.6" r="1.6" fill="#ffe04d"/>` +
      `<path d="M12 16v2.2" stroke="#ffe04d" stroke-width="1.8" stroke-linecap="round"/>`,

    info:
      `<rect x="4" y="3.5" width="16" height="17" rx="3" fill="#e8d4b0" stroke="${INK}" stroke-width="1.8"/>` +
      `<path d="M7.5 7.5h9" stroke="#8c5838" stroke-width="1.5" stroke-linecap="round"/>` +
      `<circle cx="12" cy="10.2" r="1.4" fill="${INK}"/>` +
      `<path d="M12 13v4.6" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`,

    close:
      `<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="${INK}" stroke-width="5.2" stroke-linecap="round"/>` +
      `<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="#fff9ec" stroke-width="2.8" stroke-linecap="round"/>`,

    // --- Navigation / Social ---
    play:
      `<polygon points="6.5,4 20.5,12 6.5,20" fill="#fff9ec" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`,

    replay:
      `<path d="M18.2 7.5A7.6 7.6 0 1 0 19.6 14" fill="none" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/>` +
      `<path d="M18.2 7.5A7.6 7.6 0 1 0 19.6 14" fill="none" stroke="#fff9ec" stroke-width="2.6" stroke-linecap="round"/>` +
      `<polygon points="19.5,3.5 20.6,10.2 14,9.2" fill="#fff9ec" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`,

    pause:
      `<rect x="5.5" y="4.5" width="4.8" height="15" rx="1.4" fill="#fff9ec" stroke="${INK}" stroke-width="1.8"/>` +
      `<rect x="13.7" y="4.5" width="4.8" height="15" rx="1.4" fill="#fff9ec" stroke="${INK}" stroke-width="1.8"/>`,

    camp:
      `<path d="M3 11.5L12 3.8l9 7.7v8.7h-6.2v-5.6H9.2v5.6H3v-8.7z" fill="#e8d4b0" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M2.5 11.8L12 3.5l9.5 8.3" fill="none" stroke="#c94b2d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,

    store:
      `<path d="M3 10.5L5.2 4.5h13.6L21 10.5H3z" fill="#d9483b" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M8.5 4.5v6M15.5 4.5v6" stroke="#f3e3c6" stroke-width="2"/>` +
      `<rect x="4.5" y="10.5" width="15" height="9.5" rx="1.2" fill="#7a4829" stroke="${INK}" stroke-width="1.8"/>` +
      `<path d="M9.5 20v-6.2a2.5 2.5 0 0 1 5 0V20" fill="#2e180f" stroke="${INK}" stroke-width="1.5"/>`,

    chest:
      `<rect x="3.5" y="8" width="17" height="12" rx="2.2" fill="#8c4b22" stroke="${INK}" stroke-width="1.8"/>` +
      `<path d="M3.5 12.5h17" stroke="${INK}" stroke-width="1.8"/>` +
      `<rect x="6.5" y="8" width="2.4" height="12" fill="#d98a1c" stroke="${INK}" stroke-width="1.2"/>` +
      `<rect x="15.1" y="8" width="2.4" height="12" fill="#d98a1c" stroke="${INK}" stroke-width="1.2"/>` +
      `<rect x="10.2" y="10.8" width="3.6" height="4.2" rx="0.8" fill="#ffe04d" stroke="${INK}" stroke-width="1.3"/>`,

    gear:
      `<rect x="4.5" y="7.5" width="15" height="13" rx="2.6" fill="#8c5328" stroke="${INK}" stroke-width="1.8"/>` +
      `<path d="M8.5 7.5V5.6a3.5 3.5 0 0 1 7 0v1.9" fill="none" stroke="#f3e3c6" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M4.5 12.8h15" stroke="${INK}" stroke-width="1.8"/>` +
      `<rect x="10.2" y="11" width="3.6" height="4" rx="0.8" fill="#ffe04d" stroke="${INK}" stroke-width="1.4"/>`,

    saddle:
      `<path d="M4 13c1.5-4.5 4-6.5 6.5-5.5 2 .8 3.2 2 5.5 1.5 2-.4 3.5-2 4.5-3.2.8 4.4-.5 9.2-4 11.2-3.5 2-8.8 1.5-11.5-.8-.8-.7-1.4-2-1-3.2z" fill="#a65b2b" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M9.5 15.5v4.5M14.5 15.5v4" stroke="#d98a1c" stroke-width="2" stroke-linecap="round"/>` +
      `<circle cx="9.5" cy="20" r="1.4" fill="#ffe04d" stroke="${INK}" stroke-width="1.2"/>`,

    mount:
      `<path d="M4.5 15.5c1-3.2 3.2-4.5 6.5-4.8l3.5-4.2 1.2-2.7 1.8 2.2 2.4.8-1 2.2-2.5.4-1.6 3.8 2.2 6.8h-2.5l-1.7-4.5H9.5L7.6 20H5.2l1.2-4.5H4.5z" fill="#f3e3c6" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>` +
      `<circle cx="16.5" cy="7.6" r="1" fill="${INK}"/>`,

    mountain:
      `<path d="M2.5 19.5L9.5 6.5l4.2 6.8 2.8-4.1 5 10.3H2.5z" fill="#40c965" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M7.3 10.5L9.5 6.5l2.1 3.4-1.4.8-1.4-.9-1.5.7z" fill="#fff9ec"/>`,

    invite:
      `<path d="M6 20V4.5" stroke="#f3e3c6" stroke-width="2.2" stroke-linecap="round"/>` +
      `<polygon points="7,4.5 19.5,8.2 7,12" fill="#ffe04d" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>` +
      `<path d="M10.5 7.2l3 1-3 1z" fill="#c92a42"/>`,

    share:
      `<path d="M4 17.5c1.8-5.2 5.6-7.5 10.2-7.5V6.2L20.5 12l-6.3 5.8V14c-4 0-7.2 1.2-10.2 3.5z" fill="#ffe04d" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<circle cx="14" cy="12" r="1.4" fill="#c92a42"/>`,

    soundOn:
      `<path d="M4 9v6h4l5 4V5L8 9H4z" fill="#fff9ec" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<path d="M16 8.5a4.8 4.8 0 0 1 0 7M18.6 6a8.2 8.2 0 0 1 0 12" fill="none" stroke="#ffe04d" stroke-width="2" stroke-linecap="round"/>`,

    soundOff:
      `<path d="M4 9v6h4l5 4V5L8 9H4z" fill="#d8c0a0" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<path d="M15.8 9l5.2 6m0-6l-5.2 6" fill="none" stroke="#e6455a" stroke-width="2.4" stroke-linecap="round"/>`,

    chevronDown:
      `<path d="M5.5 8.5L12 15.5l6.5-7" fill="none" stroke="${INK}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M5.5 8.5L12 15.5l6.5-7" fill="none" stroke="#ffe04d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,

    chevronUp:
      `<path d="M5.5 15.5L12 8.5l6.5 7" fill="none" stroke="${INK}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M5.5 15.5L12 8.5l6.5 7" fill="none" stroke="#ffe04d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,

    // --- Combat / HUD ---
    duckDown:
      `<path d="M12 4v10" stroke="${INK}" stroke-width="5.2" stroke-linecap="round"/>` +
      `<path d="M12 4v10" stroke="#9ef7b0" stroke-width="2.8" stroke-linecap="round"/>` +
      `<polygon points="5.5,12 18.5,12 12,20" fill="#9ef7b0" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`,

    target:
      `<circle cx="12" cy="12" r="9" fill="#c92a42" stroke="${INK}" stroke-width="1.8"/>` +
      `<circle cx="12" cy="12" r="5.5" fill="#f3e3c6" stroke="${INK}" stroke-width="1.4"/>` +
      `<circle cx="12" cy="12" r="2.4" fill="#ffe04d" stroke="${INK}" stroke-width="1.2"/>`,

    spear:
      `<path d="M4.5 19.5L15.8 8.2" stroke="#d49d62" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M4.5 19.5L15.8 8.2" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>` +
      `<polygon points="13.5,6 20.5,3.5 18,10.5" fill="#f3e3c6" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>` +
      `<path d="M12.5 9.2l2.3 2.3" stroke="#c92a42" stroke-width="2.2" stroke-linecap="round"/>`,

    hatchet:
      `<path d="M6 19.5L16.5 7" stroke="#c9884f" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M12.2 5.2c3.2-1.2 6.8.2 7.8 3.6-1.4 2.4-3.8 3.5-6.6 3l-1.2-6.6z" fill="#e6edf2" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M13.5 10.5l-2-2" stroke="#c92a42" stroke-width="2" stroke-linecap="round"/>`,

    bow:
      `<path d="M7.5 4.2c6.5 1.8 9.2 5.2 9.2 7.8s-2.7 6-9.2 7.8" fill="none" stroke="#c9884f" stroke-width="2.8" stroke-linecap="round"/>` +
      `<path d="M7.5 4.2v15.6" stroke="#f3e3c6" stroke-width="1.4"/>` +
      `<path d="M5 12h14.5" stroke="#ffe04d" stroke-width="2" stroke-linecap="round"/>` +
      `<polygon points="16.5,9.5 21,12 16.5,14.5" fill="#f3e3c6" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`,

    harpoon:
      `<path d="M4.5 19.5L16.5 7.5" stroke="#8c5838" stroke-width="3" stroke-linecap="round"/>` +
      `<polygon points="13.5,5 20.5,3.5 19,10.5 16.4,8.2" fill="#b8d0de" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>` +
      `<path d="M11.5 12.5l-3-1.2" stroke="#b8d0de" stroke-width="2.2" stroke-linecap="round"/>`,

    stampede:
      `<path d="M3 8.5h11.5a2.6 2.6 0 1 0-2-4.2" fill="none" stroke="#ffe04d" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M2.5 13h15a2.8 2.8 0 1 1-2.2 4.5" fill="none" stroke="#9ef7b0" stroke-width="2.4" stroke-linecap="round"/>` +
      `<path d="M5.5 17.5h6.5" fill="none" stroke="#f3e3c6" stroke-width="2.2" stroke-linecap="round"/>`,

    arch:
      `<path d="M4 20V11a8 8 0 0 1 16 0v9h-3.6v-8.5a4.4 4.4 0 0 0-8.8 0V20H4z" fill="#8c5328" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M5 10.5c3-2 11-2 14 0" fill="none" stroke="#40c965" stroke-width="2.4" stroke-linecap="round"/>`,

    log:
      `<rect x="3.5" y="8" width="17" height="8" rx="3" fill="#8c5328" stroke="${INK}" stroke-width="1.8"/>` +
      `<ellipse cx="18" cy="12" rx="2.2" ry="3.8" fill="#e8d4b0" stroke="${INK}" stroke-width="1.5"/>` +
      `<path d="M7 10.5h6M8 13.5h5" stroke="#3f2619" stroke-width="1.5" stroke-linecap="round"/>`,

    fang:
      `<path d="M5.5 5.5c1.2 6.8 4.4 11.4 11.2 14-1.8-4.5-2.6-8.6-2-14-3 1.4-6.2 1.4-9.2 0z" fill="#fff9ec" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M8.5 7.5c.8 3.6 2.4 6.5 5 8.5" fill="none" stroke="#d9c09c" stroke-width="1.5" stroke-linecap="round"/>`,

    // --- Bosses ---
    condor:
      `<path d="M2.5 11.5c3.5-4.8 7-5.5 9.5-3.2 2.5-2.3 6-1.6 9.5 3.2-3 .5-5.6 1.5-7 3.8L12 19.5l-2.5-4.2c-1.4-2.3-4-3.3-7-3.8z" fill="#5e453b" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<polygon points="10.2,11 13.8,11 12,14.8" fill="#ffe04d" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>` +
      `<circle cx="10.2" cy="9.4" r="1" fill="#fff9ec"/><circle cx="13.8" cy="9.4" r="1" fill="#fff9ec"/>`,

    boar:
      `<ellipse cx="12" cy="13" rx="7.5" ry="6.2" fill="#694430" stroke="${INK}" stroke-width="1.8"/>` +
      `<ellipse cx="12" cy="15.2" rx="3.4" ry="2.2" fill="#c9886b" stroke="${INK}" stroke-width="1.4"/>` +
      `<path d="M5.5 15.5c-1.6-1-2.2-2.6-1.5-4.2 1.2 1.2 2.2 2 3.2 2.2M18.5 15.5c1.6-1 2.2-2.6 1.5-4.2-1.2 1.2-2.2 2-3.2 2.2" fill="#fff9ec" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<circle cx="9.2" cy="11.2" r="1.1" fill="#ffe04d"/><circle cx="14.8" cy="11.2" r="1.1" fill="#ffe04d"/>`,

    mammoth:
      `<ellipse cx="12" cy="11.5" rx="7.5" ry="6.8" fill="#7a5640" stroke="${INK}" stroke-width="1.8"/>` +
      `<path d="M12 13.5v6.2c0 1.2 1.6 1.5 2.2.6" fill="none" stroke="#694430" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M6 14.5c-2.5 1.8-2.2 4.8.8 5.2M18 14.5c2.5 1.8 2.2 4.8-.8 5.2" fill="none" stroke="#fff9ec" stroke-width="2.4" stroke-linecap="round"/>` +
      `<circle cx="9.2" cy="10.5" r="1.1" fill="#ffe04d"/><circle cx="14.8" cy="10.5" r="1.1" fill="#ffe04d"/>`,

    scorpion:
      `<ellipse cx="12" cy="14.5" rx="4.5" ry="5" fill="#b84a27" stroke="${INK}" stroke-width="1.8"/>` +
      `<path d="M12 9.5C12 5 15.5 3.5 18 5.2" fill="none" stroke="#d95b2b" stroke-width="2.8" stroke-linecap="round"/>` +
      `<polygon points="17.5,3.5 20.5,5.5 17.2,7" fill="#ffe04d" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>` +
      `<path d="M8 12.5L4.5 9.5l1.5-2.5M16 12.5l3.5-3-1.5-2.5" fill="none" stroke="#d95b2b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  };

  // Alias map so every blueprint key AND mandatory requirement key resolves cleanly
  const ALIASES = {
    starFilled: 'star',
    starEmpty: 'starHollow',
    flame: 'streak',
    fire: 'streak',
    arrowDown: 'duckDown',
    chevron: 'chevronDown',
    pack: 'gear',
    pennant: 'invite',
    wind: 'stampede',
    ride: 'mount',
    hawk: 'condor',
  };

  function resolveIconBody(name) {
    const key = ALIASES[name] || name;
    return ICONS[key] || ICONS.star;
  }

  function svg(name, extraClass) {
    const cls = extraClass ? `ic ${extraClass}` : 'ic';
    return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${resolveIconBody(name)}</svg>`;
  }

  function starsHtml(filled, total, cls) {
    const count = Math.max(1, Number(total) || 3);
    const fillCount = Math.max(0, Math.min(count, Number(filled) || 0));
    const iconCls = cls || 'ic-xs';
    let out = '<span class="stars-inline">';
    for (let i = 0; i < count; i++) {
      out += svg(i < fillCount ? 'star' : 'starHollow', iconCls);
    }
    out += '</span>';
    return out;
  }

  function missionIcon(type) {
    switch (type) {
      case 'dist': return 'mount';
      case 'coins': return 'coin';
      case 'duck': return 'duckDown';
      case 'smash': return 'target';
      case 'hawks': return 'condor';
      case 'boss': return 'trophy';
      default: return 'star';
    }
  }

  function bossIcon(id) {
    switch (id) {
      case 'andean': return 'condor';
      case 'sakura': return 'boar';
      case 'tundra': return 'mammoth';
      case 'canyon': return 'scorpion';
      default: return 'fang';
    }
  }

  function weaponIcon(kind) {
    switch (kind) {
      case 'spear': return 'spear';
      case 'hatchet': return 'hatchet';
      case 'arrow': return 'bow';
      case 'harpoon': return 'harpoon';
      default: return 'spear';
    }
  }

  // =========================================================================
  // 56x56 PIXEL-ART TOTEM STONE CANVAS PAINTER (28x28 logical grid scaled 2x)
  // =========================================================================
  const TOTEM_KINDS = ['herb', 'mount', 'coin', 'wind'];

  const TOTEM_KIND_ALIAS = {
    revive: 'herb',
    surge: 'mount',
    coins: 'coin',
    headstart: 'wind',
    herb: 'herb',
    mount: 'mount',
    coin: 'coin',
    wind: 'wind',
  };

  function px2(g, x, y, w, h, color) {
    g.fillStyle = color;
    g.fillRect(x * 2, y * 2, w * 2, h * 2);
  }

  function drawEmblemHerb(g) {
    // 1px dark outline behind twin-leaf Andean herb sprig
    const outline = [
      [12, 6, 4, 2], [9, 8, 10, 4], [7, 10, 14, 5], [9, 15, 10, 3], [12, 18, 4, 4],
    ];
    for (const [x, y, w, h] of outline) px2(g, x, y, w, h, INK);
    // Left emerald leaf
    px2(g, 8, 11, 5, 3, '#22a34e');
    px2(g, 9, 9, 4, 3, '#40c965');
    px2(g, 10, 10, 2, 2, '#9ef7b0');
    // Right sunlit leaf
    px2(g, 15, 10, 5, 4, '#22a34e');
    px2(g, 15, 8, 4, 4, '#4be073');
    px2(g, 16, 9, 2, 2, '#c8ffd4');
    // Center crown leaf
    px2(g, 13, 7, 2, 8, '#4be073');
    px2(g, 13, 8, 1, 5, '#c8ffd4');
    // Stem + twine tie
    px2(g, 13, 15, 2, 6, '#276b37');
    px2(g, 11, 16, 6, 2, '#d98a1c');
    px2(g, 12, 16, 4, 1, '#ffe04d');
  }

  function drawEmblemMount(g) {
    // Outlined highland llama/mustang head profile facing right
    px2(g, 11, 6, 2, 5, INK);
    px2(g, 14, 6, 2, 5, INK);
    px2(g, 10, 9, 9, 6, INK);
    px2(g, 9, 14, 7, 8, INK);
    px2(g, 17, 11, 4, 4, INK);
    // Ears
    px2(g, 11, 7, 1, 3, '#f3e3c6');
    px2(g, 14, 7, 1, 3, '#f3e3c6');
    // Head + muzzle
    px2(g, 11, 10, 7, 4, '#fff4df');
    px2(g, 17, 12, 3, 2, '#e3caa2');
    // Neck + woven saddle scarf
    px2(g, 10, 14, 5, 7, '#f3e3c6');
    px2(g, 10, 17, 5, 2, '#c92a42');
    px2(g, 11, 17, 3, 1, '#ffe04d');
    // Eye & nostril
    px2(g, 15, 11, 1, 1, INK);
    px2(g, 19, 12, 1, 1, '#543424');
  }

  function drawEmblemCoin(g) {
    // Circular glinting gold medallion
    px2(g, 10, 6, 8, 16, INK);
    px2(g, 8, 8, 12, 12, INK);
    px2(g, 7, 10, 14, 8, INK);
    // Outer gold rim
    px2(g, 10, 7, 8, 14, '#d98a1c');
    px2(g, 8, 9, 12, 10, '#d98a1c');
    // Bright sunlit face
    px2(g, 10, 8, 8, 12, '#ffe04d');
    px2(g, 9, 10, 10, 8, '#ffe04d');
    // Inner star glint
    px2(g, 13, 10, 2, 8, '#fff9d6');
    px2(g, 11, 13, 6, 2, '#fff9d6');
    px2(g, 11, 9, 2, 1, '#ffffff');
  }

  function drawEmblemWind(g) {
    // Curling golden-mint gale swirl
    px2(g, 6, 9, 14, 3, INK);
    px2(g, 16, 7, 5, 4, INK);
    px2(g, 5, 13, 17, 3, INK);
    px2(g, 17, 15, 5, 5, INK);
    px2(g, 7, 18, 10, 3, INK);
    // Top mint-gold gust
    px2(g, 7, 10, 12, 1, '#9ef7b0');
    px2(g, 17, 8, 3, 2, '#ffe04d');
    // Main middle gale
    px2(g, 6, 14, 15, 1, '#ffe04d');
    px2(g, 18, 16, 3, 3, '#9ef7b0');
    px2(g, 19, 17, 1, 1, '#40c965');
    // Lower trail streak
    px2(g, 8, 19, 8, 1, '#fff7bf');
  }

  function paintTotemReel(canvas, kind, isWin) {
    if (!canvas) return;
    const g = canvas.getContext('2d');
    if (!g) return;
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, canvas.width, canvas.height);

    const normKind = TOTEM_KIND_ALIAS[kind] || 'herb';

    // 1. Carved Andean stone tablet base (28x28 grid scaled 2x -> 56x56)
    px2(g, 0, 0, 28, 28, INK);
    px2(g, 1, 1, 26, 26, isWin ? '#f2b93b' : '#c5b18c');
    px2(g, 2, 2, 24, 14, isWin ? '#fff2a6' : '#e8dbc2');
    px2(g, 2, 16, 24, 10, isWin ? '#f7cf5c' : '#d6c3a1');

    // Stone bevel highlights & carved underside shadow
    px2(g, 2, 2, 24, 1, isWin ? '#fffbe0' : '#f7efe0');
    px2(g, 2, 25, 24, 1, isWin ? '#b87214' : '#8c7656');
    px2(g, 2, 2, 1, 24, isWin ? '#fff7c4' : '#f2e7d3');
    px2(g, 25, 2, 1, 24, isWin ? '#c98218' : '#9c8563');

    // Corner carved stone notches
    px2(g, 3, 3, 2, 2, isWin ? '#d98a1c' : '#9e8868');
    px2(g, 23, 3, 2, 2, isWin ? '#d98a1c' : '#9e8868');
    px2(g, 3, 23, 2, 2, isWin ? '#b87214' : '#8c7656');
    px2(g, 23, 23, 2, 2, isWin ? '#b87214' : '#8c7656');

    // Subtle recessed center plaque
    px2(g, 5, 5, 18, 18, isWin ? 'rgba(255,250,210,0.45)' : 'rgba(110,85,55,0.14)');

    // 2. Centered pixel-art emblem
    if (normKind === 'herb') drawEmblemHerb(g);
    else if (normKind === 'mount') drawEmblemMount(g);
    else if (normKind === 'coin') drawEmblemCoin(g);
    else drawEmblemWind(g);
  }

  function paintTotemSymbol(canvas, kind, isWin) {
    return paintTotemReel(canvas, kind, Boolean(isWin));
  }

  global.HappyLlamaIcons = {
    TOTEM_KINDS,
    svg,
    starsHtml,
    missionIcon,
    bossIcon,
    weaponIcon,
    paintTotemReel,
    paintTotemSymbol,
  };
})(window);
