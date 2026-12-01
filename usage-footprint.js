(() => {
  "use strict";

  const createFootprintUI = (() => {
    const NOISE_URI =
      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.42'/%3E%3C/svg%3E\")";

    const BOTANICAL_SVG = `
      <svg class="botanical-art" viewBox="0 0 260 220" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="fp-mist-a" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="currentColor" stop-opacity="0.14"/>
            <stop offset="68%" stop-color="currentColor" stop-opacity="0.035"/>
            <stop offset="100%" stop-color="currentColor" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="fp-leaf-g" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="currentColor" stop-opacity="0.18"/>
            <stop offset="55%" stop-color="currentColor" stop-opacity="0.07"/>
            <stop offset="100%" stop-color="currentColor" stop-opacity="0.015"/>
          </linearGradient>
          <filter id="fp-soft-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.4"/>
          </filter>
        </defs>
        <circle cx="156" cy="102" r="88" fill="url(#fp-mist-a)"/>
        <g filter="url(#fp-soft-blur)" stroke="currentColor" stroke-linecap="round">
          <path d="M104 214 C112 164, 134 116, 180 58" stroke-opacity="0.18" stroke-width="1.5"/>
          <path d="M124 216 C132 178, 152 140, 202 106" stroke-opacity="0.13" stroke-width="1.15"/>
          <path d="M138 132 C110 126, 84 108, 78 82 C102 76, 128 92, 138 132 Z" fill="url(#fp-leaf-g)" stroke-opacity="0.13" stroke-width="1"/>
          <path d="M156 96 C150 66, 164 38, 190 26 C198 52, 184 82, 156 96 Z" fill="url(#fp-leaf-g)" stroke-opacity="0.15" stroke-width="1"/>
          <path d="M154 118 C182 106, 212 112, 230 134 C204 148, 174 142, 154 118 Z" fill="url(#fp-leaf-g)" stroke-opacity="0.11" stroke-width="1"/>
          <path d="M122 164 C94 164, 70 150, 58 128 C84 122, 112 138, 122 164 Z" fill="url(#fp-leaf-g)" stroke-opacity="0.09" stroke-width="1"/>
          <circle cx="182" cy="54" r="2.4" fill="currentColor" fill-opacity="0.15" stroke="none"/>
          <circle cx="206" cy="102" r="1.8" fill="currentColor" fill-opacity="0.12" stroke="none"/>
        </g>
      </svg>
    `;

    const CSS = `
  :host {
    all: initial;
    position: fixed;
    inset: 0;
    z-index: 2147483647;
    display: none;
    pointer-events: none;
    color-scheme: light;
    direction: ltr;

    --panel-max-width: 504px;
    --r-sheet: 30px;
    --r-xl: 22px;
    --r-lg: 16px;
    --r-md: 12px;

    --overlay: rgba(20, 22, 28, 0.22);
    --overlay-blur: blur(12px);
    --sheet-bg: rgba(244, 245, 248, 0.78);
    --sheet-blur: blur(34px) saturate(155%);
    --sheet-mesh:
      radial-gradient(85% 48% at 12% 4%, rgba(255, 255, 255, 0.85), transparent 65%),
      radial-gradient(70% 52% at 92% 18%, rgba(212, 220, 234, 0.38), transparent 68%),
      radial-gradient(80% 50% at 24% 96%, rgba(226, 224, 218, 0.40), transparent 70%);

    --vessel-bg: linear-gradient(152deg, rgba(255, 255, 255, 0.72) 0%, rgba(242, 244, 248, 0.54) 56%, rgba(228, 232, 240, 0.44) 100%);
    --vessel-blur: blur(22px) saturate(145%);
    --vessel-rim: inset 0 1px 0 rgba(255, 255, 255, 0.78);
    --inset-bg: rgba(255, 255, 255, 0.48);

    --surface-solid: rgba(255, 255, 255, 0.92);
    --surface-soft: rgba(24, 26, 32, 0.048);
    --surface-hover: rgba(24, 26, 32, 0.085);
    --well-bg: rgba(24, 26, 32, 0.045);
    --pill-bg: rgba(255, 255, 255, 0.66);
    --pill-bg-focus: rgba(255, 255, 255, 0.88);
    --dock-capsule-bg: rgba(255, 255, 255, 0.74);
    --dock-capsule-blur: blur(26px) saturate(165%);
    --dock-fade: linear-gradient(180deg, rgba(244, 245, 248, 0) 0%, rgba(244, 245, 248, 0.72) 48%, rgba(244, 245, 248, 0.92) 100%);

    --line: rgba(24, 26, 32, 0.07);
    --line-strong: rgba(24, 26, 32, 0.13);
    --glass-rim: inset 0 1px 0 rgba(255, 255, 255, 0.74);
    --grain-opacity: 0.02;
    --art-ink: #2c303a;

    --ink: #17181c;
    --ink-2: #5d606b;
    --ink-3: #9296a2;
    --ink-inv: #f8f9fa;

    --accent: #1b1d23;
    --accent-soft: rgba(27, 29, 35, 0.075);

    --presence: #74839d;
    --selected-ink: var(--ink);
    --selected-solid-ink: var(--ink-inv);
    --selected-solid-bg: var(--accent);
    --warn: #d97706;
    --err: #dc2626;

    --heat-1: rgba(27, 29, 35, 0.055);
    --heat-2: rgba(27, 29, 35, 0.13);
    --heat-3: rgba(27, 29, 35, 0.52);
    --heat-4: #1b1d23;
    --heat-3-ink: #ffffff;
    --heat-4-ink: #f8f9fa;

    --shadow-sheet: 0 28px 80px rgba(15, 18, 26, 0.16);
    --shadow-vessel: 0 8px 26px -12px rgba(15, 18, 26, 0.08);
    --shadow-float: 0 8px 24px -8px rgba(15, 18, 26, 0.12);

    --mono: ui-monospace, 'SF Mono', 'SF Pro Rounded', 'Cascadia Mono', Consolas, monospace;
    --font-ui: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', system-ui, sans-serif;
    font: 14px/1.5 var(--font-ui);
    color: var(--ink);
    -webkit-font-smoothing: antialiased;
  }

  :host([data-theme='dark']) {
    color-scheme: dark;
    --overlay: rgba(0, 0, 0, 0.56);
    --overlay-blur: blur(12px);
    --sheet-bg: rgba(18, 20, 26, 0.78);
    --sheet-blur: blur(36px) saturate(150%);
    --sheet-mesh:
      radial-gradient(85% 48% at 16% 2%, rgba(124, 136, 174, 0.14), transparent 65%),
      radial-gradient(72% 52% at 88% 20%, rgba(160, 152, 186, 0.09), transparent 68%),
      radial-gradient(80% 50% at 30% 98%, rgba(86, 98, 128, 0.11), transparent 70%);

    --vessel-bg: linear-gradient(152deg, rgba(44, 48, 60, 0.54) 0%, rgba(28, 31, 40, 0.46) 58%, rgba(22, 24, 32, 0.50) 100%);
    --vessel-blur: blur(22px) saturate(140%);
    --vessel-rim: inset 0 1px 0 rgba(255, 255, 255, 0.10);
    --inset-bg: rgba(255, 255, 255, 0.055);

    --surface-solid: rgba(32, 34, 42, 0.94);
    --surface-soft: rgba(255, 255, 255, 0.06);
    --surface-hover: rgba(255, 255, 255, 0.105);
    --well-bg: rgba(0, 0, 0, 0.24);
    --pill-bg: rgba(42, 45, 56, 0.58);
    --pill-bg-focus: rgba(52, 56, 68, 0.78);
    --dock-capsule-bg: rgba(32, 35, 44, 0.76);
    --dock-capsule-blur: blur(26px) saturate(160%);
    --dock-fade: linear-gradient(180deg, rgba(18, 20, 26, 0) 0%, rgba(18, 20, 26, 0.74) 48%, rgba(18, 20, 26, 0.92) 100%);

    --line: rgba(255, 255, 255, 0.085);
    --line-strong: rgba(255, 255, 255, 0.15);
    --glass-rim: inset 0 1px 0 rgba(255, 255, 255, 0.10);
    --grain-opacity: 0.03;
    --art-ink: #dce0ee;

    --ink: #f1f2f5;
    --ink-2: #9ea2b0;
    --ink-3: #686c7a;
    --ink-inv: #14161c;

    --accent: #eceef4;
    --accent-soft: rgba(236, 238, 244, 0.10);

    --presence: #a9b6cf;
    --warn: #fbbf24;
    --err: #fb7185;

    --heat-1: rgba(255, 255, 255, 0.06);
    --heat-2: rgba(255, 255, 255, 0.14);
    --heat-3: rgba(255, 255, 255, 0.52);
    --heat-4: #eceef4;
    --heat-3-ink: #14161c;
    --heat-4-ink: #14161c;

    --shadow-sheet: 0 32px 88px rgba(0, 0, 0, 0.62);
    --shadow-vessel: 0 8px 26px -10px rgba(0, 0, 0, 0.34);
    --shadow-float: 0 10px 28px -8px rgba(0, 0, 0, 0.48);
  }

  :host([data-theme='liquid']) {
    color-scheme: light;
    --overlay: rgba(16, 20, 30, 0.14);
    --overlay-blur: blur(4px);
    --sheet-bg: rgba(248, 250, 254, 0.28);
    --sheet-blur: blur(26px) saturate(195%) contrast(1.04);
    --sheet-mesh:
      linear-gradient(138deg, rgba(255, 255, 255, 0.44) 0%, rgba(255, 255, 255, 0.06) 44%, rgba(255, 255, 255, 0.22) 100%);

    --vessel-bg: linear-gradient(135deg, rgba(255, 255, 255, 0.50) 0%, rgba(255, 255, 255, 0.16) 48%, rgba(255, 255, 255, 0.30) 100%);
    --vessel-blur: blur(20px) saturate(210%);
    --vessel-rim:
      inset 0 1.5px 1px rgba(255, 255, 255, 0.78),
      inset 1px 0 1px rgba(255, 255, 255, 0.45),
      inset 0 -1.5px 2px rgba(15, 23, 42, 0.09),
      inset 0 0 22px rgba(255, 255, 255, 0.16);
    --inset-bg: rgba(255, 255, 255, 0.28);

    --surface-solid: rgba(248, 250, 255, 0.86);
    --surface-soft: rgba(255, 255, 255, 0.22);
    --surface-hover: rgba(255, 255, 255, 0.40);
    --well-bg: rgba(18, 24, 38, 0.06);
    --pill-bg: linear-gradient(145deg, rgba(255, 255, 255, 0.52), rgba(255, 255, 255, 0.22));
    --pill-bg-focus: linear-gradient(145deg, rgba(255, 255, 255, 0.72), rgba(255, 255, 255, 0.42));
    --dock-capsule-bg: linear-gradient(135deg, rgba(255, 255, 255, 0.56) 0%, rgba(255, 255, 255, 0.24) 55%, rgba(255, 255, 255, 0.38) 100%);
    --dock-capsule-blur: blur(24px) saturate(215%);
    --dock-fade: linear-gradient(180deg, rgba(248, 250, 254, 0) 0%, rgba(248, 250, 254, 0.26) 100%);

    --line: rgba(255, 255, 255, 0.46);
    --line-strong: rgba(255, 255, 255, 0.72);
    --glass-rim:
      inset 0 1.5px 1px rgba(255, 255, 255, 0.82),
      inset 1px 0 1px rgba(255, 255, 255, 0.46),
      inset 0 -1.5px 2px rgba(15, 23, 42, 0.08),
      inset 0 0 18px rgba(255, 255, 255, 0.14);
    --grain-opacity: 0.012;
    --art-ink: #1e283a;

    --ink: #111520;
    --ink-2: #3d465a;
    --ink-3: #687388;
    --ink-inv: #f8fafc;

    --accent: #161c2a;
    --accent-soft: rgba(22, 28, 42, 0.10);

    --presence: #74839d;
    --warn: #d97706;
    --err: #dc2626;

    --heat-1: rgba(22, 28, 42, 0.075);
    --heat-2: rgba(22, 28, 42, 0.16);
    --heat-3: rgba(22, 28, 42, 0.56);
    --heat-4: #161c2a;
    --heat-3-ink: #ffffff;
    --heat-4-ink: #f8fafc;

    --shadow-sheet: 0 28px 80px rgba(15, 23, 42, 0.20);
    --shadow-vessel: 0 10px 28px -10px rgba(15, 23, 42, 0.14);
    --shadow-float: 0 10px 28px -8px rgba(15, 23, 42, 0.16);
  }

  :host([data-theme='st']),
  :host([data-theme='card']) {
    --st-body: var(--SmartThemeBodyColor, #5F5F60);
    --st-quote: var(--SmartThemeQuoteColor, #6C6C6A);
    --st-shadow: var(--SmartThemeShadowColor, #4A4A4C);
    --st-chat: var(--SmartThemeChatTintColor, #F9F4F7);
    --st-blur: var(--SmartThemeBlurTintColor, #F2E4E9);
    --st-border: var(--SmartThemeBorderColor, #BFBBBE);
    --st-user: var(--SmartThemeUserMesBlurTintColor, #F0E7EC);
    --st-bot: var(--SmartThemeBotMesBlurTintColor, #FDFBFC);

    --overlay-blur: blur(10px);
    --sheet-bg: color-mix(in srgb, var(--st-blur) 74%, transparent);
    --sheet-blur: blur(34px) saturate(148%);
    --sheet-mesh:
      radial-gradient(85% 46% at 15% 4%, color-mix(in srgb, var(--st-chat) 56%, transparent), transparent 66%),
      radial-gradient(72% 50% at 88% 92%, color-mix(in srgb, var(--st-user) 46%, transparent), transparent 70%);

    --vessel-bg: linear-gradient(150deg, color-mix(in srgb, var(--st-bot) 74%, transparent) 0%, color-mix(in srgb, var(--st-chat) 58%, transparent) 100%);
    --vessel-blur: blur(22px) saturate(138%);
    --inset-bg: color-mix(in srgb, var(--st-chat) 48%, transparent);

    --surface-solid: var(--st-bot);
    --surface-soft: color-mix(in srgb, var(--st-user) 52%, transparent);
    --surface-hover: color-mix(in srgb, var(--st-border) 28%, transparent);
    --well-bg: color-mix(in srgb, var(--st-shadow) 10%, transparent);
    --pill-bg: color-mix(in srgb, var(--st-bot) 68%, transparent);
    --pill-bg-focus: color-mix(in srgb, var(--st-bot) 88%, transparent);
    --dock-capsule-bg: color-mix(in srgb, var(--st-bot) 78%, transparent);
    --dock-capsule-blur: blur(24px) saturate(150%);
    --dock-fade: linear-gradient(180deg, transparent 0%, color-mix(in srgb, var(--st-blur) 74%, transparent) 58%, color-mix(in srgb, var(--st-blur) 90%, transparent) 100%);

    --line: color-mix(in srgb, var(--st-border) 38%, transparent);
    --line-strong: color-mix(in srgb, var(--st-border) 72%, transparent);
    --art-ink: var(--st-quote);

    --ink: var(--st-body);
    --ink-2: color-mix(in srgb, var(--st-body) 84%, transparent);
    --ink-3: color-mix(in srgb, var(--st-body) 70%, transparent);
    --accent: var(--st-quote);
    --selected-ink: var(--st-quote);
    --selected-solid-ink: var(--st-quote);
    --selected-solid-bg: color-mix(in srgb, var(--st-quote) 13%, var(--pill-bg-focus));
    --accent-soft: color-mix(in srgb, var(--accent) 13%, transparent);

    --heat-1: color-mix(in srgb, var(--accent) 12%, var(--surface-soft));
    --heat-2: color-mix(in srgb, var(--accent) 28%, var(--surface-soft));
    --heat-3: color-mix(in srgb, var(--accent) 60%, var(--surface-soft));
    --heat-4: var(--accent);
    --heat-3-ink: var(--ink-inv);
    --heat-4-ink: var(--ink-inv);

    --shadow-sheet: 0 28px 82px color-mix(in srgb, var(--st-shadow) 38%, transparent);
    --shadow-vessel: 0 6px 22px -10px color-mix(in srgb, var(--st-shadow) 16%, transparent);
    --shadow-float: 0 8px 22px -8px color-mix(in srgb, var(--st-shadow) 24%, transparent);
  }

  :host([data-st-mode='dark']) {
    color-scheme: dark;
    --overlay: rgba(0, 0, 0, 0.54);
    --glass-rim: inset 0 1px 0 rgba(255, 255, 255, 0.10);
    --vessel-rim: inset 0 1px 0 rgba(255, 255, 255, 0.11);
    --grain-opacity: 0.03;
  }

  :host([data-st-mode='light']) {
    color-scheme: light;
    --overlay: rgba(20, 18, 24, 0.22);
    --glass-rim: inset 0 1px 0 rgba(255, 255, 255, 0.64);
    --vessel-rim: inset 0 1px 0 rgba(255, 255, 255, 0.68);
    --grain-opacity: 0.022;
  }

  :host([data-theme='card'][data-card-visible]) {
    --card-base: #f5f4f2;
    --card-paper: color-mix(in srgb, var(--st-blur) 78%, var(--card-base));
    --card-surface: color-mix(in srgb, var(--st-bot) 45%, var(--card-paper));
    --sheet-bg: var(--card-paper);
    --sheet-mesh: none;
    --sheet-blur: none;
    --grain-opacity: 0;
    --vessel-bg: color-mix(in srgb, var(--card-surface) 46%, transparent);
    --vessel-blur: none;
    --pill-bg: color-mix(in srgb, var(--card-surface) 70%, transparent);
    --pill-bg-focus: color-mix(in srgb, var(--card-surface) 92%, transparent);
    --dock-capsule-bg: color-mix(in srgb, var(--card-surface) 85%, transparent);
    --dock-capsule-blur: none;
    --dock-fade: none;
  }
  :host([data-theme='card'][data-card-visible][data-st-mode='dark']) { --card-base: #16181c; }
  :host([data-card-visible]) .prefs-drawer {
    background: color-mix(in srgb, var(--card-surface) 92%, transparent);
  }
  :host([data-card-visible]) :is(.hero-inset, .icon-btn) {
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
  :host([data-card-visible]) :is(.hero-wash, .botanical-art) { display: none; }

  @supports ((paint-order: stroke fill) and (-webkit-text-stroke: 0.75px black)) {
    :host([data-card-visible][data-card-layout='outline']) {
      --card-outline-ink: rgba(255, 255, 255, 0.55);
    }
    :host([data-card-visible][data-card-layout='outline'][data-card-tone='dark']) {
      --card-outline-ink: rgba(15, 17, 22, 0.62);
    }
    :host([data-card-visible][data-card-layout='outline']) :is(.app-title, .hero-duration, .section-title) {
      -webkit-text-stroke: 0.75px var(--card-outline-ink);
      paint-order: stroke fill;
    }
  }

  :host([data-theme='card'][data-card-visible][data-card-layout='reading']) {
    --card-base: #f5f4f2;
    --card-tint: color-mix(in srgb, var(--st-bot) 42%, var(--st-blur));
    --card-surface: color-mix(in srgb, var(--card-tint) 28%, var(--card-base));
    --card-glaze: color-mix(in srgb, var(--card-tint) 22%, transparent);
    --card-panel: linear-gradient(145deg, var(--card-glaze), transparent), color-mix(in srgb, var(--card-base) 84%, transparent);
    --card-label: linear-gradient(var(--card-glaze), var(--card-glaze)), color-mix(in srgb, var(--card-base) 90%, transparent);
    --vessel-bg: var(--card-panel);
    --ink-2: color-mix(in srgb, var(--st-body) 96%, var(--card-base));
    --ink-3: color-mix(in srgb, var(--st-body) 90%, var(--card-base));
    --surface-soft: color-mix(in srgb, var(--st-body) 8%, transparent);
    --surface-hover: color-mix(in srgb, var(--st-body) 13%, transparent);
    --well-bg: color-mix(in srgb, var(--st-body) 12%, transparent);
    --inset-bg: color-mix(in srgb, var(--st-body) 5%, transparent);
    --pill-bg: var(--card-surface);
    --pill-bg-focus: color-mix(in srgb, var(--card-tint) 16%, var(--card-base));
    --dock-capsule-bg: var(--card-label);
  }
  :host([data-card-visible][data-card-layout='reading'][data-card-tone='dark']) {
    --card-base: #16181c;
    --glass-rim: inset 0 1px 0 rgba(255, 255, 255, 0.12);
    --vessel-rim: var(--glass-rim);
  }
  :host([data-card-visible][data-card-layout='reading']) :is(.brand-meta, .stories-lbl, .story-name, .unassigned-note:not(:empty)) {
    background: var(--card-label);
  }
  :host([data-card-visible][data-card-layout='reading']) .brand-meta {
    padding: 4px 8px;
    border-radius: var(--r-md);
  }
  :host([data-card-visible][data-card-layout='reading']) :is(.stories-lbl, .story-name, .unassigned-note:not(:empty)) {
    padding: 1px 7px;
    border-radius: 999px;
  }
  :host([data-card-visible][data-card-layout='reading']) .story-name { width: auto; max-width: 100%; }
  :host([data-card-visible][data-card-layout='reading']) :is(.prefs-drawer, .seg-bar) { background: var(--card-label); }
  :host([data-card-visible][data-card-layout='reading']) :is(.open-section, .chats-list:not(:empty), .empty-box) {
    background: var(--card-panel);
    border-radius: var(--r-xl);
  }
  :host([data-card-visible][data-card-layout='reading']) :is(.open-section, .chats-list:not(:empty)) { padding: 12px; }
  :host([data-card-visible][data-card-layout='reading']) .banner {
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }

  .sheet-card-art:not([hidden]) {
    display: block;
    position: absolute;
    --card-edge: calc(var(--card-blur) * 2);
    inset: calc(0px - var(--card-edge));
    width: calc(100% + 2 * var(--card-edge));
    height: calc(100% + 2 * var(--card-edge));
    object-fit: cover;
    object-position: center 28%;
    filter: var(--card-filter);
    opacity: var(--card-opacity);
    pointer-events: none;
    z-index: 0;
  }
  :host([data-card-fit='contain']) .sheet-card-art:not([hidden]) {
    --card-edge: 0px;
    object-fit: contain;
    object-position: center;
  }

  :host([data-open]) { display: block; }
  :host([data-theme='st']) ::selection,
  :host([data-theme='card']) ::selection {
    color: var(--st-quote);
    background: var(--accent-soft);
  }
  *, *::before, *::after {
    box-sizing: border-box;
    -webkit-tap-highlight-color: transparent;
  }
  [hidden] { display: none !important; }
  h1, h2, h3, p { margin: 0; }
  button, input { font: inherit; color: inherit; }
  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid transparent;
    background: transparent;
    cursor: pointer;
    padding: 0;
    transition: background .2s ease, border-color .2s ease, color .2s ease, transform .2s cubic-bezier(.22, 1, .36, 1), box-shadow .2s ease, opacity .2s ease;
  }
  button:active { transform: scale(0.96); }
  button:focus-visible {
    outline: 1.5px solid var(--line-strong);
    outline-offset: 2px;
  }
  .scroll-body:focus, .scroll-body:focus-visible { outline: none; }
  input, input:focus, input:focus-visible, input:active {
    outline: none !important;
    outline-offset: 0 !important;
    box-shadow: none !important;
    border-color: transparent;
  }
  input[type='search']::-webkit-search-cancel-button,
  input[type='search']::-webkit-search-decoration {
    -webkit-appearance: none;
    appearance: none;
  }
  svg { display: block; flex: none; }
  .mono { font-family: var(--mono); font-variant-numeric: tabular-nums; }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  dialog {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    max-width: none;
    max-height: none;
    margin: 0;
    padding: 18px;
    border: 0;
    overflow: hidden;
    overflow: clip;
    overscroll-behavior: none;
    color: var(--ink);
    background: var(--overlay);
    backdrop-filter: var(--overlay-blur);
    -webkit-backdrop-filter: var(--overlay-blur);
    pointer-events: auto;
  }
  dialog[open] {
    display: flex;
    align-items: center;
    justify-content: center;
  }
  dialog::backdrop { background: transparent; }

  @keyframes fp-float-in {
    from { opacity: 0; transform: translateY(18px) scale(0.98); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
  @keyframes fp-sheet-up {
    from { transform: translateY(100%); }
    to { transform: translateY(0); }
  }

  .sheet {
    position: relative;
    display: flex;
    flex-direction: column;
    width: min(100%, var(--panel-max-width));
    height: min(88dvh, 804px);
    min-height: 0;
    min-width: 0;
    overflow: hidden;
    overflow: clip;
    isolation: isolate;
    border: 1px solid var(--line-strong);
    border-radius: var(--r-sheet);
    background: var(--sheet-mesh), var(--sheet-bg);
    backdrop-filter: var(--sheet-blur);
    -webkit-backdrop-filter: var(--sheet-blur);
    box-shadow: var(--shadow-sheet), var(--glass-rim);
  }
  :host([data-entrance]) .sheet {
    animation: fp-float-in .28s cubic-bezier(.22, 1, .36, 1);
  }

  .sheet-grain {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 0;
    background-image: ${NOISE_URI};
    opacity: var(--grain-opacity);
    mix-blend-mode: overlay;
  }

  .sheet > :not(.sheet-grain, .sheet-card-art) { position: relative; z-index: 1; }

  .sheet-handle {
    width: 34px;
    height: 3.5px;
    border-radius: 999px;
    background: var(--line-strong);
    margin: 10px auto 2px;
    flex: none;
  }

  .avatar {
    position: relative;
    width: 42px;
    height: 42px;
    border-radius: 50%;
    overflow: hidden;
    flex: none;
    background: var(--av-bg, #2d2d32);
    box-shadow: inset 0 0 0 1px var(--line);
  }
  .avatar[data-shape='sq'] { border-radius: 14px; }
  .avatar[data-size='xs'] { width: 17px; height: 17px; }
  .avatar[data-size='sm'] { width: 34px; height: 34px; }
  .avatar[data-size='md'] { width: 42px; height: 42px; }
  .avatar-fallback {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    color: #f7f7f5;
    font-weight: 700;
    font-size: 14px;
  }
  .avatar[data-size='xs'] .avatar-fallback { font-size: 8px; }
  .avatar[data-size='sm'] .avatar-fallback { font-size: 12px; }
  .avatar:not([data-fallback]) .avatar-fallback { display: none; }
  .avatar[data-fallback] .avatar-media { display: none; }
  .avatar-media { position: absolute; inset: 0; width: 100%; height: 100%; background: var(--surface-soft); }
  .avatar[data-collage] .avatar-media { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; }
  .avatar-img { width: 100%; height: 100%; object-fit: cover; display: block; }

  .topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 8px 22px 8px;
    flex: none;
  }
  .brand { display: flex; align-items: center; gap: 11px; min-width: 0; }
  .brand-av-wrap { position: relative; flex: none; }
  .brand-av-wrap::before {
    content: '';
    position: absolute;
    inset: -3px;
    border: 1px solid color-mix(in srgb, var(--ink) 30%, transparent);
    border-radius: 50%;
    pointer-events: none;
  }
  .user-avatar { display: block; }
  .status-dot {
    position: absolute;
    right: -2px;
    bottom: -2px;
    display: grid;
    place-items: center;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    color: var(--presence);
    background: var(--surface-solid);
    box-shadow: 0 1px 4px color-mix(in srgb, var(--ink) 18%, transparent);
  }
  .status-dot svg { width: 9px; height: 9px; }
  .status-dot[data-state='loading'],
  .status-dot[data-state='saving'],
  .status-dot[data-state='local'] { color: var(--warn); }
  .status-dot[data-state='error'] { color: var(--err); }

  .brand-meta { min-width: 0; }
  .app-title {
    font-size: 18px;
    font-weight: 750;
    letter-spacing: -.02em;
    line-height: 1.2;
  }
  .brand-sub {
    margin-top: 2px;
    font-size: 11.5px;
    color: var(--ink-2);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 220px;
  }

  .top-actions { display: flex; align-items: center; gap: 7px; flex: none; }
  .icon-btn {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: var(--pill-bg);
    border: 1px solid var(--line);
    color: var(--ink-2);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    box-shadow: var(--glass-rim);
  }
  .icon-btn:hover { background: var(--pill-bg-focus); color: var(--ink); border-color: var(--line-strong); }
  .icon-btn[aria-expanded='true'] {
    background: var(--selected-solid-bg);
    color: var(--selected-solid-ink);
    border-color: var(--accent);
    box-shadow: none;
  }

  .prefs-drawer {
    margin: 2px 20px 8px;
    padding: 14px 16px;
    border-radius: var(--r-xl);
    background: var(--vessel-bg);
    border: 1px solid var(--line-strong);
    box-shadow: var(--shadow-vessel), var(--vessel-rim);
    backdrop-filter: var(--vessel-blur);
    -webkit-backdrop-filter: var(--vessel-blur);
    flex: none;
    display: flex;
    flex-direction: column;
    gap: 11px;
  }
  .pref-group { display: flex; flex-direction: column; gap: 7px; }
  .pref-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11.5px;
    color: var(--ink-2);
  }
  .pref-head strong { color: var(--ink); font-weight: 650; }
  .pref-pills { display: flex; flex-wrap: wrap; gap: 6px; }
  .card-choices { display: flex; flex-wrap: wrap; gap: 6px 14px; }
  .card-choice { justify-content: flex-start; gap: 6px; white-space: nowrap; }
  .card-choice .pref-chip { padding-inline: 8px; }
  .card-layout-choice { flex-basis: 100%; }
  .pref-range {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) 3.4em;
    align-items: center;
    gap: 8px;
    min-height: 26px;
    font-size: 11.5px;
    color: var(--ink-2);
  }
  .pref-range input {
    width: 100%;
    min-width: 0;
    margin: 0;
    accent-color: var(--accent);
  }
  .pref-range input:focus-visible { outline: 2px solid var(--line-strong) !important; }
  .pref-range output { text-align: right; color: var(--ink); }
  .pref-chip {
    height: 27px;
    padding: 0 11px;
    border-radius: 999px;
    background: var(--surface-soft);
    border: 1px solid var(--line);
    color: var(--ink-2);
    font-size: 11.5px;
    font-weight: 600;
  }
  .pref-chip:hover { background: var(--surface-hover); color: var(--ink); }
  .pref-chip[aria-pressed='true'] {
    background: var(--selected-solid-bg);
    border-color: var(--accent);
    color: var(--selected-solid-ink);
  }
  .sync-now:disabled { opacity: .5; cursor: default; }
  .sync-now:disabled:active { transform: none; }

  .stories-wrap {
    padding: 6px 22px 10px;
    flex: none;
  }
  .stories-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
  }
  .stories-lbl {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--ink-3);
    letter-spacing: .02em;
  }
  .stories-lbl span { font-weight: 600; margin-left: 4px; opacity: 0.85; }
  .stories-reset {
    font-size: 11px;
    font-weight: 600;
    color: var(--ink-2);
    padding: 2px 10px;
    border-radius: 999px;
    background: var(--pill-bg);
    border: 1px solid var(--line);
    box-shadow: var(--glass-rim);
  }
  .stories-reset:hover { color: var(--ink); border-color: var(--line-strong); }

  .stories-bar {
    overflow-x: auto;
    scrollbar-width: none;
    margin: 0 -22px;
    padding: 2px 22px 4px;
  }
  .stories-bar::-webkit-scrollbar { display: none; }
  .stories-track { display: flex; align-items: flex-start; gap: 13px; min-width: max-content; }
  .story-item {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
    width: 62px;
    flex: none;
  }
  .story-item:hover { transform: translateY(-1.5px); }
  .story-ring {
    position: relative;
    width: 56px;
    height: 56px;
    padding: 3px;
    border-radius: 20px;
    border: 1px solid var(--line);
    background: var(--pill-bg);
    box-shadow: var(--glass-rim);
    display: grid;
    place-items: center;
    transition: border-color .2s ease, transform .2s ease, background .2s ease;
  }
  .story-item[aria-pressed='true'] .story-ring {
    border-color: var(--accent);
    background: var(--pill-bg-focus);
    box-shadow: 0 8px 18px -6px rgba(0, 0, 0, 0.18), 0 0 0 1px var(--accent);
    transform: translateY(-1px);
  }
  .story-ring .avatar {
    width: 100%;
    height: 100%;
    border-radius: 16px;
    box-shadow: none;
  }
  .story-all-icon {
    width: 100%;
    height: 100%;
    border-radius: 16px;
    background: var(--surface-soft);
    display: grid;
    place-items: center;
    color: var(--ink-2);
  }
  .story-item[aria-pressed='true'] .story-all-icon {
    background: var(--accent);
    color: var(--ink-inv);
  }
  .story-live-dot {
    position: absolute;
    right: -1px;
    bottom: -1px;
    width: 11px;
    height: 11px;
    border-radius: 50%;
    background: var(--presence);
    border: 2px solid var(--surface-solid);
  }
  .story-name {
    width: 100%;
    font-size: 11.5px;
    font-weight: 500;
    color: var(--ink-2);
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .story-item[aria-pressed='true'] .story-name { color: var(--selected-ink); font-weight: 700; }

  .scroll-body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: none;
    padding: 14px 22px 92px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    scrollbar-width: none;
  }
  .scroll-body::-webkit-scrollbar { display: none; }

  .banner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 14px;
    border-radius: var(--r-lg);
    background: var(--pill-bg);
    border: 1px solid var(--line);
    font-size: 12px;
    color: var(--ink-2);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    box-shadow: var(--glass-rim);
  }
  .banner[data-kind='error'] {
    border-color: rgba(220, 38, 38, 0.34);
    color: var(--ink);
  }
  .banner-text strong { color: var(--ink); font-weight: 700; margin-right: 6px; }
  .pill-btn {
    height: 28px;
    padding: 0 12px;
    border-radius: 999px;
    background: var(--pill-bg);
    border: 1px solid var(--line);
    font-size: 11.5px;
    font-weight: 600;
    color: var(--ink);
    white-space: nowrap;
    flex: none;
    box-shadow: var(--glass-rim);
  }
  .pill-btn:hover { background: var(--pill-bg-focus); border-color: var(--line-strong); }

  .view-panel { display: flex; flex-direction: column; gap: 18px; }

  .seg-bar {
    display: flex;
    align-items: center;
    gap: 3px;
    padding: 3.5px;
    border-radius: 999px;
    background: var(--well-bg);
    border: 1px solid var(--line);
  }
  .seg-pill {
    flex: 1;
    min-height: 29px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 550;
    line-height: 1.4;
    letter-spacing: normal;
    color: var(--ink-2);
    white-space: nowrap;
  }
  .seg-pill:hover { color: var(--ink); }
  .seg-pill[aria-pressed='true'] {
    background: var(--pill-bg-focus);
    color: var(--selected-ink);
    font-weight: 700;
    box-shadow: var(--shadow-float), var(--glass-rim);
  }

  .glass-vessel {
    position: relative;
    overflow: hidden;
    padding: 20px 18px 16px;
    border-radius: var(--r-xl);
    background: var(--vessel-bg);
    border: 1px solid var(--line-strong);
    box-shadow: var(--shadow-vessel), var(--vessel-rim);
    backdrop-filter: var(--vessel-blur);
    -webkit-backdrop-filter: var(--vessel-blur);
    min-width: 0;
  }

  .open-section {
    display: flex;
    flex-direction: column;
    padding-top: 2px;
    min-width: 0;
  }

  .hero-wash {
    position: absolute;
    inset: -28px;
    background-size: cover;
    background-position: center;
    filter: blur(46px) saturate(120%);
    opacity: 0.11;
    pointer-events: none;
    z-index: 0;
  }
  .botanical-art {
    position: absolute;
    right: -24px;
    top: -18px;
    width: 220px;
    height: 186px;
    color: var(--art-ink);
    opacity: 0.60;
    pointer-events: none;
    z-index: 0;
  }
  .glass-vessel > :not(.hero-wash):not(.botanical-art) { position: relative; z-index: 1; }

  .hero-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: clamp(6px, 2vw, 12px);
  }
  .hero-left { min-width: 0; flex: 1; }
  .hero-scope-row {
    display: flex;
    align-items: center;
    gap: 7px;
    margin-bottom: 10px;
  }
  .status-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 22px;
    padding: 0 9px;
    border-radius: 999px;
    font-size: 10.5px;
    font-weight: 650;
    background: var(--pill-bg);
    border: 1px solid var(--line);
    color: var(--ink-2);
    flex: none;
  }
  .status-pill[data-solid='true'] {
    background: var(--accent);
    border-color: var(--accent);
    color: var(--ink-inv);
  }
  .status-pill-dot {
    width: 4.5px;
    height: 4.5px;
    border-radius: 50%;
    background: currentColor;
  }
  .hero-subject-name {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--ink);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .hero-eyebrow {
    font-size: 11.5px;
    line-height: 1.5;
    color: var(--ink-2);
  }
  .hero-duration {
    margin-top: 2px;
    font-size: clamp(33px, 7.4vw, 43px);
    font-weight: 800;
    letter-spacing: -.045em;
    line-height: 1.15;
    overflow-wrap: anywhere;
    color: var(--ink);
  }

  .stamp-box {
    flex: none;
    inline-size: max-content;
    min-inline-size: 124px;
    padding-inline-start: 12px;
    border-inline-start: 1px solid var(--line);
    display: grid;
    grid-template-columns: minmax(max-content, 1fr);
    row-gap: 6px;
  }
  .stamp-head {
    display: flex;
    align-items: baseline;
    justify-content: center;
    gap: 6px;
    white-space: nowrap;
  }
  .stamp-head > span { flex: none; white-space: nowrap; }
  .stamp-day {
    font-size: 24px;
    font-weight: 800;
    letter-spacing: -.04em;
    line-height: 1;
    color: var(--ink);
  }
  .stamp-meta { font-size: 11px; color: var(--ink-2); line-height: 1.2; }
  .stamp-sub {
    min-inline-size: max-content;
    white-space: nowrap;
    text-align: start;
    font-size: 10px;
    line-height: 1.25;
    color: var(--ink-3);
  }
  .prog-row {
    display: grid;
    grid-template-columns: minmax(max-content, 24px) minmax(28px, 1fr);
    align-items: center;
    column-gap: 6px;
    white-space: nowrap;
  }
  .prog-lbl {
    white-space: nowrap;
    font-size: 9.5px;
    font-weight: 600;
    color: var(--ink-3);
  }
  .prog-track {
    height: 2.5px;
    border-radius: 999px;
    background: var(--well-bg);
    overflow: hidden;
  }
  .prog-fill {
    height: 100%;
    border-radius: 999px;
    background: var(--accent);
    transition: width .32s ease;
  }

  .hero-inset {
    margin-top: 16px;
    padding: 12px 0;
    border-radius: var(--r-lg);
    background: var(--inset-bg);
    border: 1px solid var(--line);
    box-shadow: var(--glass-rim);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
  }
  .hero-metrics {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .metric-cell {
    min-width: 0;
    padding: 0 8px;
    text-align: center;
  }
  .metric-cell + .metric-cell {
    border-left: 1px solid var(--line);
  }
  .metric-lbl { font-size: 10.5px; color: var(--ink-2); }
  .metric-val {
    margin-top: 2px;
    font-size: 14.5px;
    font-weight: 750;
    color: var(--ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .rhythm-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 10px;
  }
  .section-title {
    font-size: 14px;
    font-weight: 700;
    letter-spacing: -.01em;
    color: var(--ink);
  }
  .section-sub { font-size: 11px; color: var(--ink-3); margin-top: 1px; }
  .rhythm-peak {
    font-size: 10.5px;
    font-weight: 600;
    color: var(--ink-2);
    padding: 2.5px 9px;
    border-radius: 999px;
    background: var(--surface-soft);
    border: 1px solid var(--line);
  }
  .bars-wrap {
    position: relative;
    display: grid;
    grid-template-columns: repeat(24, minmax(0, 1fr));
    gap: 3px;
    height: 62px;
    padding-top: 4px;
  }
  .hour-bar { position: relative; min-width: 0; border-radius: 999px; }
  .hour-bar[data-selected] { background: var(--accent-soft); }
  .hour-bar::after {
    content: '';
    position: absolute;
    inset: auto 2px 2px;
    height: max(3px, var(--level, 0%));
    border-radius: 999px;
    background: var(--well-bg);
    transition: height .22s ease, background .16s ease;
  }
  .hour-bar[data-active]::after { background: var(--ink-3); }
  .hour-bar[data-peak]::after { background: var(--accent); }
  .hour-bar[data-selected]::after { background: var(--accent); }

  .scrubber {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    appearance: none;
    opacity: 0;
    cursor: ew-resize;
    touch-action: pan-y;
  }
  .scrubber::-webkit-slider-runnable-track { height: 100%; }
  .scrubber::-moz-range-track { height: 100%; }
  .scrubber::-webkit-slider-thumb { appearance: none; width: 12px; height: 100%; }
  .scrubber::-moz-range-thumb { width: 12px; height: 100%; border: 0; }
  .scrubber:disabled { cursor: default; }

  .hours-axis {
    display: flex;
    justify-content: space-between;
    margin-top: 5px;
    font-size: 9.5px;
    color: var(--ink-3);
  }
  .rhythm-readout {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-top: 8px;
    font-size: 11.5px;
    color: var(--ink-2);
  }
  .rhythm-readout strong { color: var(--ink); font-weight: 700; }

  .preview-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
  }
  .text-link {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--ink-2);
    gap: 2px;
  }
  .text-link:hover { color: var(--ink); }

  .timeline-list { display: flex; flex-direction: column; }
  .timeline-row {
    position: relative;
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 9px 8px;
    border-radius: var(--r-md);
    text-align: left;
    width: 100%;
    min-width: 0;
  }
  .timeline-row:hover { background: var(--surface-soft); border-radius: var(--r-md); }
  .timeline-row[aria-pressed='true'] { background: var(--accent-soft); border-radius: var(--r-md); }
  .tl-body {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .tl-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .tl-name-wrap { display: flex; align-items: center; gap: 6px; min-width: 0; }
  .tl-name {
    font-size: 13.5px;
    font-weight: 650;
    color: var(--ink);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tl-dur { font-size: 12.5px; font-weight: 700; color: var(--ink); flex: none; }
  .tl-sub {
    font-size: 11px;
    color: var(--ink-3);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .chats-list { display: flex; flex-direction: column; }
  .chat-row {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 8px;
    border-radius: var(--r-lg);
    text-align: left;
    width: 100%;
    min-width: 0;
  }
  .chat-row:hover { background: var(--surface-soft); }
  .chat-row[aria-pressed='true'] { background: var(--accent-soft); }
  .chat-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .chat-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .chat-name-row { display: flex; align-items: center; gap: 6px; min-width: 0; }
  .chat-rank {
    font-size: 11px;
    font-weight: 700;
    color: var(--ink-3);
    flex: none;
  }
  .chat-name {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--ink);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .chat-dur { font-size: 13px; font-weight: 750; color: var(--ink); flex: none; }
  .chat-sub-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 11px;
    color: var(--ink-2);
  }
  .chat-bar {
    height: 2.5px;
    border-radius: 999px;
    background: var(--well-bg);
    overflow: hidden;
  }
  .chat-fill {
    height: 100%;
    border-radius: 999px;
    background: var(--accent);
    transition: width .28s ease;
  }

  .empty-box {
    padding: 34px 16px;
    text-align: center;
    font-size: 12.5px;
    color: var(--ink-3);
    border-radius: var(--r-lg);
    border: 1px dashed var(--line-strong);
  }
  .list-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 2px 4px;
    font-size: 11px;
    color: var(--ink-3);
    flex-wrap: wrap;
  }

  .cal-top-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 8px;
  }
  .cal-year-tag {
    font-size: 12.5px;
    font-weight: 600;
    color: var(--ink-2);
    letter-spacing: .04em;
  }
  .cal-quick-nav {
    display: flex;
    align-items: center;
    gap: 5px;
  }
  .cal-quick-nav .icon-btn {
    width: 28px;
    height: 28px;
  }
  .cal-month-ribbon {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: baseline;
    gap: 10px;
    margin-bottom: 12px;
  }
  .cal-adj-btn {
    font-size: 13px;
    font-weight: 500;
    color: var(--ink-3);
    padding: 3px 9px;
    border-radius: 999px;
    white-space: nowrap;
  }
  .cal-adj-btn:hover { color: var(--ink); background: var(--surface-soft); }
  .cal-adj-btn.prev-month-btn { justify-self: start; }
  .cal-adj-btn.next-month-btn { justify-self: end; }
  .cal-month-title {
    font-size: 22px;
    font-weight: 800;
    letter-spacing: -.035em;
    color: var(--ink);
    text-align: center;
    white-space: nowrap;
  }

  .cal-kpi-strip {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    margin-bottom: 14px;
    padding: 10px 4px;
  }
  .cal-kpi-item { text-align: center; min-width: 0; padding: 0 6px; }
  .cal-kpi-item + .cal-kpi-item { border-left: 1px solid var(--line); }
  .cal-kpi-lbl { font-size: 10px; color: var(--ink-3); }
  .cal-kpi-val {
    margin-top: 1px;
    font-size: 13.5px;
    font-weight: 750;
    color: var(--ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .cal-weekdays, .cal-grid {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 6px;
  }
  .cal-weekdays {
    margin-bottom: 7px;
    text-align: center;
    font-size: 10.5px;
    font-weight: 600;
    color: var(--ink-3);
  }
  .cal-day {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    height: 52px;
    padding: 6px 4px 5px;
    border-radius: 14px;
    background: transparent;
    border: 1px solid transparent;
    min-width: 0;
  }
  .cal-day:not(:disabled):hover {
    background: var(--surface-soft);
    border-color: var(--line);
  }
  .cal-day[data-outside] { opacity: .18; pointer-events: none; }
  .cal-day[data-level='1'] { background: var(--heat-1); }
  .cal-day[data-level='2'] { background: var(--heat-2); }
  .cal-day[data-level='3'] { background: var(--heat-3); color: var(--heat-3-ink); }
  .cal-day[data-level='4'] { background: var(--heat-4); color: var(--heat-4-ink); }
  .cal-day[aria-pressed='true'] {
    border-color: var(--accent);
    box-shadow: 0 0 0 1px var(--accent);
    z-index: 2;
  }

  .cal-num {
    font-size: 12.5px;
    font-weight: 700;
    line-height: 1.1;
  }
  :host([data-theme='st']) .cal-day[aria-pressed='true'],
  :host([data-theme='card']) .cal-day[aria-pressed='true'] {
    background: var(--selected-solid-bg);
    color: var(--selected-ink);
  }
  .cal-day[aria-current='date'] .cal-num { font-weight: 850; }
  .cal-day[aria-current='date']::after {
    content: '';
    position: absolute;
    top: 4px;
    left: 5px;
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: var(--accent);
  }
  .cal-day[aria-current='date'][data-level='3']::after,
  .cal-day[aria-current='date'][data-level='4']::after {
    background: currentColor;
  }
  .cal-av {
    position: absolute;
    top: -3px;
    right: -3px;
    box-shadow: 0 0 0 1.5px var(--surface-solid);
  }
  .cal-dur {
    font-size: 9.5px;
    font-weight: 650;
    color: var(--ink-2);
    letter-spacing: -.03em;
    line-height: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
  }
  .cal-day[data-level='3'] .cal-dur,
  .cal-day[data-level='4'] .cal-dur { color: inherit; opacity: .92; }

  .cal-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 12px;
    font-size: 10.5px;
    color: var(--ink-3);
  }
  .heat-legend { display: inline-flex; align-items: center; gap: 4px; }
  .heat-cell {
    width: 9px;
    height: 9px;
    border-radius: 3px;
    background: var(--well-bg);
    border: 1px solid var(--line);
  }
  .heat-cell[data-level='1'] { background: var(--heat-1); }
  .heat-cell[data-level='2'] { background: var(--heat-2); }
  .heat-cell[data-level='3'] { background: var(--heat-3); }
  .heat-cell[data-level='4'] { background: var(--heat-4); }

  .day-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 12px;
  }
  .day-header-meta { min-width: 0; }
  .day-step-nav {
    display: flex;
    align-items: center;
    gap: 5px;
    flex: none;
  }
  .day-step-nav .icon-btn {
    width: 28px;
    height: 28px;
  }
  .day-kpis {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    margin-bottom: 12px;
    padding: 10px 4px;
    border-radius: var(--r-lg);
    background: var(--inset-bg);
    border: 1px solid var(--line);
  }
  .kpi-box {
    text-align: center;
    padding: 0 8px;
  }
  .kpi-box + .kpi-box { border-left: 1px solid var(--line); }
  .kpi-lbl { font-size: 10.5px; color: var(--ink-2); }
  .kpi-val { margin-top: 2px; font-size: 16px; font-weight: 800; color: var(--ink); }
  .ratio-bar {
    height: 3px;
    margin-bottom: 14px;
    border-radius: 999px;
    background: var(--well-bg);
    overflow: hidden;
  }
  .ratio-fill {
    height: 100%;
    border-radius: 999px;
    background: var(--accent);
    transition: width .25s ease;
  }
  .day-mates {
    margin-top: 14px;
    padding-top: 12px;
  }
  .day-mates-head {
    font-size: 11px;
    font-weight: 650;
    color: var(--ink-2);
    margin-bottom: 6px;
  }

  .float-dock-wrap {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 5;
    padding: 16px 20px calc(16px + env(safe-area-inset-bottom, 0px));
    background: var(--dock-fade);
    pointer-events: none;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .float-dock {
    width: 100%;
    max-width: 396px;
    display: flex;
    align-items: center;
    gap: 10px;
    pointer-events: auto;
  }
  .dock-nav {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 4px;
    height: 50px;
    padding: 4px;
    border-radius: 999px;
    background: var(--dock-capsule-bg);
    border: 1px solid var(--line-strong);
    backdrop-filter: var(--dock-capsule-blur);
    -webkit-backdrop-filter: var(--dock-capsule-blur);
    box-shadow: var(--shadow-float), var(--glass-rim);
  }
  .dock-tab {
    flex: 1;
    height: 40px;
    padding: 0 12px;
    border-radius: 999px;
    gap: 6px;
    font-size: 12.5px;
    font-weight: 600;
    color: var(--ink-2);
    white-space: nowrap;
  }
  .dock-tab:hover { color: var(--ink); }
  .dock-tab-lbl {
    display: none;
  }
  .dock-tab[aria-pressed='true'] {
    flex: 1.45;
    background: var(--selected-solid-bg);
    color: var(--selected-solid-ink);
    box-shadow: 0 4px 12px -2px rgba(0, 0, 0, 0.22);
  }
  .dock-tab[aria-pressed='true'] .dock-tab-lbl {
    display: inline;
  }

  .dock-search-btn {
    flex: none;
    width: 50px;
    height: 50px;
    border-radius: 50%;
    background: var(--dock-capsule-bg);
    border: 1px solid var(--line-strong);
    backdrop-filter: var(--dock-capsule-blur);
    -webkit-backdrop-filter: var(--dock-capsule-blur);
    box-shadow: var(--shadow-float), var(--glass-rim);
    color: var(--ink-2);
  }
  .dock-search-btn:hover { color: var(--ink); background: var(--pill-bg-focus); }

  .dock-search-bar {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 9px;
    height: 50px;
    padding: 0 14px 0 16px;
    border-radius: 999px;
    background: var(--dock-capsule-bg);
    border: 1px solid var(--line-strong);
    backdrop-filter: var(--dock-capsule-blur);
    -webkit-backdrop-filter: var(--dock-capsule-blur);
    box-shadow: var(--shadow-float), var(--glass-rim);
    color: var(--ink-2);
    min-width: 0;
  }
  .search-input {
    flex: 1;
    min-width: 0;
    border: 0 !important;
    background: transparent !important;
    color: var(--ink);
    font-size: 13.5px;
    outline: none !important;
    box-shadow: none !important;
    -webkit-appearance: none;
    appearance: none;
  }
  .search-input::placeholder {
    color: var(--ink-3);
  }
  .search-close-btn {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: var(--surface-soft);
    color: var(--ink-2);
    flex: none;
  }
  .search-close-btn:hover { color: var(--ink); background: var(--surface-hover); }

  :host([data-theme='st']) .timeline-row[aria-pressed='true'] :is(.tl-name, .tl-dur),
  :host([data-theme='card']) .timeline-row[aria-pressed='true'] :is(.tl-name, .tl-dur),
  :host([data-theme='st']) .chat-row[aria-pressed='true'] :is(.chat-name, .chat-dur),
  :host([data-theme='card']) .chat-row[aria-pressed='true'] :is(.chat-name, .chat-dur) {
    color: var(--selected-ink);
  }

  @media (max-width: 540px) {
    dialog {
      padding: 0;
      inset-block-end: auto;
      height: 100svh;
    }
    dialog[open] {
      align-items: flex-end;
      justify-content: center;
    }
    .sheet {
      width: 100%;
      max-width: none;
      height: 98%;
      max-height: 98%;
      margin: 0;
      border-radius: 28px 28px 0 0;
      border-bottom: 0;
      border-left: 0;
      border-right: 0;
    }
    :host([data-entrance]) .sheet {
      animation: fp-sheet-up .3s cubic-bezier(.22, 1, .36, 1);
    }
    .topbar { padding: 8px 18px 8px; }
    .stories-wrap { padding: 6px 18px 9px; }
    .stories-bar { margin: 0 -18px; padding: 2px 18px 4px; }
    .scroll-body { padding: 12px 18px 92px; }
    .prefs-drawer {
      margin: 2px 16px 8px;
      max-height: 42svh;
      overflow-y: auto;
      overscroll-behavior: none;
    }
    .prefs-drawer .pref-group { flex: none; }
    .float-dock-wrap { padding: 14px 18px calc(14px + env(safe-area-inset-bottom, 0px)); }
    .stamp-box { min-inline-size: 116px; padding-inline-start: 10px; }
    .cal-day { height: 48px; padding: 5px 3px 4px; }
  }
  @media (prefers-reduced-motion: reduce) {
    :host([data-entrance]) .sheet { animation: none; }
  }
`;

    const svg = (path, size = 16) =>
      `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;

    const ICONS = {
      close: svg('<path d="M18 6 6 18M6 6l12 12"/>', 15),
      prev: svg('<path d="m15 18-6-6 6-6"/>', 15),
      next: svg('<path d="m9 18 6-6-6-6"/>', 15),
      sun: svg(
        '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.64 5.64l1.41 1.41M16.95 16.95l1.41 1.41M18.36 5.64l-1.41 1.41M7.05 16.95l-1.41 1.41"/>',
        16,
      ),
      moon: svg(
        '<path d="M20.35 15.35A8.5 8.5 0 1 1 8.65 3.65a7 7 0 0 0 11.7 11.7Z"/>',
        15,
      ),
      droplet: svg(
        '<path d="M12 3.2C12 3.2 6 10.2 6 14.5a6 6 0 0 0 12 0C18 10.2 12 3.2 12 3.2Z"/><path d="M9.5 14.8a2.5 2.5 0 0 0 2.5 2.5" opacity="0.65"/>',
        16,
      ),
      card: svg('<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="9" cy="9" r="1.4"/><path d="m5 17 4-4 3 3 3.5-4 3.5 3.5"/>'),
      check: svg('<path d="m5 12 4 4 10-10"/>'),
      clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
      sync: svg('<path d="M20 7v5h-5M4 17v-5h5M6 8a7 7 0 0 1 12-2l2 3M4 15l2 3a7 7 0 0 0 12-2"/>'),
      alert: svg('<path d="M12 5v9m0 4h.01"/>'),
      palette: svg(
        '<path d="M12 2.5a9.5 9.5 0 1 0 0 19c1.3 0 2.2-.85 2.2-2 0-.55-.2-1.05-.55-1.45-.35-.4-.55-.85-.55-1.4 0-1.1.9-2 2-2h2.15a4.25 4.25 0 0 0 4.25-4.25C21.5 5.85 17.25 2.5 12 2.5Z"/><circle cx="7.5" cy="11.5" r="1.15" fill="currentColor" stroke="none"/><circle cx="9.5" cy="7.5" r="1.15" fill="currentColor" stroke="none"/><circle cx="14.5" cy="7.5" r="1.15" fill="currentColor" stroke="none"/><circle cx="17" cy="11" r="1.15" fill="currentColor" stroke="none"/>',
        16,
      ),
      sliders: svg(
        '<line x1="4" y1="8" x2="20" y2="8"/><line x1="4" y1="16" x2="20" y2="16"/><circle cx="9" cy="8" r="2.2" fill="var(--surface-solid, #fff)"/><circle cx="15" cy="16" r="2.2" fill="var(--surface-solid, #fff)"/>',
        15,
      ),
      overview: svg(
        '<path d="M4 10.5 12 4l8 6.5"/><path d="M6 9.5V19a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 18 19V9.5"/>',
        17,
      ),
      chats: svg(
        '<path d="M20.5 11.8a8.2 8.2 0 0 1-12 7.2L4 20l1.1-4.4a8.2 8.2 0 1 1 15.4-3.8Z"/>',
        17,
      ),
      calendar: svg(
        '<rect x="3.5" y="4.5" width="17" height="16" rx="3"/><path d="M8 2.5v4M16 2.5v4M3.5 9.5h17"/>',
        17,
      ),
      grid: svg(
        '<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>',
        16,
      ),
      search: svg(
        '<circle cx="11" cy="11" r="6.5"/><path d="m19.5 19.5-3.6-3.6"/>',
        17,
      ),
      chevron: svg('<path d="m9 18 6-6-6-6"/>', 13),
    };

    const THEMES = [
      ["light", "浅雾磨砂", ICONS.sun],
      ["dark", "深雾磨砂", ICONS.moon],
      ["liquid", "液态玻璃", ICONS.droplet],
      ["st", "跟随酒馆", ICONS.palette],
      ["card", "角色卡磨砂", ICONS.card],
    ];
    const ST_VARS = [
      "--SmartThemeBodyColor",
      "--SmartThemeQuoteColor",
      "--SmartThemeShadowColor",
      "--SmartThemeChatTintColor",
      "--SmartThemeBlurTintColor",
      "--SmartThemeBorderColor",
      "--SmartThemeUserMesBlurTintColor",
      "--SmartThemeBotMesBlurTintColor",
    ];
    const HORIZONS = [
      ["day", "今日", "今日活跃时长"],
      ["week", "本周", "本周活跃时长"],
      ["month", "本月", "本月活跃时长"],
      ["year", "今年", "今年活跃时长"],
      ["lifetime", "累计", "累计活跃时长"],
    ];
    const WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"];
    const IDLE_OPTIONS = [
      15_000, 30_000, 60_000, 90_000, 120_000, 180_000, 300_000,
    ];
    const STATUS = {
      loading: "读取中",
      ready: "已同步",
      saving: "上传中",
      queued: "等待批量同步",
      local: "暂存不可用",
      error: "同步受阻",
    };
    const ZERO_HOURS = Array(24).fill(0);
    const DATE_STEP = 86_400_000;
    const THEME_KEY = "st-usage-footprint-theme";
    const CARD_STYLE_KEY = "st-usage-footprint-card-style";
    const DEFAULT_CARD_STYLE = { mode: "custom", transparency: 35, blur: 0 };
    const CARD_MODES = [["original", "原图"], ["custom", "自定义"]];
    const CARD_FITS = [["cover", "铺满"], ["contain", "完整显示"]];
    const CARD_LAYOUTS = [
      ["clean", "通透", "不加文字光晕、描边或额外底板"],
      ["outline", "微描边", "保留通透布局，只给标题和主数字加细描边"],
      ["reading", "阅读", "给标题、图表和统计区加局部底板"],
    ];
    const AVATAR_TONES = [
      "#27272a",
      "#3f3f46",
      "#44403c",
      "#334155",
      "#374151",
      "#4b5563",
    ];

    const MARKUP = `
  <dialog aria-labelledby="fp-title" aria-modal="true" lang="zh-CN">
    <div class="sheet">
      <img class="sheet-card-art" alt="" aria-hidden="true" decoding="async" hidden>
      <div class="sheet-grain" aria-hidden="true"></div>
      <div class="sheet-handle" aria-hidden="true"></div>

      <header class="topbar">
        <div class="brand">
          <div class="brand-av-wrap">
            <span class="avatar user-avatar" data-fallback><span class="avatar-fallback">✦</span><span class="avatar-media"></span></span>
            <span class="status-dot" aria-hidden="true"></span>
          </div>
          <div class="brand-meta">
            <h1 id="fp-title" class="app-title">使用足迹</h1>
            <p class="brand-sub"></p>
            <span class="sr-only status-live" role="status"></span>
          </div>
        </div>

        <div class="top-actions">
          <button type="button" class="icon-btn prefs-toggle-btn" aria-label="外观与计时设置" aria-expanded="false" title="外观与计时设置">${ICONS.sliders}</button>
          <button type="button" class="icon-btn theme-btn" aria-label="切换外观主题"></button>
          <button type="button" class="icon-btn close-btn" aria-label="关闭使用足迹" autofocus>${ICONS.close}</button>
        </div>
      </header>

      <div class="prefs-drawer" hidden>
        <div class="pref-group">
          <div class="pref-head">
            <span>界面主题</span>
            <strong class="theme-current"></strong>
          </div>
          <div class="pref-pills theme-pills" role="group" aria-label="界面主题选择">
            ${THEMES.map(
              ([key, label]) =>
                `<button type="button" class="pref-chip" data-theme-opt="${key}" aria-pressed="false">${label}</button>`,
            ).join("")}
          </div>
        </div>
        <div class="pref-group card-prefs" hidden>
          <div class="card-choices">
            <div class="pref-head card-choice card-layout-choice">
              <span>界面样式</span>
              <div class="pref-pills" role="group" aria-label="角色卡界面样式">
                ${CARD_LAYOUTS.map(([key, label, hint]) => `<button type="button" class="pref-chip" data-card-layout-opt="${key}" aria-pressed="false" title="${hint}">${label}</button>`).join("")}
              </div>
            </div>
            <div class="pref-head card-choice">
              <span>卡面效果</span>
              <div class="pref-pills" role="group" aria-label="卡面效果">
                ${CARD_MODES.map(([key, label]) => `<button type="button" class="pref-chip" data-card-mode-opt="${key}" aria-pressed="false">${label}</button>`).join("")}
              </div>
            </div>
            <div class="pref-head card-choice">
              <span>卡面构图</span>
              <div class="pref-pills" role="group" aria-label="卡面构图">
                ${CARD_FITS.map(([key, label]) => `<button type="button" class="pref-chip" data-card-fit-opt="${key}" aria-pressed="false">${label}</button>`).join("")}
              </div>
            </div>
          </div>
          <div class="card-adjustments" hidden>
            <div class="pref-range">
              <label for="fp-card-transparency">卡面透明度</label>
              <input id="fp-card-transparency" type="range" min="0" max="100" value="${DEFAULT_CARD_STYLE.transparency}">
              <output class="card-transparency-val mono" for="fp-card-transparency"></output>
            </div>
            <div class="pref-range">
              <label for="fp-card-blur">卡面磨砂度</label>
              <input id="fp-card-blur" type="range" min="0" max="24" value="${DEFAULT_CARD_STYLE.blur}">
              <output class="card-blur-val mono" for="fp-card-blur"></output>
            </div>
          </div>
        </div>
        <div class="pref-group">
          <div class="pref-head">
            <span>无操作自动暂停计时</span>
            <strong class="idle-current mono"></strong>
          </div>
          <div class="pref-pills idle-pills" role="group" aria-label="空闲暂停阈值"></div>
        </div>
        <div class="pref-group">
          <div class="pref-head">
            <span>保存到服务器</span>
            <strong class="sync-current"></strong>
          </div>
          <button type="button" class="pref-chip sync-now">立即同步</button>
        </div>
      </div>

      <div class="stories-wrap" role="region" aria-label="会话对象快速筛选">
        <div class="stories-head">
          <p class="stories-lbl">近期互动<span class="stories-count mono"></span></p>
          <button type="button" class="stories-reset" hidden>返回全部</button>
        </div>
        <div class="stories-bar">
          <div class="stories-track"></div>
        </div>
      </div>

      <div class="scroll-body" role="region" aria-label="足迹内容区" tabindex="0">
        <div class="banner" hidden>
          <p class="banner-text"><strong></strong><span></span></p>
          <button type="button" class="pill-btn banner-action" hidden>重试</button>
        </div>

        <div class="view-panel view-overview">
          <div class="seg-bar period-bar-ov" role="group" aria-label="统计周期">
            ${HORIZONS.map(
              ([key, label]) =>
                `<button type="button" class="seg-pill" data-period="${key}" aria-pressed="false">${label}</button>`,
            ).join("")}
          </div>

          <section class="glass-vessel" aria-label="核心活跃数据">
            <div class="hero-wash"></div>
            ${BOTANICAL_SVG}
            <div class="hero-top">
              <div class="hero-left">
                <div class="hero-scope-row">
                  <span class="avatar hero-avatar" data-size="sm" data-fallback hidden><span class="avatar-fallback"></span><span class="avatar-media"></span></span>
                  <span class="status-pill hero-pill"><span class="status-pill-dot"></span><span class="hero-pill-text"></span></span>
                  <span class="hero-subject-name" hidden></span>
                </div>
                <p class="hero-eyebrow"></p>
                <p class="hero-duration mono">—</p>
              </div>

              <div class="stamp-box">
                <div class="stamp-head">
                  <span class="stamp-day mono">—</span>
                  <span class="stamp-meta"></span>
                </div>
                <p class="stamp-sub mono"></p>
                <div class="prog-row">
                  <span class="prog-lbl">本年</span>
                  <span class="prog-track"><span class="prog-fill year-prog" style="width:0%"></span></span>
                </div>
                <div class="prog-row">
                  <span class="prog-lbl">本月</span>
                  <span class="prog-track"><span class="prog-fill month-prog" style="width:0%"></span></span>
                </div>
              </div>
            </div>

            <div class="hero-inset">
              <div class="hero-metrics">
                <div class="metric-cell"><p class="metric-lbl" title="按北京时间自然日：有计时、生成或互动记录即计 1 天">活跃天数</p><p class="metric-val mono hero-days">—</p></div>
                <div class="metric-cell"><p class="metric-lbl">互动次数</p><p class="metric-val mono hero-chats">—</p></div>
                <div class="metric-cell"><p class="metric-lbl">生成耗时</p><p class="metric-val mono hero-gen">—</p></div>
              </div>
            </div>
          </section>

          <section class="open-section" aria-label="24 小时节律">
            <div class="rhythm-head">
              <div>
                <h2 class="section-title">活跃节律</h2>
                <p class="section-sub">滑动柱状条查看各时段时长</p>
              </div>
              <span class="rhythm-peak hero-peak mono"></span>
            </div>
            <div class="bars-wrap hero-bars">
              ${Array.from({ length: 24 }, () => '<span class="hour-bar" aria-hidden="true"></span>').join("")}
              <input type="range" class="scrubber hero-scrubber" min="0" max="23" value="0" step="1" aria-label="逐小时查看周期活跃时长">
            </div>
            <div class="hours-axis mono" aria-hidden="true"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>
            <p class="rhythm-readout"><span class="hero-slot"></span><strong class="hero-slot-val mono"></strong></p>
          </section>

          <section class="open-section" aria-label="常聊对象速览">
            <div class="preview-head">
              <div>
                <h2 class="section-title">常聊对象</h2>
                <p class="section-sub ov-rank-sub"></p>
              </div>
              <button type="button" class="text-link go-chats-btn">全部排行 ${ICONS.chevron}</button>
            </div>
            <div class="timeline-list ov-preview-list"></div>
            <p class="empty-box ov-preview-empty" hidden></p>
          </section>
        </div>

        <div class="view-panel view-chats" hidden>
          <div class="seg-bar period-bar-ch" role="group" aria-label="排行周期">
            ${HORIZONS.map(
              ([key, label]) =>
                `<button type="button" class="seg-pill" data-period="${key}" aria-pressed="false">${label}</button>`,
            ).join("")}
          </div>

          <div class="chats-list"></div>
          <p class="empty-box chats-empty" hidden></p>

          <div class="list-foot">
            <span class="unassigned-note"></span>
            <button type="button" class="pill-btn comp-more" hidden></button>
          </div>
        </div>

        <div class="view-panel view-calendar" hidden>
          <section class="open-section" aria-labelledby="fp-month-title">
            <div class="cal-top-bar">
              <span class="cal-year-tag mono"></span>
              <div class="cal-quick-nav">
                <button type="button" class="icon-btn prev-month" aria-label="上个月">${ICONS.prev}</button>
                <button type="button" class="pill-btn go-today">回到今天</button>
                <button type="button" class="icon-btn next-month" aria-label="下个月">${ICONS.next}</button>
              </div>
            </div>

            <div class="cal-month-ribbon">
              <button type="button" class="cal-adj-btn prev-month-btn"></button>
              <h2 id="fp-month-title" class="cal-month-title" aria-live="polite"></h2>
              <button type="button" class="cal-adj-btn next-month-btn"></button>
            </div>

            <div class="cal-kpi-strip">
              <div class="cal-kpi-item"><p class="cal-kpi-lbl" title="按北京时间自然日：有计时、生成或互动记录即计 1 天">活跃天数</p><p class="cal-kpi-val mono cal-kpi-days">—</p></div>
              <div class="cal-kpi-item"><p class="cal-kpi-lbl">本月总计</p><p class="cal-kpi-val mono cal-kpi-total">—</p></div>
              <div class="cal-kpi-item"><p class="cal-kpi-lbl">日均活跃</p><p class="cal-kpi-val mono cal-kpi-avg">—</p></div>
            </div>

            <div class="cal-weekdays" aria-hidden="true">${WEEKDAYS.map((d) => `<span>${d}</span>`).join("")}</div>
            <div class="cal-grid" role="group" aria-labelledby="fp-month-title">
              ${Array.from(
                { length: 42 },
                () => `
                <button type="button" class="cal-day" tabindex="-1" hidden>
                  <span class="cal-num mono"></span>
                  <span class="avatar cal-av" data-size="xs" data-fallback hidden><span class="avatar-fallback"></span><span class="avatar-media"></span></span>
                  <span class="cal-dur mono"></span>
                </button>
              `,
              ).join("")}
            </div>

            <div class="cal-foot">
              <span class="cal-summary"></span>
              <span class="heat-legend" aria-hidden="true">
                <span>少</span>
                <span class="heat-cell"></span>
                <span class="heat-cell" data-level="1"></span>
                <span class="heat-cell" data-level="2"></span>
                <span class="heat-cell" data-level="3"></span>
                <span class="heat-cell" data-level="4"></span>
                <span>多</span>
              </span>
            </div>
          </section>

          <section class="glass-vessel" aria-labelledby="fp-day-title">
            <div class="day-header">
              <div class="day-header-meta">
                <h2 id="fp-day-title" class="section-title" aria-live="polite"></h2>
                <p class="section-sub day-weekday"></p>
              </div>
              <div class="day-step-nav">
                <button type="button" class="icon-btn prev-day-btn" aria-label="前一天" title="前一天">${ICONS.prev}</button>
                <button type="button" class="icon-btn next-day-btn" aria-label="后一天" title="后一天">${ICONS.next}</button>
              </div>
            </div>
            <div class="day-kpis">
              <div class="kpi-box">
                <p class="kpi-lbl">当日活跃</p>
                <p class="kpi-val mono detail-active">—</p>
              </div>
              <div class="kpi-box">
                <p class="kpi-lbl">AI 生成</p>
                <p class="kpi-val mono detail-gen">—</p>
              </div>
            </div>
            <div class="ratio-bar" aria-hidden="true"><div class="ratio-fill" style="width:0%"></div></div>

            <div class="rhythm-head">
              <span class="section-sub">当日 24 小时分布</span>
              <span class="rhythm-peak day-peak mono"></span>
            </div>
            <div class="bars-wrap day-bars">
              ${Array.from({ length: 24 }, () => '<span class="hour-bar" aria-hidden="true"></span>').join("")}
              <input type="range" class="scrubber day-scrubber" min="0" max="23" value="0" step="1" aria-label="逐小时查看当日活跃时长">
            </div>
            <div class="hours-axis mono" aria-hidden="true"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>
            <p class="rhythm-readout"><span class="day-slot"></span><strong class="day-slot-val mono"></strong></p>

            <div class="day-mates" hidden>
              <p class="day-mates-head">当日互动轨迹</p>
              <div class="timeline-list day-mates-list"></div>
            </div>
          </section>
        </div>
      </div>

      <footer class="float-dock-wrap">
        <div class="float-dock">
          <nav class="dock-nav" aria-label="主视图切换">
            <button type="button" class="dock-tab" data-view="overview" aria-pressed="true" aria-label="概览" title="概览">${ICONS.overview}<span class="dock-tab-lbl">概览</span></button>
            <button type="button" class="dock-tab" data-view="chats" aria-pressed="false" aria-label="互动" title="互动">${ICONS.chats}<span class="dock-tab-lbl">互动</span></button>
            <button type="button" class="dock-tab" data-view="calendar" aria-pressed="false" aria-label="日历" title="日历">${ICONS.calendar}<span class="dock-tab-lbl">日历</span></button>
          </nav>
          <button type="button" class="dock-search-btn" aria-label="搜索角色或群聊" title="搜索角色或群聊">${ICONS.search}</button>
          <div class="dock-search-bar" hidden>
            ${ICONS.search}
            <input type="search" class="search-input" placeholder="搜索角色或群聊…" aria-label="搜索角色或群聊">
            <button type="button" class="search-close-btn" aria-label="收起搜索" title="收起搜索">${ICONS.close}</button>
          </div>
        </div>
      </footer>
    </div>
  </dialog>
`;

    const positive = (v) => (Number.isFinite(v) && v > 0 ? v : 0);
    const pad = (n) => String(n).padStart(2, "0");
    const peakValid = (h) => Number.isInteger(h) && h >= 0 && h < 24;
    const fullHour = (h) =>
      `${pad(h)}:00–${h === 23 ? "24:00" : `${pad(h + 1)}:00`}`;
    const hasRecord = isLoggedDay;

    function hashStr(str) {
      let h = 2166136261;
      for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return h >>> 0;
    }

    function monogram(name) {
      const clean = String(name || "").trim();
      return clean ? Array.from(clean)[0].toUpperCase() : "✦";
    }

    function duration(ms, compact = false) {
      if (!positive(ms)) return compact ? "0s" : "0 秒";
      if (ms < 1000) return compact ? "<1s" : "不足 1 秒";
      const secs = Math.floor(ms / 1000);
      const hours = Math.floor(secs / 3600);
      const mins = Math.floor(secs / 60) % 60;
      if (hours)
        return compact
          ? `${hours}h${mins ? ` ${mins}m` : ""}`
          : `${hours} 小时${mins ? ` ${mins} 分` : ""}`;
      if (mins)
        return compact
          ? `${mins}m`
          : `${mins} 分${secs % 60 ? ` ${secs % 60} 秒` : ""}`;
      return compact ? `${secs}s` : `${secs} 秒`;
    }

    function calDuration(ms) {
      if (!positive(ms)) return "";
      if (ms < 60_000) {
        const s = Math.max(1, Math.floor(ms / 1000));
        return `${s}s`;
      }
      if (ms < 3_600_000) return `${Math.floor(ms / 60_000)}m`;
      const h = ms / 3_600_000;
      if (h < 10) return `${h.toFixed(1).replace(/\.0$/, "")}h`;
      return `${Math.round(h)}h`;
    }

    function idleLabel(ms) {
      const s = ms / 1000;
      if (!s || !Number.isInteger(s)) return `${ms}ms`;
      return s % 60 === 0 ? `${s / 60} 分钟` : `${s} 秒`;
    }

    function colorLuminance(doc, colorStr) {
      if (!colorStr || !doc?.body) return null;
      const probe = doc.createElement("span");
      probe.style.color = colorStr;
      probe.style.display = "none";
      doc.body.append(probe);
      const rgb = doc.defaultView?.getComputedStyle(probe).color || "";
      probe.remove();
      const m = rgb.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
      if (!m) return null;
      const [r, g, b] = [Number(m[1]), Number(m[2]), Number(m[3])];
      return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    }

    function monthLayout(month) {
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month ?? "")) return null;
      const [year, number] = month.split("-").map(Number);
      const date = new Date(0);
      const first = date.setUTCFullYear(year, number - 1, 1);
      const offset = (date.getUTCDay() + 6) % 7;
      const count = (date.setUTCMonth(number) - first) / DATE_STEP;
      return {
        year,
        number,
        first,
        offset,
        count,
        slots: Math.ceil((offset + count) / 7) * 7,
      };
    }

    function dateStamp(dayStr) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dayStr ?? "")) return null;
      const [y, m, d] = dayStr.split("-").map(Number);
      const cur = Date.UTC(y, m - 1, d);
      const yearStart = Date.UTC(y, 0, 1);
      const nextYear = Date.UTC(y + 1, 0, 1);
      const monthDays = (Date.UTC(y, m, 1) - Date.UTC(y, m - 1, 1)) / DATE_STEP;
      const yearDays = (nextYear - yearStart) / DATE_STEP;
      const dayOfYear = Math.floor((cur - yearStart) / DATE_STEP) + 1;
      const weekNum = Math.ceil(dayOfYear / 7);
      const wk = WEEKDAYS[(new Date(cur).getUTCDay() + 6) % 7];
      return {
        day: d,
        month: m,
        weekday: `周${wk}`,
        weekNum,
        dayOfYear,
        yearPct: Math.min(
          100,
          Math.max(2, Math.round((dayOfYear / yearDays) * 100)),
        ),
        monthPct: Math.min(100, Math.max(3, Math.round((d / monthDays) * 100))),
      };
    }

    function text(node, value) {
      if (node && node.textContent !== value) node.textContent = value;
    }

    function attr(node, name, value) {
      if (!node) return;
      if (value === null) {
        if (node.hasAttribute(name)) node.removeAttribute(name);
      } else if (node.getAttribute(name) !== value) {
        node.setAttribute(name, value);
      }
    }

    function flag(node, name, value) {
      if (node && node.hasAttribute(name) !== value)
        node.toggleAttribute(name, value);
    }

    function focus(node) {
      node?.focus({ preventScroll: true });
    }

    function deepestActive(document) {
      let node = document.activeElement;
      while (node?.shadowRoot?.activeElement)
        node = node.shadowRoot.activeElement;
      return node;
    }

    function syncAvatar(el, visual, doc) {
      const idKey = visual?.id || visual?.name || "user";
      el.style.setProperty(
        "--av-bg",
        AVATAR_TONES[hashStr(idKey) % AVATAR_TONES.length],
      );
      text(el.querySelector(".avatar-fallback"), monogram(visual?.name));
      const urls = Array.isArray(visual?.avatars)
        ? visual.avatars.filter(Boolean)
        : [];
      const cacheKey = urls.join("|");
      if (el.dataset.avKey === cacheKey) return;
      el.dataset.avKey = cacheKey;
      const media = el.querySelector(".avatar-media");
      media.textContent = "";
      flag(el, "data-collage", urls.length > 1);
      flag(el, "data-fallback", urls.length === 0);
      for (const src of urls) {
        const img = doc.createElement("img");
        img.className = "avatar-img";
        img.alt = "";
        img.loading = "lazy";
        img.decoding = "async";
        img.src = src;
        media.append(img);
      }
    }

    function bindHoverScrub(wrap, onHour) {
      wrap.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        const rect = wrap.getBoundingClientRect();
        if (rect.width <= 0) return;
        const ratio = Math.max(
          0,
          Math.min(0.999, (e.clientX - rect.left) / rect.width),
        );
        onHour(Math.floor(ratio * 24));
      });
    }

    function createFootprintUI({
      document,
      onAction = () => {},
      onClose = () => {},
    }) {
      const host = document.createElement("div");
      const root = host.attachShadow({ mode: "open" });
      root.innerHTML = `<style>${CSS}</style>${MARKUP}`;

      const pick = (sel) => root.querySelector(sel);
      const all = (sel) => Array.from(root.querySelectorAll(sel));

      const dialog = pick("dialog");
      const cardArt = pick(".sheet-card-art");
      const scrollBody = pick(".scroll-body");
      const userAvatar = pick(".user-avatar");
      const statusDot = pick(".status-dot");
      const statusLive = pick(".status-live");
      const brandSub = pick(".brand-sub");
      const prefsToggleBtn = pick(".prefs-toggle-btn");
      const prefsDrawer = pick(".prefs-drawer");
      const themeCurrent = pick(".theme-current");
      const themePills = all("[data-theme-opt]");
      const cardPrefs = pick(".card-prefs");
      const cardModePills = all("[data-card-mode-opt]");
      const cardFitPills = all("[data-card-fit-opt]");
      const cardLayoutPills = all("[data-card-layout-opt]");
      const cardAdjustments = pick(".card-adjustments");
      const cardRanges = {
        transparency: pick("#fp-card-transparency"),
        blur: pick("#fp-card-blur"),
      };
      const cardTransparencyVal = pick(".card-transparency-val");
      const cardBlurVal = pick(".card-blur-val");
      const idleCurrent = pick(".idle-current");
      const idlePillsWrap = pick(".idle-pills");
      const themeBtn = pick(".theme-btn");
      const closeBtn = pick(".close-btn");
      const syncCurrent = pick(".sync-current");
      const syncNow = pick(".sync-now");
      syncNow.addEventListener("click", () => onAction({ type: "sync-now" }));

      const storiesCount = pick(".stories-count");
      const storiesReset = pick(".stories-reset");
      const storiesTrack = pick(".stories-track");

      const banner = pick(".banner");
      const bannerStrong = pick(".banner-text strong");
      const bannerSpan = pick(".banner-text span");
      const bannerAction = pick(".banner-action");

      const viewOverview = pick(".view-overview");
      const viewChats = pick(".view-chats");
      const viewCalendar = pick(".view-calendar");

      const dockNav = pick(".dock-nav");
      const dockTabs = all(".dock-tab");
      const dockSearchBtn = pick(".dock-search-btn");
      const dockSearchBar = pick(".dock-search-bar");
      const searchInput = pick(".search-input");
      const searchCloseBtn = pick(".search-close-btn");

      const periodPills = all(".seg-pill[data-period]");

      const heroWash = pick(".hero-wash");
      const heroAvatar = pick(".hero-avatar");
      const heroPill = pick(".hero-pill");
      const heroPillText = pick(".hero-pill-text");
      const heroSubjectName = pick(".hero-subject-name");
      const heroEyebrow = pick(".hero-eyebrow");
      const heroDuration = pick(".hero-duration");
      const heroDays = pick(".hero-days");
      const heroChats = pick(".hero-chats");
      const heroGen = pick(".hero-gen");

      const stampDay = pick(".stamp-day");
      const stampMeta = pick(".stamp-meta");
      const stampSub = pick(".stamp-sub");
      const yearProg = pick(".year-prog");
      const monthProg = pick(".month-prog");

      const heroPeak = pick(".hero-peak");
      const heroBarsWrap = pick(".hero-bars");
      const heroBars = Array.from(heroBarsWrap.querySelectorAll(".hour-bar"));
      const heroScrubber = pick(".hero-scrubber");
      const heroSlot = pick(".hero-slot");
      const heroSlotVal = pick(".hero-slot-val");

      const ovRankSub = pick(".ov-rank-sub");
      const goChatsBtn = pick(".go-chats-btn");
      const ovPreviewList = pick(".ov-preview-list");
      const ovPreviewEmpty = pick(".ov-preview-empty");

      const chatsList = pick(".chats-list");
      const chatsEmpty = pick(".chats-empty");
      const unassignedNote = pick(".unassigned-note");
      const compMoreBtn = pick(".comp-more");

      const calYearTag = pick(".cal-year-tag");
      const prevMonthBtn = pick(".prev-month-btn");
      const nextMonthBtn = pick(".next-month-btn");
      const monthTitle = pick("#fp-month-title");
      const calKpiDays = pick(".cal-kpi-days");
      const calKpiTotal = pick(".cal-kpi-total");
      const calKpiAvg = pick(".cal-kpi-avg");
      const calSummary = pick(".cal-summary");
      const calGrid = pick(".cal-grid");
      const goTodayBtn = pick(".go-today");
      const calDays = all(".cal-day").map((btn) => ({
        btn,
        num: btn.querySelector(".cal-num"),
        av: btn.querySelector(".cal-av"),
        dur: btn.querySelector(".cal-dur"),
      }));

      const dayTitle = pick("#fp-day-title");
      const dayWeekday = pick(".day-weekday");
      const prevDayBtn = pick(".prev-day-btn");
      const nextDayBtn = pick(".next-day-btn");
      const detailActive = pick(".detail-active");
      const detailGen = pick(".detail-gen");
      const ratioFill = pick(".ratio-fill");

      const dayPeak = pick(".day-peak");
      const dayBarsWrap = pick(".day-bars");
      const dayBars = Array.from(dayBarsWrap.querySelectorAll(".hour-bar"));
      const dayScrubber = pick(".day-scrubber");
      const daySlot = pick(".day-slot");
      const daySlotVal = pick(".day-slot-val");
      const dayMatesWrap = pick(".day-mates");
      const dayMatesList = pick(".day-mates-list");

      const storyNodes = new Map();
      const previewNodes = new Map();
      const chatNodes = new Map();
      const dayMateNodes = new Map();
      const idleButtons = new Map();

      const allStoryBtn = document.createElement("button");
      allStoryBtn.type = "button";
      allStoryBtn.className = "story-item";
      allStoryBtn.dataset.storyAll = "true";
      allStoryBtn.innerHTML = `
        <span class="story-ring"><span class="story-all-icon">${ICONS.grid}</span></span>
        <span class="story-name">全部</span>
      `;

      for (const ms of IDLE_OPTIONS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pref-chip mono";
        btn.dataset.idleMs = String(ms);
        text(btn, idleLabel(ms));
        idlePillsWrap.append(btn);
        idleButtons.set(ms, btn);
      }

      let model = {};
      let activeView = "overview";
      let searchOpen = false;
      let layout = null;
      let renderedMonth = null;
      let requestedDay = null;
      let lastHeroCtx = "";
      let lastDayCtx = "";
      let heroInspectedHour = null;
      let dayInspectedHour = null;
      let heroRhythmState = {
        hours: ZERO_HOURS,
        peak: null,
        available: false,
        emptyLabel: "",
      };
      let dayRhythmState = {
        hours: ZERO_HOURS,
        peak: null,
        available: false,
        emptyLabel: "",
      };
      let expandCompanions = false;
      let searchQuery = "";
      let prefsOpen = false;
      let bannerMode = "";
      let returnFocus = null;
      let unlockPage = null;
      let opened = false;
      let destroyed = false;
      let backdropDown = false;
      let theme = "st";
      let stSyncTimer = null;
      let stObserver = null;

      function preferenceCookie(key) {
        try {
          const entry = document.cookie.split(/;\s*/)
            .find((value) => value.startsWith(`${key}=`));
          if (entry) return decodeURIComponent(entry.slice(key.length + 1));
        } catch {}
        return null;
      }

      function readPreference(key) {
        const cookie = preferenceCookie(key);
        if (cookie !== null) return cookie;
        try {
          return document.defaultView.localStorage.getItem(key);
        } catch {
          return null;
        }
      }

      function writePreference(key, value) {
        try {
          document.defaultView.localStorage.setItem(key, value);
          if (preferenceCookie(key) !== null)
            document.cookie = `${key}=; Path=/; Max-Age=0`;
        } catch {
          try {
            document.cookie = `${key}=${encodeURIComponent(value)}; Path=/; Max-Age=31536000; SameSite=Lax`;
          } catch {}
        }
      }

      const hasTheme = (key) => THEMES.some(([id]) => id === key);
      const savedTheme = readPreference(THEME_KEY);
      if (hasTheme(savedTheme)) theme = savedTheme;
      const followsStTheme = () => theme === "st" || theme === "card";

      let savedCardStyle = null;
      try {
        savedCardStyle = JSON.parse(readPreference(CARD_STYLE_KEY));
      } catch {}
      const legacyClearCard =
        savedCardStyle?.transparency === 0 && savedCardStyle?.blur === 0;
      let cardMode = CARD_MODES.some(([key]) => key === savedCardStyle?.mode)
        ? savedCardStyle.mode
        : legacyClearCard ? "original" : DEFAULT_CARD_STYLE.mode;
      let cardFit = savedCardStyle?.fit === "contain" ? "contain" : "cover";
      let cardLayout = CARD_LAYOUTS.some(([key]) => key === savedCardStyle?.layout)
        ? savedCardStyle.layout
        : "clean";

      function applyCardStyle() {
        const transparency = cardRanges.transparency.valueAsNumber;
        const blur = cardRanges.blur.valueAsNumber;
        const custom = cardMode === "custom";
        const effectiveBlur = custom ? blur : 0;
        host.style.setProperty("--card-opacity", String(custom ? (100 - transparency) / 100 : 1));
        host.style.setProperty("--card-blur", `${effectiveBlur}px`);
        host.style.setProperty("--card-filter", effectiveBlur ? `blur(${effectiveBlur}px)` : "none");
        attr(host, "data-card-fit", cardFit);
        attr(host, "data-card-layout", cardLayout);
        flag(cardAdjustments, "hidden", !custom);
        for (const pill of cardModePills) {
          attr(pill, "aria-pressed", String(pill.dataset.cardModeOpt === cardMode));
        }
        for (const pill of cardFitPills) {
          attr(pill, "aria-pressed", String(pill.dataset.cardFitOpt === cardFit));
        }
        for (const pill of cardLayoutPills) {
          attr(pill, "aria-pressed", String(pill.dataset.cardLayoutOpt === cardLayout));
        }
        text(cardTransparencyVal, `${transparency}%`);
        text(cardBlurVal, `${blur} px`);
        attr(cardRanges.transparency, "aria-valuetext", `${transparency}%`);
        attr(cardRanges.blur, "aria-valuetext", `${blur} 像素`);
        return { mode: cardMode, fit: cardFit, layout: cardLayout, transparency, blur };
      }
      function saveCardStyle() {
        writePreference(CARD_STYLE_KEY, JSON.stringify(applyCardStyle()));
      }
      for (const [key, input] of Object.entries(cardRanges)) {
        const value = savedCardStyle?.[key];
        if (Number.isFinite(value)) input.value = String(value);
        input.addEventListener("input", applyCardStyle);
        input.addEventListener("change", saveCardStyle);
      }
      for (const pill of cardModePills) {
        pill.addEventListener("click", () => {
          cardMode = pill.dataset.cardModeOpt;
          saveCardStyle();
        });
      }
      for (const pill of cardFitPills) {
        pill.addEventListener("click", () => {
          cardFit = pill.dataset.cardFitOpt;
          saveCardStyle();
        });
      }
      for (const pill of cardLayoutPills) {
        pill.addEventListener("click", () => {
          cardLayout = pill.dataset.cardLayoutOpt;
          saveCardStyle();
        });
      }
      applyCardStyle();

      let cardUrl = null;
      function setCardVisible(visible) {
        flag(cardArt, "hidden", !visible);
        flag(host, "data-card-visible", visible);
      }
      function syncCardArt() {
        const url = theme === "card" ? model.cardArtwork ?? null : null;
        if (url === cardUrl) return;
        cardUrl = url;
        setCardVisible(false);
        attr(cardArt, "src", url);
      }
      cardArt.addEventListener("load", () => {
        if (cardUrl && cardArt.naturalWidth) setCardVisible(true);
      });
      cardArt.addEventListener("error", () => setCardVisible(false));

      function syncStThemeVars() {
        const view = document.defaultView;
        if (!view || !followsStTheme()) {
          for (const key of ST_VARS) host.style.removeProperty(key);
          host.style.removeProperty("--ink-inv");
          host.style.removeProperty("--font-ui");
          attr(host, "data-st-mode", null);
          attr(host, "data-card-tone", null);
          return;
        }
        const rootStyle = view.getComputedStyle(document.documentElement);
        const bodyStyle = document.body
          ? view.getComputedStyle(document.body)
          : null;
        for (const key of ST_VARS) {
          const val = (
            bodyStyle?.getPropertyValue(key) ||
            rootStyle.getPropertyValue(key) ||
            ""
          ).trim();
          if (val) host.style.setProperty(key, val);
          else host.style.removeProperty(key);
        }
        const bodyColor = host.style.getPropertyValue("--SmartThemeBodyColor");
        const quoteColor =
          host.style.getPropertyValue("--SmartThemeQuoteColor") || bodyColor;
        const chatColor =
          host.style.getPropertyValue("--SmartThemeChatTintColor") ||
          host.style.getPropertyValue("--SmartThemeBlurTintColor");
        const chatLum = colorLuminance(document, chatColor);
        const bodyLum = colorLuminance(document, bodyColor);
        const accentLum = colorLuminance(document, quoteColor);
        const isDark =
          chatLum !== null ? chatLum < 0.5 : bodyLum !== null && bodyLum > 0.55;
        attr(host, "data-st-mode", isDark ? "dark" : "light");
        const darkCard = bodyLum !== null ? bodyLum > 0.5 : isDark;
        attr(host, "data-card-tone", theme === "card" ? (darkCard ? "dark" : "light") : null);
        host.style.setProperty(
          "--ink-inv",
          accentLum !== null && accentLum > 0.58 ? "#141416" : "#f8f8f6",
        );
        const family = bodyStyle?.fontFamily;
        if (family) host.style.setProperty("--font-ui", family);
      }

      function applyTheme() {
        attr(host, "data-theme", theme === "light" ? null : theme);
        const meta = THEMES.find(([k]) => k === theme) ?? THEMES[0];
        const nextIdx =
          (THEMES.findIndex(([k]) => k === theme) + 1) % THEMES.length;
        const nextMeta = THEMES[nextIdx];
        themeBtn.innerHTML = meta[2];
        attr(themeBtn, "title", `当前：${meta[1]} · 点击切换为${nextMeta[1]}`);
        text(themeCurrent, meta[1]);
        flag(cardPrefs, "hidden", theme !== "card");
        for (const pill of themePills) {
          attr(pill, "aria-pressed", String(pill.dataset.themeOpt === theme));
        }
        syncStThemeVars();
        syncCardArt();
      }
      applyTheme();

      try {
        const view = document.defaultView;
        if (view?.MutationObserver) {
          stObserver = new view.MutationObserver(() => {
            if (!followsStTheme()) return;
            if (stSyncTimer !== null) view.clearTimeout(stSyncTimer);
            stSyncTimer = view.setTimeout(() => {
              stSyncTimer = null;
              syncStThemeVars();
            }, 160);
          });
          stObserver.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ["style", "class"],
          });
          if (document.body) {
            stObserver.observe(document.body, {
              attributes: true,
              attributeFilter: ["class", "style"],
            });
          }
        }
      } catch {}

      function setTheme(next) {
        if (!hasTheme(next)) return;
        theme = next;
        applyTheme();
        writePreference(THEME_KEY, theme);
      }

      function setSearchOpen(openState) {
        searchOpen = openState;
        flag(dockNav, "hidden", searchOpen);
        flag(dockSearchBtn, "hidden", searchOpen);
        flag(dockSearchBar, "hidden", !searchOpen);
        if (searchOpen) {
          if (activeView !== "chats") switchView("chats");
          focus(searchInput);
        } else {
          if (searchQuery) {
            searchQuery = "";
            searchInput.value = "";
            renderCompanions();
          }
        }
      }

      function switchView(view) {
        activeView = view;
        for (const tab of dockTabs) {
          attr(tab, "aria-pressed", String(tab.dataset.view === activeView));
        }
        flag(viewOverview, "hidden", activeView !== "overview");
        flag(viewChats, "hidden", activeView !== "chats");
        flag(viewCalendar, "hidden", activeView !== "calendar");
        scrollBody.scrollTop = 0;
      }

      root.addEventListener(
        "error",
        (event) => {
          const target = event.target;
          if (target?.classList?.contains("avatar-img")) {
            const av = target.closest(".avatar");
            target.remove();
            if (av && !av.querySelector(".avatar-img")) {
              flag(av, "data-collage", false);
              flag(av, "data-fallback", true);
            }
          }
        },
        true,
      );

      function activeSubjectId() {
        return model.scope === "subject"
          ? model.selectedSubjectId
          : model.scope === "current"
            ? model.currentSubject?.id
            : null;
      }

      function renderStories() {
        const sid = activeSubjectId();
        attr(allStoryBtn, "aria-pressed", String(!sid));
        flag(storiesReset, "hidden", !sid);

        const items = Array.isArray(model.storySubjects)
          ? model.storySubjects
          : [];
        const total = model.totalCompanionCount ?? items.length;
        text(storiesCount, total ? `(${total})` : "");
        const nodes = [allStoryBtn];

        for (const item of items) {
          let refs = storyNodes.get(item.id);
          if (!refs) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "story-item";
            btn.dataset.subjectId = item.id;
            btn.innerHTML = `
              <span class="story-ring">
                <span class="avatar" data-fallback><span class="avatar-fallback"></span><span class="avatar-media"></span></span>
                <span class="story-live-dot" hidden></span>
              </span>
              <span class="story-name"></span>
            `;
            refs = {
              btn,
              avatar: btn.querySelector(".avatar"),
              dot: btn.querySelector(".story-live-dot"),
              name: btn.querySelector(".story-name"),
            };
            storyNodes.set(item.id, refs);
          }
          syncAvatar(refs.avatar, item, document);
          text(refs.name, item.name);
          flag(refs.dot, "hidden", !item.isCurrent);
          attr(refs.btn, "aria-pressed", String(sid === item.id));
          attr(refs.btn, "title", item.name);
          nodes.push(refs.btn);
        }

        const cur = Array.from(storiesTrack.children);
        if (cur.length !== nodes.length || cur.some((n, i) => n !== nodes[i])) {
          storiesTrack.replaceChildren(...nodes);
        }
      }

      function renderBanner(anyRecords) {
        const key = Object.hasOwn(STATUS, model.status?.state)
          ? model.status.state
          : "ready";
        const msg =
          typeof model.status?.message === "string" ? model.status.message : "";
        const statusText = `${STATUS[key]}${msg ? `：${msg}` : ""}`;
        if (statusDot.dataset.state !== key) {
          statusDot.innerHTML = key === "ready" ? ICONS.check
            : key === "queued" ? ICONS.clock
              : key === "error" || key === "local" ? ICONS.alert : ICONS.sync;
        }
        attr(statusDot, "data-state", key);
        attr(statusDot, "title", statusText);
        text(statusLive, statusText);
        text(syncCurrent, model.syncState === "saving" ? "上传中…"
          : model.syncState === "error" ? "待重试"
            : model.syncState === "local" ? "仅在本页暂存"
              : model.syncState === "queued" ? "等待批量同步" : "每 15 分钟批量同步");
        attr(syncCurrent, "title", model.syncMessage ?? null);
        syncNow.disabled = !model.canSync || model.syncState === "saving";

        let kind = "";
        let head = "";
        let body = "";
        bannerMode = "";

        if (key === "error") {
          kind = "error";
          head = "统计同步受阻";
          body = msg || "请点击重试或稍后再试。";
          bannerMode = "retry";
        } else if (model.syncState === "local") {
          kind = "info";
          head = "浏览器暂存不可用";
          body = "刷新或关闭前，请打开设置点击「立即同步」。";
        } else if (model.lifetimeState === "error") {
          kind = "error";
          head = "早期月份核对未完成";
          body = "部分历史数据暂未加载完成，可点击重试。";
          bannerMode = "retry-history";
        } else if (key === "loading" && !anyRecords) {
          kind = "info";
          head = "正在同步记录";
          body = msg || "读取完成后将自动展示。";
        } else if (
          !anyRecords &&
          model.lifetimeState === "ready" &&
          !activeSubjectId() &&
          (key === "ready" || key === "saving" || key === "queued")
        ) {
          kind = "info";
          head = "暂无使用足迹";
          body = "开始浏览或对话后，时长与互动记录将自动生成。";
        }

        flag(banner, "hidden", !kind);
        attr(banner, "data-kind", kind || null);
        text(bannerStrong, head);
        text(bannerSpan, body);
        flag(bannerAction, "hidden", !bannerMode);
      }

      function syncRhythmBars(bars, scrubber, peakEl, state) {
        const { hours, peak, available } = state;
        const maxVal = Math.max(0, ...hours);
        text(
          peakEl,
          available && peak !== null ? `峰值 ${fullHour(peak)}` : "暂无峰值",
        );
        if (scrubber.disabled !== !available) scrubber.disabled = !available;
        bars.forEach((bar, i) => {
          const pct = maxVal > 0 ? `${(hours[i] / maxVal) * 100}%` : "0%";
          if (bar.style.getPropertyValue("--level") !== pct) {
            bar.style.setProperty("--level", pct);
          }
          flag(bar, "data-active", hours[i] > 0);
          flag(bar, "data-peak", i === peak && hours[i] > 0);
        });
      }

      function syncRhythmReadout(
        bars,
        scrubber,
        slotEl,
        valEl,
        state,
        inspected,
      ) {
        const { hours, peak, available, emptyLabel } = state;
        const hour = inspected ?? peak;
        const val = hour === null ? 0 : hours[hour];
        const slotStr = hour === null ? "" : fullHour(hour);
        const rangeVal = String(hour ?? 0);
        if (scrubber.value !== rangeVal) scrubber.value = rangeVal;
        attr(
          scrubber,
          "aria-valuetext",
          `${fullHour(hour ?? 0)}，${available ? duration(val) : "暂无统计"}`,
        );
        bars.forEach((bar, i) =>
          flag(bar, "data-selected", available && i === hour),
        );
        text(slotEl, available && slotStr ? `${slotStr} 活跃` : emptyLabel);
        text(valEl, available && slotStr ? duration(val) : "—");
      }

      function renderOverview(periods, lifetime, blocked) {
        const rankPeriod = model.rankPeriod || "month";
        const sid = activeSubjectId();
        const subject = sid ? model.activeSubject : null;

        for (const pill of periodPills) {
          attr(
            pill,
            "aria-pressed",
            String(pill.dataset.period === rankPeriod),
          );
        }

        const horizonMeta =
          HORIZONS.find(([k]) => k === rankPeriod) ?? HORIZONS[2];
        const currentStats =
          rankPeriod === "lifetime" ? lifetime : periods[rankPeriod];
        const statsReady = Boolean(!blocked && currentStats);

        if (subject) {
          flag(heroAvatar, "hidden", false);
          syncAvatar(heroAvatar, subject, document);
          const bgUrl = subject.avatars?.[0];
          heroWash.style.backgroundImage = bgUrl
            ? `url("${bgUrl.replace(/"/g, '\\"')}")`
            : "none";
          const isCur = model.currentSubject?.id === subject.id;
          attr(heroPill, "data-solid", isCur ? "true" : null);
          text(
            heroPillText,
            isCur ? "当前会话" : subject.type === "group" ? "群聊" : "角色",
          );
          flag(heroSubjectName, "hidden", false);
          text(heroSubjectName, subject.name);
          text(heroEyebrow, `${horizonMeta[2]} · 专属视角`);
        } else {
          flag(heroAvatar, "hidden", true);
          flag(heroSubjectName, "hidden", true);
          heroWash.style.backgroundImage = "none";
          const streak = positive(model.streakDays);
          attr(heroPill, "data-solid", streak > 0 ? "true" : null);
          text(
            heroPillText,
            streak > 0 ? `连续活跃 ${streak} 天` : "今日待记录",
          );
          text(heroEyebrow, horizonMeta[2]);
        }

        text(
          heroDuration,
          statsReady ? duration(currentStats.activeMs, true) : "—",
        );
        text(
          heroDays,
          statsReady ? `${positive(currentStats.activeDays)} 天` : "—",
        );
        text(
          heroChats,
          statsReady ? `${positive(currentStats.chatCount)} 次` : "—",
        );
        text(
          heroGen,
          statsReady ? duration(currentStats.generationMs, true) : "—",
        );

        const stamp = dateStamp(model.today);
        if (stamp) {
          text(stampDay, pad(stamp.day));
          text(stampMeta, `${stamp.month}月\u00a0·\u00a0${stamp.weekday}`);
          text(stampSub, `第\u00a0${stamp.weekNum}\u00a0周\u00a0·\u00a0第\u00a0${stamp.dayOfYear}\u00a0天`);
          yearProg.style.width = `${stamp.yearPct}%`;
          monthProg.style.width = `${stamp.monthPct}%`;
        }

        const heroCtx = `${rankPeriod}|${sid || "all"}`;
        if (heroCtx !== lastHeroCtx) heroInspectedHour = null;
        lastHeroCtx = heroCtx;

        const hours =
          statsReady && currentStats.hours
            ? Array.from({ length: 24 }, (_, i) =>
                positive(currentStats.hours[i]),
              )
            : ZERO_HOURS;
        const peak =
          statsReady && peakValid(currentStats.peakHour)
            ? currentStats.peakHour
            : null;
        const hasAnyHour = hours.some((v) => v > 0);

        heroRhythmState = {
          hours,
          peak,
          available: statsReady && hasAnyHour,
          emptyLabel: statsReady
            ? hasAnyHour
              ? "滑动查看分时段活跃"
              : "该周期暂无分时段记录"
            : "正在汇总时段数据…",
        };
        syncRhythmBars(heroBars, heroScrubber, heroPeak, heroRhythmState);
        syncRhythmReadout(
          heroBars,
          heroScrubber,
          heroSlot,
          heroSlotVal,
          heroRhythmState,
          heroInspectedHour,
        );
      }

      function renderCompanions() {
        const list = Array.isArray(model.companions) ? model.companions : [];
        const sid = activeSubjectId();
        const rankPeriod = model.rankPeriod || "month";
        const periodLabel =
          HORIZONS.find(([k]) => k === rankPeriod)?.[1] || "当前周期";

        if (model.overviewBlocked) {
          const failed = rankPeriod === "lifetime"
            ? model.lifetimeState === "error"
            : model.status?.state === "error";
          const msg = failed ? "记录读取未完成，请点击上方重试。" : "正在汇总互动数据…";
          text(ovRankSub, `${periodLabel}${failed ? "读取未完成" : "加载中"}`);
          flag(ovPreviewList, "hidden", true);
          flag(ovPreviewEmpty, "hidden", false);
          text(ovPreviewEmpty, msg);
          flag(chatsList, "hidden", true);
          flag(chatsEmpty, "hidden", false);
          text(chatsEmpty, msg);
          flag(compMoreBtn, "hidden", true);
          text(unassignedNote, "");
          return;
        }

        const totalMs = list.reduce(
          (sum, item) => sum + positive(item.activeMs),
          0,
        );
        const maxMs = Math.max(
          1,
          ...list.map((item) => positive(item.activeMs)),
        );

        text(ovRankSub, `${periodLabel}共 ${list.length} 位`);
        if (!list.length) {
          flag(ovPreviewList, "hidden", true);
          flag(ovPreviewEmpty, "hidden", false);
          text(ovPreviewEmpty, `${periodLabel}暂无角色或群聊互动记录`);
        } else {
          flag(ovPreviewEmpty, "hidden", true);
          flag(ovPreviewList, "hidden", false);
          const topFour = list.slice(0, 4);
          const previewEls = topFour.map((item) => {
            let refs = previewNodes.get(item.id);
            if (!refs) {
              const row = document.createElement("button");
              row.type = "button";
              row.className = "timeline-row";
              row.dataset.subjectId = item.id;
              row.innerHTML = `
                <span class="avatar" data-size="sm" data-shape="sq" data-fallback><span class="avatar-fallback"></span><span class="avatar-media"></span></span>
                <span class="tl-body">
                  <span class="tl-top">
                    <span class="tl-name-wrap">
                      <span class="status-pill" hidden></span>
                      <span class="tl-name"></span>
                    </span>
                    <span class="tl-dur mono"></span>
                  </span>
                  <span class="tl-sub mono"></span>
                </span>
              `;
              refs = {
                row,
                avatar: row.querySelector(".avatar"),
                pill: row.querySelector(".status-pill"),
                name: row.querySelector(".tl-name"),
                dur: row.querySelector(".tl-dur"),
                sub: row.querySelector(".tl-sub"),
              };
              previewNodes.set(item.id, refs);
            }
            syncAvatar(refs.avatar, item, document);
            text(refs.name, item.name);
            const tagLabel = item.isCurrent
              ? "当前"
              : item.type === "group"
                ? "群聊"
                : "";
            flag(refs.pill, "hidden", !tagLabel);
            attr(refs.pill, "data-solid", item.isCurrent ? "true" : null);
            text(refs.pill, tagLabel);
            text(refs.dur, duration(item.activeMs, true));
            const pct =
              totalMs > 0
                ? Math.round((positive(item.activeMs) / totalMs) * 100)
                : 0;
            text(
              refs.sub,
              `占比 ${pct}% · ${positive(item.chatCount)} 次互动 · ${positive(item.chatDays)} 个互动日`,
            );
            attr(refs.row, "aria-pressed", String(sid === item.id));
            return refs.row;
          });
          const curPrev = Array.from(ovPreviewList.children);
          if (
            curPrev.length !== previewEls.length ||
            curPrev.some((n, i) => n !== previewEls[i])
          ) {
            ovPreviewList.replaceChildren(...previewEls);
          }
        }

        const q = searchQuery.trim().toLowerCase();
        const filtered = q
          ? list.filter((item) =>
              String(item.name || "")
                .toLowerCase()
                .includes(q),
            )
          : list;

        if (!filtered.length) {
          flag(chatsList, "hidden", true);
          flag(chatsEmpty, "hidden", false);
          text(
            chatsEmpty,
            q
              ? `未找到包含“${searchQuery.trim()}”的会话对象`
              : `${periodLabel}暂无互动对象`,
          );
          flag(compMoreBtn, "hidden", true);
        } else {
          flag(chatsEmpty, "hidden", true);
          flag(chatsList, "hidden", false);
          const limit = expandCompanions || q ? filtered.length : 12;
          const visible = filtered.slice(0, limit);
          const chatEls = visible.map((item) => {
            const rankIdx = list.indexOf(item) + 1;
            let refs = chatNodes.get(item.id);
            if (!refs) {
              const row = document.createElement("button");
              row.type = "button";
              row.className = "chat-row";
              row.dataset.subjectId = item.id;
              row.innerHTML = `
                <span class="avatar" data-size="md" data-shape="sq" data-fallback><span class="avatar-fallback"></span><span class="avatar-media"></span></span>
                <span class="chat-info">
                  <span class="chat-top">
                    <span class="chat-name-row">
                      <span class="chat-rank mono"></span>
                      <span class="status-pill" hidden></span>
                      <span class="chat-name"></span>
                    </span>
                    <span class="chat-dur mono"></span>
                  </span>
                  <span class="chat-sub-row mono">
                    <span class="chat-counts"></span>
                    <span class="chat-pct"></span>
                  </span>
                  <span class="chat-bar"><span class="chat-fill"></span></span>
                </span>
              `;
              refs = {
                row,
                avatar: row.querySelector(".avatar"),
                rank: row.querySelector(".chat-rank"),
                pill: row.querySelector(".status-pill"),
                name: row.querySelector(".chat-name"),
                dur: row.querySelector(".chat-dur"),
                counts: row.querySelector(".chat-counts"),
                pct: row.querySelector(".chat-pct"),
                fill: row.querySelector(".chat-fill"),
              };
              chatNodes.set(item.id, refs);
            }
            text(refs.rank, pad(rankIdx));
            syncAvatar(refs.avatar, item, document);
            text(refs.name, item.name);
            const tagLabel = item.isCurrent
              ? "当前"
              : item.type === "group"
                ? "群聊"
                : "";
            flag(refs.pill, "hidden", !tagLabel);
            attr(refs.pill, "data-solid", item.isCurrent ? "true" : null);
            text(refs.pill, tagLabel);
            text(refs.dur, duration(item.activeMs, true));
            const pct =
              totalMs > 0
                ? Math.round((positive(item.activeMs) / totalMs) * 100)
                : 0;
            text(
              refs.counts,
              `${positive(item.chatDays)} 个互动日 · ${positive(item.chatCount)} 次互动`,
            );
            text(refs.pct, `${pct}%`);
            const barPct =
              positive(item.activeMs) > 0
                ? Math.max(
                    3,
                    Math.round((positive(item.activeMs) / maxMs) * 100),
                  )
                : 2;
            refs.fill.style.width = `${barPct}%`;
            attr(refs.row, "aria-pressed", String(sid === item.id));
            return refs.row;
          });
          const curChats = Array.from(chatsList.children);
          if (
            curChats.length !== chatEls.length ||
            curChats.some((n, i) => n !== chatEls[i])
          ) {
            chatsList.replaceChildren(...chatEls);
          }
          flag(compMoreBtn, "hidden", Boolean(q) || filtered.length <= 12);
          text(
            compMoreBtn,
            expandCompanions ? "收起列表" : `展开全部 (${filtered.length})`,
          );
        }

        text(
          unassignedNote,
          model.unassignedMs > 0
            ? `未打开会话的界面停留：${duration(model.unassignedMs, true)}`
            : "",
        );
      }

      function dayButton(key) {
        return calDays.find(({ btn }) => !btn.hidden && btn.dataset.day === key)
          ?.btn;
      }

      function setDayTabStop(target) {
        for (const { btn } of calDays) {
          const idx = btn === target ? 0 : -1;
          if (btn.tabIndex !== idx) btn.tabIndex = idx;
        }
      }

      function heatLevel(ms, maxMs) {
        if (!positive(ms) || !positive(maxMs)) return null;
        const r = ms / maxMs;
        if (r >= 0.72) return "4";
        if (r >= 0.42) return "3";
        if (r >= 0.18) return "2";
        return "1";
      }

      function renderCalendar(records, blocked) {
        const active = root.activeElement;
        const hadCalFocus = calGrid.contains(active);
        const sameMonth = renderedMonth === model.month;
        if (!sameMonth) layout = monthLayout(model.month);
        renderedMonth = model.month;
        if (layout) {
          const prevM = layout.number === 1 ? 12 : layout.number - 1;
          const nextM = layout.number === 12 ? 1 : layout.number + 1;
          text(calYearTag, `${layout.year} 年`);
          text(prevMonthBtn, `‹ ${prevM}月`);
          text(monthTitle, `${layout.number} 月`);
          text(nextMonthBtn, `${nextM}月 ›`);
        } else {
          text(calYearTag, "");
          text(prevMonthBtn, "");
          text(monthTitle, "月度日历");
          text(nextMonthBtn, "");
        }

        const sid = activeSubjectId();
        const topMap = !sid && model.calendarTop ? model.calendarTop : {};

        let maxDayMs = 0;
        if (layout && !blocked) {
          for (let d = 1; d <= layout.count; d++) {
            const k = `${model.month}-${pad(d)}`;
            maxDayMs = Math.max(maxDayMs, positive(records[k]?.activeMs));
          }
        }

        let loggedDays = 0;
        let monthTotalMs = 0;
        calDays.forEach(({ btn, num, av, dur }, index) => {
          const visible = Boolean(layout && index < layout.slots);
          flag(btn, "hidden", !visible);
          if (!visible) {
            attr(btn, "data-day", null);
            attr(btn, "data-level", null);
            attr(btn, "aria-current", null);
            attr(btn, "aria-pressed", null);
            return;
          }
          const day = index + 1 - layout.offset;
          const inside = day >= 1 && day <= layout.count;
          const key = inside ? `${model.month}-${pad(day)}` : null;
          const entry = inside ? records[key] : null;
          const logged = hasRecord(entry);
          const activeMs = positive(entry?.activeMs);
          if (logged) loggedDays += 1;
          if (inside) monthTotalMs += activeMs;

          const isToday = inside && key === model.today;
          if (btn.disabled !== !inside) btn.disabled = !inside;
          flag(btn, "data-outside", !inside);
          attr(btn, "data-day", key);
          attr(
            btn,
            "data-level",
            inside && !blocked ? heatLevel(activeMs, maxDayMs) : null,
          );
          attr(btn, "aria-hidden", inside ? null : "true");
          attr(btn, "aria-current", isToday ? "date" : null);
          attr(
            btn,
            "aria-pressed",
            inside ? String(key === model.selectedDay) : null,
          );

          const dateNum = inside
            ? day
            : new Date(layout.first + (day - 1) * DATE_STEP).getUTCDate();
          text(num, String(dateNum));

          const topCompanion = inside && !blocked ? topMap[key] : null;
          if (topCompanion) {
            flag(av, "hidden", false);
            syncAvatar(av, topCompanion, document);
          } else {
            flag(av, "hidden", true);
          }

          const durText =
            inside && !blocked
              ? activeMs
                ? calDuration(activeMs)
                : positive(entry?.generationMs)
                  ? calDuration(entry.generationMs)
                  : entry?.chat
                    ? "对话"
                    : ""
              : "";
          text(dur, durText);

          const hour = peakValid(entry?.peakHour) ? entry.peakHour : null;
          const summary = blocked
            ? "暂无统计"
            : logged
              ? `活跃 ${duration(activeMs)}${topCompanion ? `，主要互动：${topCompanion.name}` : ""}${hour !== null ? `，峰值 ${fullHour(hour)}` : ""}`
              : "无记录";
          attr(
            btn,
            "aria-label",
            inside
              ? `${layout.year}年${layout.number}月${day}日${isToday ? "（今天）" : ""}，${summary}`
              : null,
          );
        });

        const tabStop =
          (sameMonth && hadCalFocus && !active.hidden && !active.disabled
            ? active
            : null) ??
          dayButton(requestedDay) ??
          dayButton(model.selectedDay) ??
          dayButton(model.today) ??
          calDays.find(({ btn }) => !btn.hidden && !btn.disabled)?.btn;
        requestedDay = null;
        setDayTabStop(tabStop);
        if (
          hadCalFocus &&
          (active !== tabStop || root.activeElement !== tabStop)
        ) {
          focus(tabStop ?? goTodayBtn);
        }

        text(calKpiDays, blocked ? "—" : `${loggedDays} 天`);
        text(calKpiTotal, blocked ? "—" : duration(monthTotalMs, true));
        text(
          calKpiAvg,
          blocked
            ? "—"
            : loggedDays > 0
              ? duration(Math.round(monthTotalMs / loggedDays), true)
              : "0s",
        );
        text(
          calSummary,
          blocked
            ? "暂无月历数据"
            : loggedDays
              ? "点击日期查看当日轨迹"
              : "本月暂无活跃记录",
        );
      }

      function renderDayMates(available) {
        const list =
          available && Array.isArray(model.dayCompanions)
            ? model.dayCompanions
            : [];
        if (!list.length) {
          flag(dayMatesWrap, "hidden", true);
          return;
        }
        flag(dayMatesWrap, "hidden", false);
        const sid = activeSubjectId();

        const nodes = list.slice(0, 8).map((item) => {
          let refs = dayMateNodes.get(item.id);
          if (!refs) {
            const row = document.createElement("button");
            row.type = "button";
            row.className = "timeline-row";
            row.dataset.subjectId = item.id;
            row.innerHTML = `
              <span class="avatar" data-size="sm" data-shape="sq" data-fallback><span class="avatar-fallback"></span><span class="avatar-media"></span></span>
              <span class="tl-body">
                <span class="tl-top">
                  <span class="tl-name"></span>
                  <span class="tl-dur mono"></span>
                </span>
                <span class="tl-sub mono"></span>
              </span>
            `;
            refs = {
              row,
              avatar: row.querySelector(".avatar"),
              name: row.querySelector(".tl-name"),
              dur: row.querySelector(".tl-dur"),
              sub: row.querySelector(".tl-sub"),
            };
            dayMateNodes.set(item.id, refs);
          }
          syncAvatar(refs.avatar, item, document);
          text(refs.name, item.name);
          const actMs = positive(item.activeMs);
          text(
            refs.dur,
            actMs ? duration(actMs, true) : duration(item.generationMs, true),
          );
          const parts = [];
          if (item.chatCount) parts.push(`${item.chatCount} 次互动`);
          if (positive(item.generationMs))
            parts.push(`生成 ${duration(item.generationMs, true)}`);
          text(refs.sub, parts.join(" · ") || "有停留记录");
          attr(refs.row, "aria-pressed", String(sid === item.id));
          return refs.row;
        });

        const cur = Array.from(dayMatesList.children);
        if (cur.length !== nodes.length || cur.some((n, i) => n !== nodes[i])) {
          dayMatesList.replaceChildren(...nodes);
        }
      }

      function renderDetail(records, blocked) {
        const date = model.selectedDay;
        const sid = activeSubjectId() || "all";
        const ctxKey = `${date}|${sid}`;
        if (ctxKey !== lastDayCtx) dayInspectedHour = null;
        lastDayCtx = ctxKey;

        const day = Number(date?.slice(-2));
        const thisMonth =
          layout &&
          date?.slice(0, -3) === model.month &&
          day >= 1 &&
          day <= layout.count;
        const available = Boolean(thisMonth && !blocked);
        const entry = available ? records[date] : undefined;
        const hours = entry?.hours
          ? Array.from({ length: 24 }, (_, i) => positive(entry.hours[i]))
          : ZERO_HOURS;
        const peak = peakValid(entry?.peakHour) ? entry.peakHour : null;

        dayRhythmState = {
          hours,
          peak,
          available,
          emptyLabel: available
            ? hasRecord(entry)
              ? "滑动查看具体小时活跃"
              : "当日暂无分时段记录"
            : "请从上方日历选择日期",
        };

        text(
          dayTitle,
          thisMonth ? `${layout.number} 月 ${day} 日` : "单日明细",
        );
        const wk = thisMonth
          ? `周${WEEKDAYS[(layout.offset + day - 1) % 7]}`
          : "";
        const chats = positive(entry?.chatCount);
        text(
          dayWeekday,
          thisMonth
            ? `${date === model.today ? "今天 · " : ""}${wk}${chats ? ` · 互动 ${chats} 次` : entry?.chat ? " · 有对话" : ""}`
            : "",
        );

        const actMs = positive(entry?.activeMs);
        const genMs = positive(entry?.generationMs);
        text(detailActive, available ? duration(actMs, true) : "—");
        text(detailGen, available ? duration(genMs, true) : "—");
        const ratioTotal = actMs + genMs;
        ratioFill.style.width =
          available && ratioTotal > 0
            ? `${Math.max(6, Math.round((actMs / ratioTotal) * 100))}%`
            : "0%";

        if (!available && root.activeElement === dayScrubber) focus(closeBtn);

        syncRhythmBars(dayBars, dayScrubber, dayPeak, dayRhythmState);
        syncRhythmReadout(
          dayBars,
          dayScrubber,
          daySlot,
          daySlotVal,
          dayRhythmState,
          dayInspectedHour,
        );
        renderDayMates(available);
      }

      function update(nextModel) {
        if (destroyed) return;
        model = nextModel ?? {};
        syncCardArt();
        if (followsStTheme()) syncStThemeVars();

        syncAvatar(
          userAvatar,
          model.userProfile || { id: "user", name: "我", avatars: [] },
          document,
        );
        const curName = model.currentSubject?.name;
        const totalMates = model.totalCompanionCount;
        text(
          brandSub,
          curName
            ? `正在与 ${curName} 对话`
            : totalMates != null
              ? `累计记录 ${totalMates} 位互动对象`
              : "活跃与会话互动统计",
        );

        const ms =
          Number.isFinite(model.idleMs) && model.idleMs >= 0
            ? model.idleMs
            : 90_000;
        text(idleCurrent, idleLabel(ms));
        for (const [optMs, btn] of idleButtons) {
          attr(btn, "aria-pressed", String(optMs === ms));
        }

        const unavailable = model.scope === "current" && !model.currentSubject;
        const records = unavailable ? {} : (model.calendar ?? {});
        const periods = unavailable ? {} : (model.periods ?? {});
        const lifetime = unavailable ? null : model.lifetime;

        const anyRecords =
          Object.values(records).some(hasRecord) ||
          Object.values(periods).some(
            (p) =>
              p && (p.activeMs > 0 || p.generationMs > 0 || p.chatDays > 0),
          ) ||
          Boolean(
            lifetime &&
            (lifetime.activeMs || lifetime.generationMs || lifetime.chatDays),
          );
        const overviewBlocked = unavailable || model.overviewBlocked;
        const calendarBlocked = unavailable || model.calendarBlocked;

        renderStories();
        renderBanner(anyRecords);
        renderOverview(periods, lifetime, overviewBlocked);
        renderCompanions();
        renderCalendar(records, calendarBlocked);
        renderDetail(records, calendarBlocked);
      }

      function stepSelectedDay(delta) {
        if (!layout) return;
        const cur = Number(model.selectedDay?.slice(-2)) || 1;
        const next = cur + delta;
        if (next >= 1 && next <= layout.count) {
          const nextKey = `${model.month}-${pad(next)}`;
          requestedDay = nextKey;
          onAction({ type: "day", day: nextKey });
        } else {
          onAction({ type: "month", delta: delta > 0 ? 1 : -1 });
        }
      }

      themeBtn.addEventListener("click", () => {
        const idx = THEMES.findIndex(([k]) => k === theme);
        setTheme(THEMES[(idx + 1) % THEMES.length][0]);
      });

      for (const pill of themePills) {
        pill.addEventListener("click", () => setTheme(pill.dataset.themeOpt));
      }

      prefsToggleBtn.addEventListener("click", () => {
        prefsOpen = !prefsOpen;
        flag(prefsDrawer, "hidden", !prefsOpen);
        attr(prefsToggleBtn, "aria-expanded", String(prefsOpen));
      });

      idlePillsWrap.addEventListener("click", (event) => {
        const btn = event.target.closest(".pref-chip[data-idle-ms]");
        if (!btn) return;
        onAction({ type: "idle", ms: Number(btn.dataset.idleMs) });
      });

      for (const tab of dockTabs) {
        tab.addEventListener("click", () => switchView(tab.dataset.view));
      }

      dockSearchBtn.addEventListener("click", () => setSearchOpen(true));

      searchCloseBtn.addEventListener("click", () => {
        if (searchQuery) {
          searchQuery = "";
          searchInput.value = "";
          renderCompanions();
          focus(searchInput);
        } else {
          setSearchOpen(false);
        }
      });

      goChatsBtn.addEventListener("click", () => switchView("chats"));

      storiesTrack.addEventListener("click", (event) => {
        const allBtn = event.target.closest("[data-story-all]");
        if (allBtn) {
          onAction({ type: "scope", scope: "all" });
          return;
        }
        const item = event.target.closest(".story-item[data-subject-id]");
        if (item) {
          onAction({
            type: "select-subject",
            subjectId: item.dataset.subjectId,
          });
        }
      });

      storiesReset.addEventListener("click", () =>
        onAction({ type: "scope", scope: "all" }),
      );

      bannerAction.addEventListener("click", () => {
        if (bannerMode) onAction({ type: bannerMode });
      });

      for (const pill of periodPills) {
        pill.addEventListener("click", () =>
          onAction({ type: "rank-period", period: pill.dataset.period }),
        );
      }

      searchInput.addEventListener("input", () => {
        searchQuery = searchInput.value;
        if (searchQuery && activeView !== "chats") switchView("chats");
        renderCompanions();
      });

      const onCompanionClick = (event) => {
        const target = event.target.closest("[data-subject-id]");
        if (target) {
          onAction({
            type: "select-subject",
            subjectId: target.dataset.subjectId,
          });
        }
      };
      ovPreviewList.addEventListener("click", onCompanionClick);
      chatsList.addEventListener("click", onCompanionClick);
      dayMatesList.addEventListener("click", onCompanionClick);

      compMoreBtn.addEventListener("click", () => {
        expandCompanions = !expandCompanions;
        renderCompanions();
      });

      pick(".prev-month").addEventListener("click", () =>
        onAction({ type: "month", delta: -1 }),
      );
      pick(".next-month").addEventListener("click", () =>
        onAction({ type: "month", delta: 1 }),
      );
      prevMonthBtn.addEventListener("click", () =>
        onAction({ type: "month", delta: -1 }),
      );
      nextMonthBtn.addEventListener("click", () =>
        onAction({ type: "month", delta: 1 }),
      );
      goTodayBtn.addEventListener("click", () => onAction({ type: "today" }));
      prevDayBtn.addEventListener("click", () => stepSelectedDay(-1));
      nextDayBtn.addEventListener("click", () => stepSelectedDay(1));

      const updateHeroHour = (h) => {
        if (!heroRhythmState.available) return;
        heroInspectedHour = h;
        syncRhythmReadout(
          heroBars,
          heroScrubber,
          heroSlot,
          heroSlotVal,
          heroRhythmState,
          heroInspectedHour,
        );
      };
      heroScrubber.addEventListener("input", () =>
        updateHeroHour(Number(heroScrubber.value)),
      );
      bindHoverScrub(heroBarsWrap, updateHeroHour);

      const updateDayHour = (h) => {
        if (!dayRhythmState.available) return;
        dayInspectedHour = h;
        syncRhythmReadout(
          dayBars,
          dayScrubber,
          daySlot,
          daySlotVal,
          dayRhythmState,
          dayInspectedHour,
        );
      };
      dayScrubber.addEventListener("input", () =>
        updateDayHour(Number(dayScrubber.value)),
      );
      bindHoverScrub(dayBarsWrap, updateDayHour);

      calGrid.addEventListener("focusin", (event) => {
        if (event.target.dataset.day) setDayTabStop(event.target);
      });

      calGrid.addEventListener("click", (event) => {
        const btn = event.target.closest(".cal-day[data-day]");
        if (!btn) return;
        requestedDay = btn.dataset.day;
        setDayTabStop(btn);
        onAction({ type: "day", day: requestedDay });
      });

      calGrid.addEventListener("keydown", (event) => {
        if (
          !layout ||
          !event.target.dataset.day ||
          event.ctrlKey ||
          event.metaKey ||
          event.altKey
        )
          return;
        const index = calDays.findIndex(({ btn }) => btn === event.target);
        let next;
        switch (event.key) {
          case "ArrowLeft":
            next = index - 1;
            break;
          case "ArrowRight":
            next = index + 1;
            break;
          case "ArrowUp":
            next = index - 7;
            break;
          case "ArrowDown":
            next = index + 7;
            break;
          case "Home":
            next = index - (index % 7);
            break;
          case "End":
            next = index + 6 - (index % 7);
            break;
          default:
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        const target =
          calDays[
            Math.max(
              layout.offset,
              Math.min(layout.offset + layout.count - 1, next),
            )
          ].btn;
        target.focus();
      });

      function lockMobilePage() {
        const view = document.defaultView;
        if (!view?.matchMedia?.("(max-width: 540px)").matches) return null;
        const { scrollX, scrollY } = view;
        const styles = [document.documentElement, document.body]
          .filter(Boolean).map((node) => node.style);
        const rules = [
          ["overflow-x", "hidden"], ["overflow-y", "hidden"],
          ["overscroll-behavior-x", "none"], ["overscroll-behavior-y", "none"],
        ];
        const saved = [];
        for (const style of styles) {
          for (const [key, value] of rules) {
            saved.push([style, key, style.getPropertyValue(key), style.getPropertyPriority(key)]);
            style.setProperty(key, value, "important");
          }
        }
        return () => {
          for (const [style, key, value, priority] of saved) {
            if (value) style.setProperty(key, value, priority);
            else style.removeProperty(key);
          }
          if (view.scrollX !== scrollX || view.scrollY !== scrollY)
            view.scrollTo({ left: scrollX, top: scrollY, behavior: "instant" });
        };
      }

      function close() {
        if (!opened) return;
        opened = false;
        backdropDown = false;
        if (dialog.open && typeof dialog.close === "function") dialog.close();
        else dialog.removeAttribute("open");
        host.removeAttribute("data-entrance");
        host.removeAttribute("data-open");
        unlockPage?.();
        unlockPage = null;
        if (returnFocus?.isConnected) focus(returnFocus);
        returnFocus = null;
        onClose();
      }

      closeBtn.addEventListener("click", close);
      dialog.addEventListener("cancel", (event) => {
        event.preventDefault();
        close();
      });
      dialog.addEventListener("pointerdown", (event) => {
        backdropDown = event.target === dialog;
      });
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog && backdropDown) close();
        backdropDown = false;
      });
      dialog.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !event.defaultPrevented) {
          if (searchOpen) {
            event.preventDefault();
            setSearchOpen(false);
            focus(dockSearchBtn);
            return;
          }
          if (prefsOpen) {
            event.preventDefault();
            prefsOpen = false;
            flag(prefsDrawer, "hidden", true);
            attr(prefsToggleBtn, "aria-expanded", "false");
            focus(prefsToggleBtn);
            return;
          }
          event.preventDefault();
          event.stopPropagation();
          close();
          return;
        }
        if (event.key !== "Tab" || event.defaultPrevented) return;
        const tabbable = all("button, input, [tabindex]").filter(
          (node) =>
            !node.disabled && node.tabIndex >= 0 && !node.closest("[hidden]"),
        );
        const end = event.shiftKey ? tabbable[0] : tabbable.at(-1);
        if (end && root.activeElement === end) {
          event.preventDefault();
          (event.shiftKey ? tabbable.at(-1) : tabbable[0]).focus();
        }
      });

      return {
        open(nextModel) {
          if (destroyed) return;
          if (followsStTheme()) syncStThemeVars();
          if (nextModel !== undefined || !renderedMonth)
            update(nextModel ?? model);
          if (opened) return;
          returnFocus = deepestActive(document);
          if (returnFocus?.closest?.("#extensionsMenu"))
            returnFocus = document.getElementById("extensionsMenuButton");
          unlockPage = lockMobilePage();
          if (!host.isConnected)
            (document.body ?? document.documentElement).append(host);
          host.setAttribute("data-open", "");
          opened = true;
          try {
            dialog.showModal();
          } catch {
            dialog.setAttribute("open", "");
          }
          scrollBody.scrollTop = 0;
          focus(closeBtn);
          host.setAttribute("data-entrance", "");
        },
        update,
        destroy() {
          close();
          stObserver?.disconnect();
          stObserver = null;
          if (stSyncTimer !== null)
            document.defaultView?.clearTimeout(stSyncTimer);
          stSyncTimer = null;
          host.remove();
          destroyed = true;
        },
        isOpen: () => opened,
      };
    }

    return createFootprintUI;
  })();

  const HOUR = 3_600_000;
  const DAY = 24 * HOUR;
  const SHANGHAI_OFFSET = 8 * HOUR;

  function copySubject(subject) {
    if (subject === null) return null;
    const { id, name, type } = subject;
    return { id, name, type };
  }

  function checkDuration(ms, name) {
    if (!Number.isFinite(ms) || ms < 0) {
      throw new RangeError(`${name} must be a finite, non-negative duration`);
    }
  }

  function createTracker({
    onRecord,
    makeId,
    now = Date.now,
    idleMs = 90_000,
    maxGapMs = 12_000,
  }) {
    checkDuration(idleMs, "idleMs");
    checkDuration(maxGapMs, "maxGapMs");

    let foreground = false;
    let subject = null;
    let lastTime = null;
    let lastActivity = null;
    let segment = null;

    function startSegment(t) {
      segment = { id: null, start: t, end: t };
    }

    function stop() {
      lastActivity = null;
      segment = null;
    }

    function advance(t, metadataChanged = false) {
      const previous = lastTime;
      lastTime = t;
      if (previous !== null && t < previous) {
        stop();
        return;
      }
      if (segment === null) return;

      const deadline = lastActivity + idleMs;
      const gap = t - previous > maxGapMs;
      const end = Math.min(deadline, gap ? previous + maxGapMs : t);
      let record;
      if (end > segment.end || (metadataChanged && segment.id !== null)) {
        segment.id ??= makeId();
        segment.end = Math.max(segment.end, end);
        record = { ...segment, kind: "active", subject: copySubject(subject) };
      }
      if (gap || t > deadline) stop();
      if (record) onRecord(record);
    }

    return {
      setForeground(value, t = now()) {
        advance(t);
        foreground = value;
        if (!foreground) stop();
      },
      setContext(value, t = now()) {
        const next = copySubject(value);
        if (subject?.id === next?.id) {
          const changed =
            subject?.name !== next?.name || subject?.type !== next?.type;
          subject = next;
          advance(t, changed);
        } else {
          advance(t);
          subject = next;
          if (segment !== null) startSegment(t);
        }
      },
      activity(t = now()) {
        advance(t);
        if (!foreground || idleMs === 0) return;
        lastActivity = t;
        if (segment === null) startSegment(t);
      },
      tick(t = now()) {
        advance(t);
      },
      setIdleMs(ms, t = now()) {
        checkDuration(ms, "idleMs");
        advance(t);
        idleMs = ms;
        if (
          lastActivity !== null &&
          (idleMs === 0 || t > lastActivity + idleMs)
        )
          stop();
      },
    };
  }

  function shanghaiDayStart(ts) {
    return Math.floor((ts + SHANGHAI_OFFSET) / DAY) * DAY - SHANGHAI_OFFSET;
  }

  function dayKey(ts) {
    return new Date(shanghaiDayStart(ts) + SHANGHAI_OFFSET)
      .toISOString()
      .split("T", 1)[0];
  }

  function monthKey(ts) {
    return dayKey(ts).slice(0, -3);
  }

  function parseMonth(key) {
    const match = /^(\d{4}|[+-]\d{6})-(0[1-9]|1[0-2])$/.exec(key);
    if (!match) throw new RangeError("Expected a month key in yyyy-mm format");
    return [Number(match[1]), Number(match[2]) - 1];
  }

  function monthStart(year, month) {
    return new Date(0).setUTCFullYear(year, month, 1) - SHANGHAI_OFFSET;
  }

  function calendarBounds(year, month, months) {
    return {
      start: monthStart(year, month),
      end: monthStart(year, month + months),
    };
  }

  function monthBounds(key) {
    const [year, month] = parseMonth(key);
    return calendarBounds(year, month, 1);
  }

  function shiftMonth(key, delta) {
    if (!Number.isInteger(delta))
      throw new RangeError("Expected an integer month shift");
    const [year, month] = parseMonth(key);
    return monthKey(monthStart(year, month + delta));
  }

  function periodFor(ts, period) {
    const day = shanghaiDayStart(ts);
    const date = new Date(day + SHANGHAI_OFFSET);
    switch (period) {
      case "day":
        return { start: day, end: day + DAY };
      case "week": {
        const start = day - ((date.getUTCDay() + 6) % 7) * DAY;
        return { start, end: start + 7 * DAY };
      }
      case "month":
        return calendarBounds(date.getUTCFullYear(), date.getUTCMonth(), 1);
      case "year":
        return calendarBounds(date.getUTCFullYear(), 0, 12);
      default:
        throw new RangeError(`Unknown period: ${period}`);
    }
  }

  function* union(intervals) {
    if (intervals.length === 0) return;
    intervals.sort((a, b) => a[0] - b[0]);
    let [start, end] = intervals[0];
    for (let i = 1; i < intervals.length; i++) {
      const [nextStart, nextEnd] = intervals[i];
      if (nextStart <= end) {
        end = Math.max(end, nextEnd);
      } else {
        yield [start, end];
        start = nextStart;
        end = nextEnd;
      }
    }
    yield [start, end];
  }

  function calcPeakHour(hours) {
    let peakMs = 0;
    let peak = null;
    for (let h = 0; h < 24; h++) {
      if (hours[h] > peakMs) {
        peakMs = hours[h];
        peak = h;
      }
    }
    return peak;
  }

  function isLoggedDay(day) {
    return Boolean(day && (day.activeMs > 0 || day.generationMs > 0 || day.chat));
  }

  function summarize(records, { start, end, subjectId = null }) {
    const result = {
      activeMs: 0,
      generationMs: 0,
      activeDays: 0,
      chatDays: 0,
      chatCount: 0,
      hours: Array(24).fill(0),
      peakHour: null,
      days: {},
    };
    if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end)
      return result;

    function getDay(ts) {
      const key = dayKey(ts);
      return (result.days[key] ??= {
        activeMs: 0,
        generationMs: 0,
        chat: false,
        chatCount: 0,
        hours: Array(24).fill(0),
        peakHour: null,
      });
    }

    const spans = { active: [], generation: [] };
    const legacyDays = new Map();
    for (const record of records) {
      if (subjectId !== null && record.subject?.id !== subjectId) continue;
      if (isLegacyDay(record)) {
        if (record.start >= start && record.start < end) {
          const ms = record.end - record.start;
          legacyDays.set(
            record.start,
            Math.max(legacyDays.get(record.start) ?? 0, ms),
          );
        }
      } else if (record.kind === "chat") {
        if (record.start >= start && record.start < end) {
          const day = getDay(record.start);
          if (!day.chat) result.chatDays++;
          day.chat = true;
          day.chatCount++;
          result.chatCount++;
        }
      } else if (record.kind === "active" || record.kind === "generation") {
        const from = Math.max(start, record.start);
        const to = Math.min(end, record.end);
        if (from < to) spans[record.kind].push([from, to]);
      }
    }

    for (const kind of ["active", "generation"]) {
      const field = `${kind}Ms`;
      for (const [from, to] of union(spans[kind])) {
        result[field] += to - from;
        for (let at = from; at < to; ) {
          const midnight = shanghaiDayStart(at);
          const until = Math.min(to, midnight + DAY);
          const day = getDay(midnight);
          day[field] += until - at;
          if (kind === "active") {
            let hour = Math.floor((at - midnight) / HOUR);
            for (let cursor = at; cursor < until; hour++) {
              const hourEnd = Math.min(until, midnight + (hour + 1) * HOUR);
              const slice = hourEnd - cursor;
              day.hours[hour] += slice;
              result.hours[hour] += slice;
              cursor = hourEnd;
            }
          }
          at = until;
        }
      }
    }

    for (const [at, ms] of legacyDays) {
      const day = getDay(at);
      const extra = ms - day.activeMs;
      if (extra <= 0) continue;
      day.activeMs = ms;
      day.legacyRemainderMs = extra;
      result.activeMs += extra;
    }

    result.peakHour = calcPeakHour(result.hours);
    for (const day of Object.values(result.days)) {
      day.peakHour = calcPeakHour(day.hours);
      if (isLoggedDay(day)) result.activeDays++;
    }
    return result;
  }

  function summarizeSubjects(records, { start, end }, overallDays) {
    const subjects = {};
    const unassignedDays = {};
    let unassignedActiveMs = 0;
    if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end) {
      return { subjects, unassignedDays, unassignedActiveMs };
    }

    const bySub = new Map();
    const unassignedSpans = [];

    for (const record of records) {
      if (isLegacyDay(record)) continue;
      const sid = record.subject?.id ?? null;
      if (!sid) {
        if (record.kind === "active") {
          const from = Math.max(start, record.start);
          const to = Math.min(end, record.end);
          if (from < to) unassignedSpans.push([from, to]);
        }
        continue;
      }

      let bucket = bySub.get(sid);
      if (!bucket) {
        bucket = {
          id: sid,
          name: record.subject.name || "未命名会话",
          type: record.subject.type || "character",
          latestTs: -Infinity,
          active: [],
          generation: [],
          chats: [],
        };
        bySub.set(sid, bucket);
      }
      const recTs = record.end ?? record.start;
      if (recTs >= bucket.latestTs && record.subject.name) {
        bucket.name = record.subject.name;
        bucket.type = record.subject.type || bucket.type;
        bucket.latestTs = recTs;
      }

      if (record.kind === "chat") {
        if (record.start >= start && record.start < end)
          bucket.chats.push(record.start);
      } else if (record.kind === "active" || record.kind === "generation") {
        const from = Math.max(start, record.start);
        const to = Math.min(end, record.end);
        if (from < to) bucket[record.kind].push([from, to]);
      }
    }

    for (const [from, to] of union(unassignedSpans)) {
      unassignedActiveMs += to - from;
      for (let at = from; at < to; ) {
        const midnight = shanghaiDayStart(at);
        const until = Math.min(to, midnight + DAY);
        const dk = dayKey(midnight);
        unassignedDays[dk] = (unassignedDays[dk] ?? 0) + (until - at);
        at = until;
      }
    }

    for (const [dk, day] of Object.entries(overallDays)) {
      if (!day.legacyRemainderMs) continue;
      unassignedDays[dk] = (unassignedDays[dk] ?? 0) + day.legacyRemainderMs;
      unassignedActiveMs += day.legacyRemainderMs;
    }

    for (const [sid, b] of bySub) {
      const entry = {
        id: sid,
        name: b.name,
        type: b.type,
        latestTs: b.latestTs,
        activeMs: 0,
        generationMs: 0,
        chatDays: 0,
        chatCount: 0,
        days: {},
      };
      const getDay = (dk) =>
        (entry.days[dk] ??= {
          activeMs: 0,
          generationMs: 0,
          chat: false,
          chatCount: 0,
        });

      for (const ts of b.chats) {
        const d = getDay(dayKey(ts));
        if (!d.chat) entry.chatDays++;
        d.chat = true;
        d.chatCount++;
        entry.chatCount++;
      }

      for (const kind of ["active", "generation"]) {
        const field = `${kind}Ms`;
        for (const [from, to] of union(b[kind])) {
          entry[field] += to - from;
          for (let at = from; at < to; ) {
            const midnight = shanghaiDayStart(at);
            const until = Math.min(to, midnight + DAY);
            getDay(dayKey(midnight))[field] += until - at;
            at = until;
          }
        }
      }

      if (entry.activeMs > 0 || entry.generationMs > 0 || entry.chatDays > 0) {
        subjects[sid] = entry;
      }
    }

    return { subjects, unassignedDays, unassignedActiveMs };
  }

  const ACCEPTED = {
    send: new Set(["normal", "regenerate", "continue"]),
    regenerate: new Set(["normal", "regenerate"]),
    swipe: new Set(["swipe", "regenerate"]),
    continue: new Set(["continue"]),
    impersonate: new Set(["impersonate"]),
  };
  const INTENT_TIMEOUT = 20_000;
  const MESSAGE_TIMEOUT = 90_000;
  const MAX_GENERATION = 6 * 60 * 60 * 1000;

  function subjectFromContext(context) {
    if (!context) return null;
    if (context.groupId != null && context.groupId !== "") {
      const id = String(context.groupId);
      const group = context.groups?.find((g) => String(g.id) === id);
      return { id: `group:${id}`, name: group?.name || "群聊", type: "group" };
    }
    const character = context.characters?.[context.characterId];
    return character?.avatar
      ? {
          id: `character:${character.avatar}`,
          name: character.name || "未命名角色",
          type: "character",
        }
      : null;
  }

  function cardArtworkFor(subject) {
    const prefix = "character:";
    if (!subject?.id?.startsWith(prefix)) return null;
    const file = subject.id.slice(prefix.length);
    return file ? `/characters/${encodeURIComponent(file)}` : null;
  }

  function resolveUserProfile(context, doc, helper) {
    let name = context?.name1 || "我";
    let src;
    try {
      name = helper?.getCurrentPersonaName?.() || name;
      const avatarId = helper?.getCurrentPersonaId?.();
      // Resolve the current selection independently of the persona list and chat DOM.
      if (avatarId) {
        src = context?.getThumbnailUrl?.("persona", avatarId)
          || `/User%20Avatars/${encodeURIComponent(avatarId)}`;
      } else {
        src = helper?.getPersonaAvatarPath?.("current");
      }
    } catch {
      // Older or partially loaded helper versions can still use the rendered avatar.
    }
    if (!src) {
      const selected = doc?.querySelector?.(
        "#user_avatar_block .avatar-container.selected .avatar img, #user_avatar_block .avatar.selected img",
      );
      src = selected?.getAttribute?.("src") || doc?.querySelector?.(
        '.mes[is_user="true"]:not([force_avatar="true"]) .avatar img',
      )?.getAttribute?.("src");
    }
    return { id: "user:self", name, avatars: src ? [src] : [] };
  }

  function resolveSubjectVisual(id, fallbackName, fallbackType, context) {
    let name = fallbackName || "未命名会话";
    let type =
      fallbackType || (id?.startsWith("group:") ? "group" : "character");
    const avatars = [];
    const thumb =
      typeof context?.getThumbnailUrl === "function"
        ? (file) => context.getThumbnailUrl("avatar", file)
        : (file) => `/characters/${encodeURIComponent(file)}`;

    if (id?.startsWith("character:")) {
      type = "character";
      const avatarFile = id.slice("character:".length);
      const found = context?.characters?.find((c) => c?.avatar === avatarFile);
      if (found?.name) name = found.name;
      if (avatarFile) avatars.push(thumb(avatarFile));
    } else if (id?.startsWith("group:")) {
      type = "group";
      const gid = id.slice("group:".length);
      const group = context?.groups?.find((g) => String(g?.id) === gid);
      if (group?.name) name = group.name;
      if (
        group?.avatar_url &&
        !String(group.avatar_url).includes("img/five.png")
      ) {
        avatars.push(group.avatar_url);
      } else if (Array.isArray(group?.members)) {
        for (const mem of group.members) {
          if (avatars.length >= 4) break;
          if (mem) avatars.push(thumb(mem));
        }
      }
    }
    return { id, name, type, avatars };
  }

  function intentFromInput(event, context) {
    if (!event.isTrusted) return null;
    const target = event.target;
    if (event.type === "click") {
      if (target?.closest?.("#send_but")) return "send";
      if (target?.closest?.("#option_regenerate")) return "regenerate";
      if (target?.closest?.(".last_mes .swipe_right")) return "swipe";
      if (target?.closest?.("#option_continue, #mes_continue"))
        return "continue";
      if (target?.closest?.("#option_impersonate, #mes_impersonate"))
        return "impersonate";
    }
    if (
      event.type === "keydown" &&
      !event.repeat &&
      !event.isComposing &&
      event.keyCode !== 229
    ) {
      if (
        event.key === "Enter" &&
        !event.shiftKey &&
        target?.matches?.("#send_textarea")
      ) {
        return context?.shouldSendOnEnter?.() ? "send" : null;
      }
      if (
        ["Enter", " "].includes(event.key) &&
        target?.matches?.(
          "#send_but, #option_regenerate, .last_mes .swipe_right, #option_continue, #mes_continue, #option_impersonate, #mes_impersonate",
        )
      ) {
        return intentFromInput(
          { type: "click", target, isTrusted: true },
          context,
        );
      }
    }
    return null;
  }

  function createConversationTracker({ onRecord, makeId, now = Date.now }) {
    let intent = null;
    let pendingGeneration = null;
    let running = null;
    let groupIntent = null;
    let groupId = null;

    function chat(subject, time) {
      onRecord({ id: makeId(), kind: "chat", start: time, end: time, subject });
    }

    function complete(time = now()) {
      if (!running) return;
      const { subject, start } = running;
      running = null;
      if (time > start && time - start <= MAX_GENERATION) {
        onRecord({
          id: makeId(),
          kind: "generation",
          start,
          end: time,
          subject,
        });
      }
    }

    function sameSubject(expected, actual) {
      return expected?.id === actual?.id;
    }

    return {
      markIntent(kind, subject, time = now()) {
        if (!ACCEPTED[kind]) return;
        intent = {
          kind,
          subject,
          time,
          usedGeneration: false,
          claimedMessage: false,
          chatRecorded: false,
        };
      },
      messageSent(message, subject, time = now()) {
        if (
          !intent ||
          intent.kind !== "send" ||
          time < intent.time ||
          time - intent.time > MESSAGE_TIMEOUT ||
          !message?.is_user ||
          message.is_system ||
          intent.chatRecorded ||
          (!sameSubject(intent.subject, subject) && intent.subject !== null) ||
          (!intent.claimedMessage && time - intent.time > INTENT_TIMEOUT)
        )
          return;
        intent.chatRecorded = true;
        chat(subject ?? intent.subject, time);
      },
      started(type, options, dryRun, subject, time = now()) {
        if (dryRun) return;
        pendingGeneration = null;
        const isGroupChain =
          groupIntent &&
          sameSubject(groupIntent.subject, subject) &&
          time >= groupIntent.time &&
          time - groupIntent.time <= MAX_GENERATION;
        const isGroupContinuation = isGroupChain && type === "continue";
        const candidate = isGroupChain ? groupIntent : intent;
        if (
          !candidate ||
          options?.automatic_trigger ||
          options?.quiet_prompt ||
          options?.quietImage ||
          (!ACCEPTED[candidate.kind]?.has(type) && !isGroupContinuation) ||
          (!sameSubject(candidate.subject, subject) &&
            candidate.subject !== null)
        )
          return;
        if (
          !isGroupChain &&
          (candidate.usedGeneration ||
            time < candidate.time ||
            time - candidate.time > INTENT_TIMEOUT)
        )
          return;
        candidate.claimedMessage = candidate.kind === "send";
        candidate.usedGeneration = true;
        pendingGeneration = {
          candidate,
          subject: candidate.subject ?? subject,
          time,
          type,
        };
      },
      afterData(dryRun, time = now()) {
        if (dryRun || !pendingGeneration) return;
        const { candidate, subject, time: startedAt, type } = pendingGeneration;
        pendingGeneration = null;
        if (time < startedAt || time - startedAt > MESSAGE_TIMEOUT) return;
        running = { start: time, subject };
        if (
          (["regenerate", "swipe", "continue"].includes(candidate.kind) ||
            (candidate.kind === "send" && type === "continue")) &&
          !candidate.chatRecorded
        ) {
          candidate.chatRecorded = true;
          chat(subject, time);
        }
      },
      groupStarted(id, type, time = now()) {
        if (
          !intent ||
          intent.subject?.id !== `group:${String(id)}` ||
          time < intent.time ||
          time - intent.time > INTENT_TIMEOUT ||
          !ACCEPTED[intent.kind]?.has(type)
        )
          return;
        groupId = String(id);
        groupIntent = intent;
      },
      groupFinished(id, time = now()) {
        if (!groupIntent || groupId !== String(id)) return;
        complete(time);
        groupId = null;
        groupIntent = null;
        pendingGeneration = null;
      },
      ended(time = now()) {
        complete(time);
      },
      stopped(time = now()) {
        pendingGeneration = null;
        complete(time);
      },
    };
  }

  const FIRST_MONTH = "2000-01";

  function historyMonths(year) {
    const keys = [];
    for (let key = FIRST_MONTH; key < `${year}-01`; key = shiftMonth(key, 1))
      keys.push(key);
    return keys;
  }

  function dashboardMonths(at, displayMonth) {
    const week = periodFor(at, "week");
    const current = monthKey(at);
    const keys = new Set([
      displayMonth,
      current,
      monthKey(week.start),
      monthKey(week.end - 1),
    ]);
    for (
      let key = `${current.slice(0, 4)}-01`;
      key < current;
      key = shiftMonth(key, 1)
    )
      keys.add(key);
    return [...keys];
  }

  const PERIODS = ["day", "week", "month", "year"];
  const EMPTY_DAYS = Object.freeze({});
  const totals = () => ({
    activeMs: 0,
    generationMs: 0,
    activeDays: 0,
    chatDays: 0,
    chatCount: 0,
    hours: Array(24).fill(0),
    peakHour: null,
  });
  const EMPTY_SUMMARY = Object.freeze({
    activeMs: 0,
    generationMs: 0,
    activeDays: 0,
    chatDays: 0,
    chatCount: 0,
    hours: Object.freeze(Array(24).fill(0)),
    peakHour: null,
    days: EMPTY_DAYS,
  });
  const EMPTY_BY_SUBJECT = Object.freeze({
    subjects: EMPTY_DAYS,
    unassignedDays: EMPTY_DAYS,
    unassignedActiveMs: 0,
  });

  function createDashboardData(summarizeMonth = summarize) {
    const months = new Map();
    function getMonth(key) {
      if (!months.has(key)) {
        months.set(key, {
          bounds: monthBounds(key),
          disk: new Map(),
          local: new Map(),
          summaries: new Map(),
          bySubject: null,
        });
      }
      return months.get(key);
    }

    function remember(record) {
      let changed = false;
      const last = record.kind === "chat" ? record.start : record.end - 1;
      const endKey = monthKey(last);
      for (
        let key = monthKey(record.start);
        key <= endKey;
        key = shiftMonth(key, 1)
      ) {
        const entry = getMonth(key);
        const start = Math.max(record.start, entry.bounds.start);
        const end = Math.min(record.end, entry.bounds.end);
        const previous = entry.local.get(record.id) ?? entry.disk.get(record.id);
        if (
          previous &&
          (previous.end > end ||
            (previous.end === end && sameSubject(previous.subject, record.subject)))
        ) continue;
        entry.local.set(record.id, { ...record, start, end });
        entry.summaries.clear();
        entry.bySubject = null;
        changed = true;
      }
      return changed;
    }

    function replaceMonth(key, records) {
      const entry = getMonth(key);
      entry.disk = new Map(records.map((record) => [record.id, record]));
      for (const { id, start, end, subject } of records) {
        const local = entry.local.get(id);
        if (
          local &&
          start <= local.start &&
          end >= local.end &&
          subject?.id === local.subject?.id
        )
          entry.local.delete(id);
      }
      entry.summaries.clear();
      entry.bySubject = null;
    }

    function monthRecords(entry) {
      if (!entry.local.size) return [...entry.disk.values()];
      const merged = new Map(entry.disk);
      for (const record of entry.local.values()) {
        const saved = merged.get(record.id);
        if (!saved || saved.end <= record.end) merged.set(record.id, record);
      }
      return [...merged.values()];
    }

    function monthSummary(key, subjectId) {
      const entry = months.get(key);
      if (!entry) return EMPTY_SUMMARY;
      if (entry.summaries.has(subjectId)) return entry.summaries.get(subjectId);
      const records = monthRecords(entry);
      const summary = summarizeMonth(records, { ...entry.bounds, subjectId });
      if (subjectId !== null) {
        for (const k of entry.summaries.keys()) {
          if (k !== null) entry.summaries.delete(k);
        }
      }
      entry.summaries.set(subjectId, summary);
      return summary;
    }

    function monthSubjects(key) {
      const entry = months.get(key);
      if (!entry) return EMPTY_BY_SUBJECT;
      if (!entry.bySubject) {
        const records = monthRecords(entry);
        const overallDays = records.some(isLegacyDay)
          ? monthSummary(key, null).days
          : EMPTY_DAYS;
        entry.bySubject = summarizeSubjects(records, entry.bounds, overallDays);
      }
      return entry.bySubject;
    }

    function computeStreak(at) {
      const activeDaySet = new Set();
      const curMonth = monthKey(at);
      for (const key of months.keys()) {
        if (key > curMonth) continue;
        const { days } = monthSummary(key, null);
        for (const [dk, rec] of Object.entries(days)) {
          if (isLoggedDay(rec)) activeDaySet.add(dk);
        }
      }
      let cursor = shanghaiDayStart(at);
      if (!activeDaySet.has(dayKey(cursor))) {
        cursor -= DAY;
      }
      let streak = 0;
      while (activeDaySet.has(dayKey(cursor))) {
        streak += 1;
        cursor -= DAY;
      }
      return streak;
    }

    function buildStats(at, displayMonth, subjectId, includeLifetime) {
      const ranges = PERIODS.map((key) => {
        const { start, end } = periodFor(at, key);
        return {
          key,
          first: dayKey(start),
          last: dayKey(end - 1),
          result: { ...totals(), days: {} },
        };
      });
      let calendar = EMPTY_DAYS;
      const relevant = dashboardMonths(at, displayMonth);

      for (const month of relevant) {
        const { days } = monthSummary(month, subjectId);
        if (month === displayMonth) calendar = days;
        for (const [day, record] of Object.entries(days)) {
          for (const range of ranges) {
            if (day < range.first || day > range.last) continue;
            range.result.activeMs += record.activeMs;
            range.result.generationMs += record.generationMs;
            range.result.activeDays += Number(isLoggedDay(record));
            range.result.chatDays += Number(record.chat);
            range.result.chatCount += record.chatCount;
            for (let h = 0; h < 24; h++) {
              range.result.hours[h] += record.hours[h];
            }
            range.result.days[day] = record;
          }
        }
      }
      for (const range of ranges) {
        range.result.peakHour = calcPeakHour(range.result.hours);
      }

      const current = monthKey(at);
      let lifetime = null;
      if (includeLifetime) {
        lifetime = totals();
        for (const key of months.keys()) {
          if (key > current) continue;
          const summary = monthSummary(key, subjectId);
          lifetime.activeMs += summary.activeMs;
          lifetime.generationMs += summary.generationMs;
          lifetime.activeDays += summary.activeDays;
          lifetime.chatDays += summary.chatDays;
          lifetime.chatCount += summary.chatCount;
          for (let h = 0; h < 24; h++) {
            lifetime.hours[h] += summary.hours[h];
          }
        }
        lifetime.peakHour = calcPeakHour(lifetime.hours);
      }
      const periods = Object.fromEntries(ranges.map(({ key, result }) => [key, result]));
      return { ranges, relevant, current, periods, calendar, lifetime };
    }

    function build(
      at,
      displayMonth,
      selectedDayKey,
      subjectId = null,
      rankPeriod = "month",
      includeLifetime = true,
    ) {
      const { ranges, relevant, current, periods, calendar, lifetime } =
        buildStats(at, displayMonth, subjectId, includeLifetime);
      const allCompanionIds = new Set();
      if (includeLifetime) {
        for (const key of months.keys()) {
          if (key > current) continue;
          for (const id of Object.keys(monthSubjects(key).subjects))
            allCompanionIds.add(id);
        }
      }

      const rankAgg = new Map();
      let unassignedMs = 0;

      function ensureRankItem(sub) {
        let item = rankAgg.get(sub.id);
        if (!item) {
          item = {
            id: sub.id,
            name: sub.name,
            type: sub.type,
            latestTs: sub.latestTs,
            activeMs: 0,
            generationMs: 0,
            chatDays: 0,
            chatCount: 0,
          };
          rankAgg.set(sub.id, item);
        } else if (sub.latestTs >= item.latestTs && sub.name) {
          item.name = sub.name;
          item.type = sub.type;
          item.latestTs = sub.latestTs;
        }
        return item;
      }

      if (rankPeriod === "lifetime") {
        if (includeLifetime) {
          for (const key of months.keys()) {
            if (key > current) continue;
            const { subjects, unassignedActiveMs } = monthSubjects(key);
            unassignedMs += unassignedActiveMs;
            for (const sub of Object.values(subjects)) {
              const item = ensureRankItem(sub);
              item.activeMs += sub.activeMs;
              item.generationMs += sub.generationMs;
              item.chatDays += sub.chatDays;
              item.chatCount += sub.chatCount;
            }
          }
        }
      } else {
        const rangeObj = ranges.find((r) => r.key === rankPeriod) ?? ranges[2];
        for (const month of relevant) {
          if (
            month < rangeObj.first.slice(0, 7) ||
            month > rangeObj.last.slice(0, 7)
          )
            continue;
          const { subjects, unassignedDays } = monthSubjects(month);
          for (const [dk, ms] of Object.entries(unassignedDays)) {
            if (dk >= rangeObj.first && dk <= rangeObj.last) unassignedMs += ms;
          }
          for (const sub of Object.values(subjects)) {
            let act = 0;
            let gen = 0;
            let cDays = 0;
            let cCount = 0;
            for (const [dk, dRec] of Object.entries(sub.days)) {
              if (dk < rangeObj.first || dk > rangeObj.last) continue;
              act += dRec.activeMs;
              gen += dRec.generationMs;
              if (dRec.chat) cDays += 1;
              cCount += dRec.chatCount;
            }
            if (act > 0 || gen > 0 || cDays > 0) {
              const item = ensureRankItem(sub);
              item.activeMs += act;
              item.generationMs += gen;
              item.chatDays += cDays;
              item.chatCount += cCount;
            }
          }
        }
      }

      const companions = [...rankAgg.values()].sort(
        (a, b) =>
          b.activeMs - a.activeMs ||
          b.chatCount - a.chatCount ||
          b.chatDays - a.chatDays ||
          b.generationMs - a.generationMs,
      );

      const calendarTop = {};
      const dayCompanions = [];
      const { subjects: dispSubjects } = monthSubjects(displayMonth);
      for (const sub of Object.values(dispSubjects)) {
        for (const [dk, dRec] of Object.entries(sub.days)) {
          if (dRec.activeMs <= 0 && dRec.generationMs <= 0 && !dRec.chat)
            continue;
          const prev = calendarTop[dk];
          if (
            !prev ||
            dRec.activeMs > prev.activeMs ||
            (dRec.activeMs === prev.activeMs && dRec.chatCount > prev.chatCount)
          ) {
            calendarTop[dk] = {
              id: sub.id,
              name: sub.name,
              type: sub.type,
              activeMs: dRec.activeMs,
              chatCount: dRec.chatCount,
            };
          }
        }
        if (selectedDayKey && selectedDayKey.slice(0, 7) === displayMonth) {
          const dRec = sub.days[selectedDayKey];
          if (
            dRec &&
            (dRec.activeMs > 0 || dRec.generationMs > 0 || dRec.chat)
          ) {
            dayCompanions.push({
              id: sub.id,
              name: sub.name,
              type: sub.type,
              activeMs: dRec.activeMs,
              generationMs: dRec.generationMs,
              chat: dRec.chat,
              chatCount: dRec.chatCount,
            });
          }
        }
      }
      dayCompanions.sort(
        (a, b) =>
          b.activeMs - a.activeMs ||
          b.chatCount - a.chatCount ||
          b.generationMs - a.generationMs,
      );

      const knownSubjects = new Map();
      for (const key of months.keys()) {
        const subMap = monthSubjects(key).subjects;
        for (const sub of Object.values(subMap)) {
          const prev = knownSubjects.get(sub.id);
          if (!prev) {
            knownSubjects.set(sub.id, {
              id: sub.id,
              name: sub.name,
              type: sub.type,
              latestTs: sub.latestTs,
              totalActiveMs: sub.activeMs,
            });
          } else {
            prev.totalActiveMs += sub.activeMs;
            if (sub.latestTs >= prev.latestTs && sub.name) {
              prev.name = sub.name;
              prev.type = sub.type;
              prev.latestTs = sub.latestTs;
            }
          }
        }
      }

      return {
        periods,
        calendar,
        calendarTop,
        lifetime,
        companions,
        unassignedMs,
        dayCompanions,
        streakDays: computeStreak(at),
        totalCompanionCount: includeLifetime ? allCompanionIds.size : null,
        knownSubjects,
      };
    }

    function day(date) {
      return monthSummary(date.slice(0, 7), null).days[date];
    }

    return { remember, replaceMonth, build, buildStats, day };
  }

  const VERSION = 1;
  const PREFIX = `st-usage-footprint-v${VERSION}`;
  const KINDS = new Set(["active", "generation", "chat"]);
  const LEGACY_KEY = "st_usage_tracker_local";
  const LEGACY_DAY_PREFIX = "legacy-tracker-day:";

  function isLegacyDay(record) {
    return record.kind === "active" && record.id.startsWith(LEGACY_DAY_PREFIX);
  }

  function readLegacyDays(snapshots, at) {
    const latest = dayKey(at + DAY);
    const daily = new Map();
    for (const snapshot of snapshots) {
      if (!isObject(snapshot)) continue;
      for (const [key, ms] of Object.entries(snapshot)) {
        if (
          !/^\d{4}-\d{2}-\d{2}$/.test(key) ||
          key.slice(0, 7) < FIRST_MONTH ||
          key > latest ||
          !Number.isSafeInteger(ms) ||
          ms <= 0
        ) continue;
        const start = Date.parse(`${key}T00:00:00+08:00`);
        if (!Number.isFinite(start) || dayKey(start) !== key) continue;
        upsert(daily, {
          id: `${LEGACY_DAY_PREFIX}${key}`,
          kind: "active",
          start,
          end: start + Math.min(ms, DAY),
          subject: null,
        });
      }
    }
    return [...daily.values()];
  }

  function combineLegacyDays(settings, local) {
    const days = new Map(settings.map((record) => [record.id, record]));
    for (const record of local) upsert(days, record);
    return days.values();
  }

  function validateMonth(key) {
    if (
      typeof key !== "string" ||
      key.length !== 7 ||
      !/^\d{4}-(0[1-9]|1[0-2])$/.test(key)
    ) {
      throw new TypeError("Invalid usage month (expected YYYY-MM)");
    }
    return key;
  }

  function filename(key) {
    return `${PREFIX}-${validateMonth(key)}.json`;
  }

  function isObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  function isId(value) {
    return typeof value === "string" && value.length > 0;
  }

  function isTimestamp(value) {
    return Number.isSafeInteger(value) && Math.abs(value) <= 8.64e15;
  }

  function copyRecord(record) {
    if (!isObject(record))
      throw new TypeError("Expected a usage record object");
    const { id, kind, start, end, subject } = record;
    if (
      !isId(id) ||
      !KINDS.has(kind) ||
      !isTimestamp(start) ||
      !isTimestamp(end) ||
      (kind === "chat" ? start !== end : start >= end)
    ) {
      throw new TypeError("Invalid usage record id, kind, or time range");
    }
    if (
      subject !== null &&
      (!isObject(subject) ||
        !isId(subject.id) ||
        typeof subject.name !== "string" ||
        !isId(subject.type))
    ) {
      throw new TypeError("Invalid usage record subject");
    }
    if (
      isLegacyDay(record) &&
      (subject !== null ||
        start !== shanghaiDayStart(start) ||
        end - start > DAY ||
        id !== `${LEGACY_DAY_PREFIX}${dayKey(start)}`)
    ) throw new TypeError("Invalid legacy usage day");
    return {
      id,
      kind,
      start,
      end,
      subject:
        subject === null
          ? null
          : {
              id: subject.id,
              name: subject.name,
              type: subject.type,
            },
    };
  }

  function sameSubject(a, b) {
    return (
      a === b ||
      (a !== null &&
        b !== null &&
        a.id === b.id &&
        a.name === b.name &&
        a.type === b.type)
    );
  }

  function upsert(byId, record) {
    const previous = byId.get(record.id);
    if (previous) {
      if (previous.kind !== record.kind || previous.start !== record.start) {
        throw new TypeError(
          `Conflicting usage checkpoints for id ${record.id}`,
        );
      }
      if (
        previous.end > record.end ||
        (previous.end === record.end &&
          sameSubject(previous.subject, record.subject))
      ) {
        return false;
      }
    }
    byId.set(record.id, record);
    return true;
  }

  function partition(records) {
    if (!Array.isArray(records))
      throw new TypeError("Expected an array of usage records");
    const months = new Map();
    function add(key, record) {
      if (!months.has(key)) months.set(key, new Map());
      upsert(months.get(key), record);
    }

    for (const input of records) {
      const record = copyRecord(input);
      if (record.kind === "chat") {
        add(validateMonth(monthKey(record.start)), record);
        continue;
      }
      validateMonth(monthKey(record.end - 1));
      for (let start = record.start; start < record.end; ) {
        const key = validateMonth(monthKey(start));
        const { end: monthEnd } = monthBounds(key);
        const end = Math.min(record.end, monthEnd);
        if (!(end > start))
          throw new RangeError(`Invalid bounds for usage month ${key}`);
        add(key, { ...record, start, end });
        start = end;
      }
    }
    return months;
  }

  function decodeMonth(data, key) {
    if (
      !isObject(data) ||
      data.version !== VERSION ||
      !Array.isArray(data.records)
    ) {
      throw new TypeError(
        `Expected a version ${VERSION} usage file with a records array`,
      );
    }
    const { start, end } = monthBounds(key);
    const byId = new Map();
    for (const input of data.records) {
      const record = copyRecord(input);
      if (
        record.start < start ||
        record.start >= end ||
        record.end > end ||
        byId.has(record.id)
      ) {
        throw new TypeError(
          "Usage records must be clipped to their file month with unique ids",
        );
      }
      byId.set(record.id, record);
    }
    return byId;
  }

  function encodeMonth(byId) {
    const bytes = new TextEncoder().encode(
      JSON.stringify({ version: VERSION, records: [...byId.values()] }),
    );
    if (typeof bytes.toBase64 === "function") return bytes.toBase64();
    const chunks = [];
    for (let offset = 0; offset < bytes.length; offset += 8192) {
      chunks.push(
        String.fromCharCode(...bytes.subarray(offset, offset + 8192)),
      );
    }
    return btoa(chunks.join(""));
  }

  function createStorage({ fetch, getHeaders, locks = null, tauriTavern = false }) {
    let queue = Promise.resolve();

    async function request(path, options) {
      try {
        return await fetch(path, {
          credentials: "same-origin",
          redirect: "error",
          headers: getHeaders(),
          ...options,
        });
      } catch (cause) {
        throw new Error(`${options.method} ${path} failed`, { cause });
      }
    }

    async function getAccount() {
      // TT stores user files under default-user and does not register /api/users/me.
      if (tauriTavern) return "default-user";
      const path = "/api/users/me";
      const response = await request(path, { method: "GET", cache: "no-store" });
      if (!response.ok) throw new Error(`GET ${path} failed (HTTP ${response.status})`);
      const user = await response.json();
      if (!isId(user?.handle)) throw new Error("Cannot identify the current Tavern account");
      return user.handle;
    }

    async function readMonth(key) {
      const path = `/user/files/${filename(key)}`;
      const response = await request(path, { method: "GET", cache: "no-store" });
      if (response.status === 404) return new Map();
      if (response.status !== 200)
        throw new Error(`GET ${path} failed (HTTP ${response.status})`);
      try {
        const bytes = await response.arrayBuffer();
        const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
        return decodeMonth(JSON.parse(text), key);
      } catch (cause) {
        throw new Error(`Invalid or unreadable usage file: ${path}`, { cause });
      }
    }

    async function loadMonth(key) {
      return [...(await readMonth(key)).values()];
    }

    async function findMonths(keys) {
      const paths = [...new Set(keys)].map((key) => [
        key,
        `user/files/${filename(key)}`,
      ]);
      const found = [];
      for (let offset = 0; offset < paths.length; offset += 512) {
        const batch = paths.slice(offset, offset + 512);
        const path = "/api/files/verify";
        const response = await request(path, {
          method: "POST",
          body: JSON.stringify({ urls: batch.map(([, url]) => url) }),
        });
        if (!response.ok)
          throw new Error(`POST ${path} failed (HTTP ${response.status})`);
        const result = await response.json();
        if (
          !isObject(result) ||
          batch.some(([, url]) => typeof result[url] !== "boolean")
        ) {
          throw new TypeError("Invalid usage month verification response");
        }
        for (const [key, url] of batch) if (result[url]) found.push(key);
      }
      return found;
    }

    async function writeMonth(key, byId) {
      const name = filename(key);
      const path = "/api/files/upload";
      const body = JSON.stringify({ name, data: encodeMonth(byId) });
      const response = await request(path, {
        method: "POST",
        body,
      });
      if (!response.ok)
        throw new Error(
          `POST ${path} for ${name} failed (HTTP ${response.status})`,
        );
    }

    async function save(records) {
      const months = partition(records);
      async function mergeAndWrite() {
        const snapshots = new Map();
        const changed = new Map();
        for (const [key, incoming] of months) {
          const merged = await readMonth(key);
          let dirty = false;
          for (const record of incoming.values()) {
            if (upsert(merged, record)) dirty = true;
          }
          if (dirty) changed.set(key, merged);
          snapshots.set(key, [...merged.values()]);
        }
        for (const [key, merged] of changed)
          await writeMonth(key, merged);
        return { snapshots, changedMonths: [...changed.keys()] };
      }

      function run() {
        return typeof locks?.request === "function"
          ? locks.request(PREFIX, { mode: "exclusive" }, mergeAndWrite)
          : mergeAndWrite();
      }

      const task = queue.then(run);
      queue = task.catch(() => {});
      return task;
    }

    return { getAccount, loadMonth, findMonths, save };
  }

  function createDraftStore(getIndexedDB) {
    let connection;
    function open() {
      return (connection ??= new Promise((resolve, reject) => {
        const request = getIndexedDB()?.open(`${PREFIX}-drafts`, 1);
        if (!request) throw new Error("IndexedDB unavailable");
        request.onupgradeneeded = () => {
          const db = request.result;
          db.createObjectStore("records", { keyPath: ["account", "record.id"] })
            .createIndex("account", "account");
          db.createObjectStore("sync");
        };
        request.onerror = () => reject(request.error);
        request.onblocked = () => reject(new Error("IndexedDB blocked"));
        request.onsuccess = () => {
          const db = request.result;
          if (!connection) return db.close();
          db.onversionchange = () => {
            db.close();
            connection = null;
          };
          resolve(db);
        };
      }).catch((error) => {
        connection = null;
        throw error;
      }));
    }

    async function use(stores, mode, work) {
      const db = await open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(stores, mode);
        let result;
        tx.oncomplete = () => resolve(result);
        tx.onabort = () => reject(tx.error ?? new Error("Draft transaction aborted"));
        try {
          work(tx, (value) => { result = value; });
        } catch (error) {
          tx.abort();
          reject(error);
        }
      });
    }

    return {
      load(account) {
        return use("records", "readonly", (tx, setResult) => {
          const req = tx.objectStore("records").index("account").getAll(account);
          req.onsuccess = () => setResult(req.result.map(({ record }) => record));
        });
      },
      put(account, records) {
        return use("records", "readwrite", (tx) => {
          const store = tx.objectStore("records");
          for (const record of records) store.put({ account, record });
        });
      },
      acknowledge(account, records) {
        return use("records", "readwrite", (tx) => {
          const store = tx.objectStore("records");
          for (const record of records) {
            const key = [account, record.id];
            const req = store.get(key);
            req.onsuccess = () => {
              const current = req.result?.record;
              if (current && current.kind === record.kind &&
                  current.start === record.start && current.end === record.end &&
                  sameSubject(current.subject, record.subject)) store.delete(key);
            };
          }
        });
      },
      stageLegacy(account, settings, local) {
        return use(["sync", "records"], "readwrite", (tx, setResult) => {
          const sync = tx.objectStore("sync");
          const records = tx.objectStore("records");
          const key = [LEGACY_KEY, account];
          const ownerKey = [LEGACY_KEY];
          const owner = local.length ? sync.get(ownerKey) : null;
          const req = sync.get(key);
          req.onsuccess = () => {
            const previous = req.result ?? {};
            const useLocal = owner &&
              (owner.result === undefined || owner.result === account);
            if (useLocal && owner.result === undefined) sync.put(account, ownerKey);
            const staged = [];
            const incoming = combineLegacyDays(settings, useLocal ? local : []);
            for (const record of incoming) {
              if (previous[record.id] >= record.end) continue;
              previous[record.id] = record.end;
              records.put({ account, record });
              staged.push(record);
            }
            if (staged.length) sync.put(previous, key);
            setResult(staged);
          };
        });
      },
      claimUpload(account, time, interval, force) {
        return use("sync", "readwrite", (tx, setResult) => {
          const store = tx.objectStore("sync");
          const req = store.get(account);
          req.onsuccess = () => {
            const nextAt = req.result ?? 0;
            if (!force && time < nextAt && nextAt - time <= interval) {
              setResult({ allowed: false, nextAt });
            } else {
              store.put(time + interval, account);
              setResult({ allowed: true, nextAt: time + interval });
            }
          };
        });
      },
    };
  }

  const NAME = "使用足迹";
  const PULSE_MS = 4_000;
  const SAVE_MS = 15 * 60_000;
  const SAVE_RETRY_MIN_MS = 30_000;
  const SAVE_RETRY_MAX_MS = 5 * 60_000;
  const DATE_REFRESH_MS = 30_000;
  const RENDER_MS = 1_000;
  const CACHE_MS = 60_000;
  const HISTORY_CACHE_MS = 5 * 60_000;
  const DEFAULT_IDLE_MS = 90_000;
  const MENU_ID = "st-usage-footprint-menu";
  const INSTANCE = Symbol.for(MENU_ID);
  const RANK_PERIODS = new Set(["day", "week", "month", "year", "lifetime"]);

  const PUBLIC_API = "STUsageFootprint";
  const PUBLIC_EVENT = "st-usage-footprint";
  const CSS_STATE = `data-${PUBLIC_EVENT}-state`;
  const CSS_METRICS = ["active-ms", "generation-ms", "chat-days", "active-text", "generation-text"]
    .map((key) => `--${PUBLIC_EVENT}-today-${key}`);

  function durationText(ms) {
    if (!ms) return "0 秒";
    if (ms < 1000) return "不足 1 秒";
    const seconds = Math.floor(ms / 1000);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor(seconds / 60) % 60;
    if (hours) return `${hours} 小时${minutes ? ` ${minutes} 分` : ""}`;
    if (minutes) return `${minutes} 分${seconds % 60 ? ` ${seconds % 60} 秒` : ""}`;
    return `${seconds} 秒`;
  }

  function publicDays(days) {
    return Object.fromEntries(Object.entries(days).map(([date, record]) => {
      const { activeMs, generationMs, chat, chatCount, hours, peakHour } = record;
      return [date, { activeMs, generationMs, chat, chatCount, hours, peakHour }];
    }));
  }

  function mountFootprint(frame, host, getContext) {
    const doc = host.document;
    const wallNow = () => host.Date.now();
    const events = getContext();
    if (!doc?.body || !events?.eventSource || !events.eventTypes) return;
    if (doc[INSTANCE] || PUBLIC_API in host || doc.getElementById(MENU_ID)) return;

    let counter = 0;
    const bytes = new Uint8Array(16);
    host.crypto.getRandomValues(bytes);
    const runId = Array.from(bytes, (value) =>
      value.toString(16).padStart(2, "0"),
    ).join("");
    const makeId = () => `${runId}-${(++counter).toString(36)}`;
    const storage = createStorage({
      fetch: host.fetch.bind(host),
      getHeaders: () => events.getRequestHeaders(),
      locks: host.navigator?.locks ?? null,
      tauriTavern: typeof host.__TAURITAVERN__?.invoke?.safeInvoke === "function",
    });
    const drafts = createDraftStore(() => host.indexedDB);
    const pending = new Map();
    const unstaged = new Map();
    const legacyFallback = new Map();
    const data = createDashboardData();
    const loadedAt = new Map();
    const monthRevisions = new Map();
    const loading = new Map();
    const readErrors = new Set();
    const history = new Map();
    let historyTask = null;
    const cleanup = [];
    let write = null;
    let retryAt = 0;
    let retryDelay = 0;
    let syncFailure = "";
    let saveDue = 0;
    let nextSaveAt = 0;
    let account = null;
    let accountTask = null;
    let draftError = false;
    let restoring = 0;
    let migrationTask = null;
    let draftPreview = null;
    let previewAgain = false;
    let updates = null;
    try {
      updates = new host.BroadcastChannel(`${PREFIX}-updates`);
      cleanup.push(() => updates.close());
    } catch {}
    let scope = "all";
    let selectedSubjectId = null;
    let rankPeriod = "month";
    let now = wallNow();
    let today = dayKey(now);
    let month = monthKey(now);
    let selectedDay = today;
    let idleMs = DEFAULT_IDLE_MS;
    let currentSubject = subjectFromContext(events);
    let disposed = false;
    let renderRequest = null;
    let renderDelay = null;
    let pulse = null;
    let saveTimer = null;
    let dayTimer = null;
    let lastActivity = -Infinity;
    let lastRender = -Infinity;
    let ui = null;
    let button = null;
    let freeze = false;
    let lastInput = -Infinity;
    const enterContext = {
      shouldSendOnEnter: () => getContext().shouldSendOnEnter?.(),
    };

    const api = Object.freeze({ version: 1, getStats });
    const root = doc.documentElement;
    const isActive = () => !disposed;
    let publicValues = [];
    let publicDirty = false;
    let publicTimer = null;
    let publicMidnight = null;
    let publicDay = null;
    let publicRestored = false;

    function removeUnchanged(map, records) {
      for (const record of records)
        if (map.get(record.id) === record) map.delete(record.id);
    }

    function checkpoint() {
      if (!account || !unstaged.size) return;
      const batch = [...unstaged.values()];
      void drafts.put(account, batch).then(() => {
        removeUnchanged(unstaged, batch);
        draftError = false;
      }, () => {
        draftError = true;
      }).finally(() => scheduleRender());
    }

    function recover(records) {
      for (const value of records) {
        if (pending.get(value.id)?.end >= value.end) continue;
        if (upsert(pending, value)) {
          if (data.remember(value)) schedulePublicUpdate(true);
          const due = value.start + SAVE_MS;
          saveDue = saveDue ? Math.min(saveDue, due) : due;
        }
      }
    }

    function initializeDrafts(knownAccount) {
      if (accountTask) return accountTask;
      if (account) return Promise.resolve(account);
      accountTask = Promise.resolve(knownAccount ?? storage.getAccount())
        .then(async (handle) => {
          account = handle;
          checkpoint();
          try {
            recover(await drafts.load(handle));
          } catch {
            draftError = true;
          }
          return handle;
        })
        .catch((error) => {
          draftError = true;
          throw error;
        })
        .finally(() => {
          accountTask = null;
          clearSaveTimer();
          armSave();
          scheduleRender();
        });
      return accountTask;
    }

    function notifyUpdates(message) {
      try {
        updates?.postMessage({ account, ...message });
      } catch {}
    }

    function previewDrafts(reload = false) {
      if (!canRead()) return;
      if (draftPreview) {
        previewAgain ||= reload;
        return;
      }
      restoring++;
      draftPreview = initializeDrafts()
        .then((handle) => drafts.load(handle))
        .then((records) => {
          if (!disposed && account) {
            for (const value of records) {
              if (data.remember(value)) schedulePublicUpdate(true);
            }
          }
        })
        .catch(() => {})
        .finally(() => {
          draftPreview = null;
          restoring--;
          if (previewAgain) {
            previewAgain = false;
            previewDrafts();
          }
          scheduleRender(true);
        });
    }

    function startLegacyMigration() {
      if (disposed || migrationTask) return;
      restoring++;
      migrationTask = migrateLegacy().catch(() => {}).finally(() => {
        migrationTask = null;
        restoring--;
        publicRestored = true;
        schedulePublicUpdate();
        scheduleRender(true);
      });
    }

    async function migrateLegacy() {
      const handle = await initializeDrafts();
      if (disposed) return;
      const localSnapshots = [];
      const settingsSnapshots = [getContext()?.extensionSettings?.[LEGACY_KEY]];
      for (const win of new Set([host, frame])) {
        try {
          localSnapshots.push(JSON.parse(win.localStorage.getItem(LEGACY_KEY)));
        } catch {}
        try {
          settingsSnapshots.push(
            win.SillyTavern?.extensionSettings?.[LEGACY_KEY],
            win.extension_settings?.[LEGACY_KEY],
          );
        } catch {}
      }
      const at = wallNow();
      const settings = readLegacyDays(settingsSnapshots, at);
      const local = readLegacyDays(localSnapshots, at);
      if (!settings.length && !local.length) return;

      let staged;
      try {
        staged = await drafts.stageLegacy(handle, settings, local);
        if (staged.length && !disposed) notifyUpdates({ type: "drafts" });
        else previewDrafts(true);
      } catch {
        staged = [];
        const incoming = combineLegacyDays(settings, handle === "default-user" ? local : []);
        for (const value of incoming) {
          if (upsert(legacyFallback, value)) staged.push(value);
        }
      }
      if (disposed || !staged.length) return;
      recover(staged);
      clearSaveTimer();
      armSave();
    }

    function record(value) {
      const previous = pending.get(value.id);
      if (!pending.size) saveDue = wallNow() + SAVE_MS;
      pending.set(value.id, value);
      unstaged.set(value.id, value);
      if (data.remember(value)) schedulePublicUpdate(true);
      checkpoint();
      armSave();
      scheduleRender(
        !previous || shanghaiDayStart(value.end - 1) !== shanghaiDayStart(previous.end - 1),
      );
    }
    const tracker = createTracker({
      onRecord: record,
      makeId,
      idleMs,
      now: wallNow,
    });
    const conversations = createConversationTracker({
      onRecord: record,
      makeId,
      now: wallNow,
    });
    tracker.setContext(currentSubject, now);

    function foreground() {
      return !freeze && doc.visibilityState === "visible" && doc.hasFocus();
    }

    function syncContext(time = wallNow()) {
      const next = subjectFromContext(getContext());
      if (
        next?.id === currentSubject?.id &&
        next?.name === currentSubject?.name
      )
        return;
      currentSubject = next;
      tracker.setContext(next, time);
      if (!next && scope === "current") scope = "all";
      scheduleRender();
      schedulePublicUpdate(true);
    }

    function syncDate() {
      now = wallNow();
      const next = dayKey(now);
      if (next === today) return false;
      if (selectedDay === today && month === today.slice(0, 7)) {
        selectedDay = next;
        month = next.slice(0, 7);
      }
      today = next;
      return true;
    }

    function relevantMonths() {
      return dashboardMonths(now, month);
    }

    function setMonthSnapshot(key, records) {
      data.replaceMonth(key, records);
      loadedAt.set(key, wallNow());
      monthRevisions.set(key, (monthRevisions.get(key) ?? 0) + 1);
      readErrors.delete(key);
      if (key === monthKey(wallNow())) schedulePublicUpdate();
    }

    function loadMonth(key, exists = true, reload = false) {
      const older = loading.get(key);
      if (older) {
        return reload ? older.then(() => canRead() && loadMonth(key)) : older;
      }
      const revision = monthRevisions.get(key);
      const task = Promise.resolve()
        .then(() => (exists ? storage.loadMonth(key) : []))
        .then((records) => {
          if (revision === monthRevisions.get(key)) setMonthSnapshot(key, records);
        })
        .catch((error) => {
          if (revision !== monthRevisions.get(key)) return;
          if (!readErrors.has(key))
            console.warn(`[${NAME}] 无法读取 ${key}：`, error);
          readErrors.add(key);
          if (key === monthKey(wallNow())) schedulePublicUpdate();
        })
        .finally(() => {
          loading.delete(key);
          scheduleRender(true);
        });
      loading.set(key, task);
      return task;
    }

    function canRead() {
      return !disposed && ui?.isOpen() && doc.visibilityState === "visible";
    }

    async function readMonths(
      keys,
      mode,
      { maxAge = CACHE_MS, verify = false, canContinue = canRead } = {},
    ) {
      const at = wallNow();
      const queue = keys.filter(
        (key) =>
          loading.has(key) ||
          mode === "force" ||
          (mode === "stale" &&
            (!loadedAt.has(key) ||
              readErrors.has(key) ||
              at - loadedAt.get(key) >= maxAge)) ||
          (!loadedAt.has(key) && !readErrors.has(key)),
      );
      if (!canContinue() || !queue.length) return;
      const unchecked = new Set(
        verify ? queue.filter((key) => !loading.has(key)) : [],
      );
      const revisions = new Map([...unchecked].map((key) => [key, monthRevisions.get(key)]));
      let existing = new Set();
      if (unchecked.size) {
        try {
          existing = new Set(await storage.findMonths([...unchecked]));
        } catch (error) {
          if ([...unchecked].some((key) => !readErrors.has(key)))
            console.warn(`[${NAME}] 无法核对统计文件：`, error);
          for (const key of unchecked) {
            if (!loading.has(key) && revisions.get(key) === monthRevisions.get(key)) {
              readErrors.add(key);
              if (key === monthKey(wallNow())) schedulePublicUpdate();
            }
          }
          scheduleRender();
          return;
        }
      }
      let index = 0;
      async function worker() {
        while (canContinue() && index < queue.length) {
          const key = queue[index++];
          if (unchecked.has(key) && revisions.get(key) !== monthRevisions.get(key))
            continue;
          await loadMonth(key, !unchecked.has(key) || existing.has(key));
        }
      }
      await Promise.all(
        Array.from({ length: Math.min(4, queue.length) }, worker),
      );
    }

    function refresh(mode = "missing") {
      return readMonths(relevantMonths(), mode, { verify: true });
    }

    function probeHistory(year, mode) {
      if (!history.has(year)) history.set(year, {});
      const state = history.get(year);
      if (state.task) return state.task;
      if (state.keys && mode !== "force" && (mode === "missing" ||
        (!state.error && wallNow() - state.at < HISTORY_CACHE_MS))) {
        return Promise.resolve(state.keys);
      }
      state.task = Promise.resolve().then(async () => {
        const candidates = historyMonths(year);
        const revisions = new Map(monthRevisions);
        const present = new Set(await storage.findMonths(candidates));
        for (const key of candidates) {
          if (present.has(key)) continue;
          if (loading.has(key) || revisions.get(key) !== monthRevisions.get(key)) {
            present.add(key);
            continue;
          }
          if (loadedAt.has(key) || readErrors.has(key)) setMonthSnapshot(key, []);
        }
        Object.assign(state, { keys: [...present], at: wallNow(), error: false });
        return state.keys;
      }).catch((error) => {
        if (!state.error) console.warn(`[${NAME}] 无法核对历年统计文件：`, error);
        state.error = true;
        throw error;
      }).finally(() => {
        state.task = null;
        scheduleRender(true);
      });
      return state.task;
    }

    function refreshHistory(mode = "missing") {
      if (!canRead() || historyTask) return;
      const year = today.slice(0, 4);
      if (mode === "missing" && history.get(year)?.error) return;
      historyTask = probeHistory(year, mode)
        .then((keys) => readMonths(keys, mode, { maxAge: HISTORY_CACHE_MS }))
        .catch(() => {})
        .finally(() => {
          historyTask = null;
          scheduleRender(true);
          if (today.slice(0, 4) !== year) refreshHistory();
        });
    }

    function refreshOverview(mode = "missing") {
      void refresh(mode);
      refreshHistory(mode);
    }

    function toModel() {
      const ctx = getContext();
      const keys = relevantMonths();
      const currentMonth = today.slice(0, 7);
      const year = today.slice(0, 4);
      const past = history.get(year);
      const lifetimeKeys = keys
        .filter((key) => key.startsWith(`${year}-`) && key <= currentMonth)
        .concat(past?.keys ?? []);
      const lifetimeState =
        past?.error || lifetimeKeys.some((key) => readErrors.has(key))
          ? "error"
          : !past?.keys || lifetimeKeys.some((key) => !loadedAt.has(key))
            ? "loading"
            : "ready";

      const targetSubjectId =
        scope === "current"
          ? (currentSubject?.id ?? null)
          : scope === "subject"
            ? selectedSubjectId
            : null;

      const built = data.build(
        now,
        month,
        selectedDay,
        targetSubjectId,
        rankPeriod,
        lifetimeState === "ready",
      );

      const waitingFor = (months) => restoring > 0 || months.some(
        (key) => !loadedAt.has(key) || readErrors.has(key),
      );
      const rankBounds = rankPeriod === "lifetime" ? null : periodFor(now, rankPeriod);
      const rankKeys = rankBounds ? keys.filter((key) =>
        key >= monthKey(rankBounds.start) && key <= monthKey(rankBounds.end - 1),
      ) : lifetimeKeys;
      const rankStats = rankBounds ? built.periods[rankPeriod] : built.lifetime;
      const overviewBlocked = !rankStats ||
        (!rankStats.activeDays && waitingFor(rankKeys));
      const calendarBlocked = !Object.values(built.calendar).some(isLoggedDay) && waitingFor([month]);

      const enrich = (item) => {
        const vis = resolveSubjectVisual(item.id, item.name, item.type, ctx);
        return { ...item, ...vis, isCurrent: currentSubject?.id === item.id };
      };

      const companions = built.companions.map(enrich);
      const dayCompanions = built.dayCompanions.map(enrich);

      const calendarTop = {};
      for (const [dk, item] of Object.entries(built.calendarTop)) {
        calendarTop[dk] = enrich(item);
      }

      const storyMap = new Map();
      if (currentSubject) {
        const knownCur = built.knownSubjects.get(currentSubject.id);
        storyMap.set(
          currentSubject.id,
          enrich({
            id: currentSubject.id,
            name: knownCur?.name || currentSubject.name,
            type: knownCur?.type || currentSubject.type,
            totalActiveMs: knownCur?.totalActiveMs ?? 0,
            latestTs: Infinity,
          }),
        );
      }
      const sortedKnown = [...built.knownSubjects.values()].sort(
        (a, b) => b.totalActiveMs - a.totalActiveMs || b.latestTs - a.latestTs,
      );
      for (const sub of sortedKnown) {
        if (storyMap.size >= 16) break;
        if (!storyMap.has(sub.id)) storyMap.set(sub.id, enrich(sub));
      }

      let activeSubject = null;
      if (targetSubjectId) {
        const known =
          built.knownSubjects.get(targetSubjectId) ??
          (currentSubject?.id === targetSubjectId ? currentSubject : null);
        activeSubject = resolveSubjectVisual(
          targetSubjectId,
          known?.name,
          known?.type,
          ctx,
        );
        if (!storyMap.has(targetSubjectId)) {
          storyMap.set(targetSubjectId, {
            ...activeSubject,
            isCurrent: currentSubject?.id === targetSubjectId,
          });
        }
      }

      const syncStatus = write
        ? { state: "saving", message: "正在同步到酒馆用户目录。" }
        : retryDelay
          ? { state: "error", message: syncFailure + (unstaged.size
              ? "部分记录尚未保存在浏览器中，请勿刷新。"
              : "浏览器中的待同步记录已保留。") }
          : pending.size
            ? draftError && unstaged.size
              ? { state: "local", message: "部分待同步记录仅在本页内存中。" }
              : { state: "queued", message: "待同步记录先暂存在浏览器，页面可见时每 15 分钟最多自动上传一次批次。" }
            : { state: "ready", message: "没有等待上传的记录。" };
      const status = syncStatus.state === "error" || syncStatus.state === "local"
        ? syncStatus
        : keys.some((key) => readErrors.has(key))
          ? { state: "error", message: "部分月份读取失败，当前展示数据可能不完整。" }
          : waitingFor(keys)
            ? { state: "loading", message: "正在读取统计记录…" }
            : syncStatus;

      return {
        userProfile: resolveUserProfile(ctx, doc, host.TavernHelper ?? frame.TavernHelper),
        cardArtwork: cardArtworkFor(scope === "subject" ? activeSubject : currentSubject),
        scope,
        selectedSubjectId,
        activeSubject,
        currentSubject: currentSubject
          ? resolveSubjectVisual(
              currentSubject.id,
              currentSubject.name,
              currentSubject.type,
              ctx,
            )
          : null,
        storySubjects: [...storyMap.values()],
        rankPeriod,
        month,
        selectedDay,
        today,
        periods: built.periods,
        overviewBlocked,
        calendarBlocked,
        calendar: built.calendar,
        calendarTop,
        lifetime: built.lifetime,
        lifetimeState,
        companions,
        unassignedMs: built.unassignedMs,
        dayCompanions,
        streakDays: built.streakDays,
        totalCompanionCount: built.totalCompanionCount,
        idleMs,
        status,
        syncState: syncStatus.state,
        syncMessage: syncStatus.message,
        canSync: pending.size > 0,
      };
    }

    async function getStats(options = {}) {
      if (!isObject(options)) throw new TypeError("Usage Footprint options must be an object");
      if (disposed) throw new Error("Usage Footprint is no longer active");
      const at = wallNow();
      const date = dayKey(at);
      const { scope = "all", month: displayMonth = monthKey(at), includeLifetime = false } = options;
      if (scope !== "all" && scope !== "current") throw new TypeError("Invalid Usage Footprint scope");
      if (typeof includeLifetime !== "boolean") throw new TypeError("includeLifetime must be a boolean");
      validateMonth(displayMonth);
      const subject = subjectFromContext(getContext());
      if (scope === "current" && !subject) return null;
      const keys = dashboardMonths(at, displayMonth);
      await Promise.all([migrationTask, readMonths(keys, "stale", { canContinue: isActive })]);
      if (includeLifetime && isActive()) {
        const past = await probeHistory(date.slice(0, 4), "stale");
        await readMonths(past.filter((key) => !keys.includes(key)), "stale", {
          maxAge: HISTORY_CACHE_MS,
          canContinue: isActive,
        });
        keys.push(...past);
      }
      if (disposed) throw new Error("Usage Footprint is no longer active");
      const failed = [...new Set(keys)].filter((key) => readErrors.has(key) || !loadedAt.has(key));
      if (failed.length) throw new Error(`Unable to load Usage Footprint months: ${failed.join(", ")}`);
      const { periods, calendar, lifetime } =
        data.buildStats(at, displayMonth, scope === "current" ? subject.id : null, includeLifetime);
      return host.structuredClone({
        scope,
        currentSubject: subject,
        today: date,
        month: displayMonth,
        periods: Object.fromEntries(Object.entries(periods).map(([key, result]) =>
          [key, { ...result, days: publicDays(result.days) }],
        )),
        calendar: publicDays(calendar),
        lifetime: lifetime ? {
          activeMs: lifetime.activeMs,
          generationMs: lifetime.generationMs,
          chatDays: lifetime.chatDays,
        } : null,
      });
    }

    function publishPublicStats() {
      const date = dayKey(wallNow());
      const key = date.slice(0, 7);
      const state = readErrors.has(key) ? "error" : publicRestored && loadedAt.has(key) ? "ready" : "loading";
      const day = state === "ready" ? data.day(date) : null;
      const activeMs = day?.activeMs ?? 0;
      const generationMs = day?.generationMs ?? 0;
      const values = state === "ready"
        ? [state, activeMs, generationMs, Number(Boolean(day?.chat))]
        : [state];
      const changed = values.length !== publicValues.length ||
        values.some((value, i) => value !== publicValues[i]);
      if (changed) {
        publicValues = values;
        root.setAttribute(CSS_STATE, state);
        const metrics = values.slice(1).concat(
          JSON.stringify(durationText(activeMs)), JSON.stringify(durationText(generationMs)),
        );
        CSS_METRICS.forEach((property, i) => {
          if (state === "ready") root.style.setProperty(property, String(metrics[i]));
          else root.style.removeProperty(property);
        });
      }
      const notify = changed || publicDirty || (publicDay !== null && publicDay !== date);
      publicDay = date;
      publicDirty = false;
      return notify;
    }

    function schedulePublicUpdate(dirty = false) {
      if (disposed) return;
      publicDirty ||= dirty;
      if (publicTimer !== null) return;
      publicTimer = host.setTimeout(() => {
        publicTimer = null;
        if (publishPublicStats()) host.dispatchEvent(new host.CustomEvent(`${PUBLIC_EVENT}:update`));
      }, 250);
    }

    function stopPublicMidnight() {
      if (publicMidnight !== null) host.clearTimeout(publicMidnight);
      publicMidnight = null;
    }

    function watchPublicDay() {
      stopPublicMidnight();
      if (disposed || freeze || doc.visibilityState !== "visible") return;
      const at = wallNow();
      schedulePublicUpdate();
      void readMonths([monthKey(at)], "stale", { canContinue: isActive });
      publicMidnight = host.setTimeout(watchPublicDay, shanghaiDayStart(at) + DAY - at);
    }

    function clearDisplayTimers() {
      if (renderRequest !== null) host.cancelAnimationFrame(renderRequest);
      if (renderDelay !== null) host.clearTimeout(renderDelay);
      if (dayTimer !== null) host.clearTimeout(dayTimer);
      renderRequest = renderDelay = dayTimer = null;
    }

    function scheduleRender(immediate = false) {
      if (
        disposed ||
        !ui?.isOpen() ||
        doc.visibilityState !== "visible" ||
        renderRequest !== null
      )
        return;
      if (immediate && renderDelay !== null) {
        host.clearTimeout(renderDelay);
        renderDelay = null;
      }
      if (renderDelay !== null) return;
      const elapsed = wallNow() - lastRender;
      if (!immediate && elapsed >= 0 && elapsed < RENDER_MS) {
        renderDelay = host.setTimeout(() => {
          renderDelay = null;
          scheduleRender(true);
        }, RENDER_MS - elapsed);
        return;
      }
      renderRequest = host.requestAnimationFrame(() => {
        renderRequest = null;
        if (!disposed && ui?.isOpen()) {
          if (syncDate()) refreshOverview("stale");
          lastRender = wallNow();
          ui.update(toModel());
        }
      });
    }

    function armDayRefresh() {
      if (
        dayTimer !== null ||
        !ui?.isOpen() ||
        doc.visibilityState !== "visible"
      )
        return;
      const at = wallNow();
      const untilMidnight = shanghaiDayStart(at) + DAY - at;
      dayTimer = host.setTimeout(() => {
        dayTimer = null;
        if (!ui?.isOpen() || disposed) return;
        if (syncDate()) {
          refreshOverview();
          scheduleRender(true);
        }
        armDayRefresh();
      }, Math.min(DATE_REFRESH_MS, untilMidnight));
    }

    function open() {
      if (disposed) return;
      syncDate();
      syncContext();
      if (pulse !== null) tracker.tick();
      ui ??= createFootprintUI({
        document: doc,
        onAction: userAction,
        onClose: clearDisplayTimers,
      });
      const wasOpen = ui.isOpen();
      ui.open(toModel());
      lastRender = wallNow();
      if (!wasOpen) {
        previewDrafts();
        refreshOverview("stale");
      }
      armDayRefresh();
    }

    function userAction(action) {
      switch (action?.type) {
        case "scope":
          if (action.scope === "all") {
            scope = "all";
            selectedSubjectId = null;
          } else if (action.scope === "current" && currentSubject) {
            scope = "current";
            selectedSubjectId = null;
          }
          break;
        case "select-subject":
          if (typeof action.subjectId === "string" && action.subjectId) {
            if (
              (scope === "subject" && selectedSubjectId === action.subjectId) ||
              (scope === "current" && currentSubject?.id === action.subjectId)
            ) {
              scope = "all";
              selectedSubjectId = null;
            } else {
              scope = "subject";
              selectedSubjectId = action.subjectId;
            }
          }
          break;
        case "rank-period":
          if (RANK_PERIODS.has(action.period)) {
            rankPeriod = action.period;
            if (rankPeriod === "lifetime") refreshHistory();
          }
          break;
        case "month":
          if (action.delta === 1 || action.delta === -1) {
            const next = shiftMonth(month, action.delta);
            if (next < FIRST_MONTH || next > "2099-12") break;
            month = next;
            selectedDay = month === today.slice(0, 7) ? today : `${month}-01`;
            refresh();
          }
          break;
        case "today": {
          const changed = syncDate();
          month = today.slice(0, 7);
          selectedDay = today;
          if (changed) refreshOverview();
          else refresh();
          break;
        }
        case "day":
          if (
            typeof action.day === "string" &&
            /^\d{4}-\d{2}-\d{2}$/.test(action.day) &&
            action.day.startsWith(month)
          ) {
            selectedDay = action.day;
          }
          break;
        case "idle":
          if (
            Number.isFinite(action.ms) &&
            action.ms >= 15_000 &&
            action.ms <= 300_000
          ) {
            idleMs = action.ms;
            tracker.setIdleMs(idleMs);
            if (pulse !== null) {
              stopPulse();
              armPulse();
            }
          }
          break;
        case "sync-now":
          void flush({ force: true });
          break;
        case "retry":
          if (retryDelay) void flush({ force: true });
          else void refresh("force");
          break;
        case "retry-history":
          refreshOverview("force");
          break;
        default:
          return;
      }
      scheduleRender(true);
    }

    function clearSaveTimer() {
      if (saveTimer !== null) host.clearTimeout(saveTimer);
      saveTimer = null;
    }

    function armSave() {
      if (disposed || freeze || doc.visibilityState !== "visible" ||
          write || !pending.size || saveTimer !== null) return;
      saveTimer = host.setTimeout(() => {
        saveTimer = null;
        void flush();
      }, Math.max(0, saveDue - wallNow(), nextSaveAt - wallNow(), retryAt - wallNow()));
    }

    function flush({ force = false } = {}) {
      if (write) return write;
      if (disposed || !pending.size ||
          (!force && (freeze || doc.visibilityState !== "visible"))) return Promise.resolve();
      if (!force && wallNow() < Math.max(nextSaveAt, retryAt)) {
        armSave();
        return Promise.resolve();
      }
      clearSaveTimer();
      let failureMessage = "无法确认当前酒馆账号。";
      write = Promise.resolve().then(async () => {
        const handle = await storage.getAccount();
        if (handle !== await initializeDrafts(handle))
          throw new Error("Tavern account changed; reload before syncing records");
        if (!force && (disposed || freeze || doc.visibilityState !== "visible")) return;
        try {
          recover(await drafts.load(handle));
        } catch {
          draftError = true;
        }
        if (!force && (disposed || freeze || doc.visibilityState !== "visible")) return;
        const batch = [...pending.values()];
        const time = wallNow();
        const slot = await drafts.claimUpload(handle, time, SAVE_MS, force)
          .catch(() => ({ allowed: true, nextAt: time + SAVE_MS }));
        nextSaveAt = slot.nextAt;
        if (!slot.allowed || (!force && (disposed || freeze || doc.visibilityState !== "visible"))) return;
        failureMessage = "无法读取或写入酒馆统计文件。";
        const { snapshots, changedMonths } = await storage.save(batch);
        for (const [key, records] of snapshots) setMonthSnapshot(key, records);
        if (changedMonths.length) notifyUpdates({ type: "saved", months: changedMonths });
        await drafts.acknowledge(handle, batch).catch(() => {});
        removeUnchanged(pending, batch);
        removeUnchanged(unstaged, batch);
        saveDue = pending.size ? nextSaveAt : 0;
        retryAt = retryDelay = 0;
        syncFailure = "";
      }).catch((error) => {
        syncFailure = failureMessage;
        if (!retryDelay)
          console.warn(`[${NAME}] 统计暂未写入用户目录：`, error);
        retryDelay = retryDelay
          ? Math.min(retryDelay * 2, SAVE_RETRY_MAX_MS)
          : SAVE_RETRY_MIN_MS;
        retryAt = wallNow() + retryDelay;
      }).finally(() => {
        write = null;
        armSave();
        scheduleRender();
      });
      scheduleRender();
      return write;
    }

    function listen(target, name, callback, options) {
      target.addEventListener(name, callback, options);
      cleanup.push(() => target.removeEventListener(name, callback, options));
    }
    function onEvent(name, callback) {
      const type = events.eventTypes[name];
      if (!type) return;
      events.eventSource.on(type, callback);
      cleanup.push(() => events.eventSource.removeListener(type, callback));
    }

    function stopPulse() {
      if (pulse !== null) host.clearTimeout(pulse);
      pulse = null;
    }

    function pauseTracking() {
      if (pulse !== null || lastActivity !== -Infinity)
        tracker.setForeground(false);
      stopPulse();
      lastActivity = lastInput = -Infinity;
    }

    function armPulse(delay = PULSE_MS) {
      if (disposed || pulse !== null) return;
      const untilIdle = lastActivity + idleMs - wallNow();
      if (untilIdle <= 0) return;
      pulse = host.setTimeout(
        () => {
          pulse = null;
          if (!foreground()) return pauseTracking();
          tracker.tick();
          armPulse();
        },
        Math.min(delay, untilIdle),
      );
    }

    function userInput(event) {
      if (
        !event.isTrusted ||
        (event.type === "keydown" &&
          ["Shift", "Meta", "Control", "Alt"].includes(event.key))
      )
        return;
      const time = wallNow();
      const sample = time - lastInput >= 250 || time < lastInput;
      const canStartReply =
        event.type === "click" ||
        (event.type === "keydown" &&
          (event.key === "Enter" || event.key === " "));
      if (!sample && !canStartReply) return;
      const kind = canStartReply ? intentFromInput(event, enterContext) : null;
      if ((!sample && !kind) || !foreground()) return;
      if (sample) {
        if (pulse === null) syncContext(time);
        tracker.setForeground(true, time);
        tracker.activity(time);
        lastActivity = lastInput = time;
        armPulse(500);
      }
      if (kind)
        conversations.markIntent(kind, subjectFromContext(getContext()), time);
    }

    function mountMenu() {
      if (button?.isConnected) return;
      const menu = doc.getElementById("extensionsMenu");
      if (!menu || doc.getElementById(MENU_ID)) return;
      const outer = doc.createElement("div");
      outer.className = "extension_container";
      outer.id = MENU_ID;
      const row = doc.createElement("div");
      row.className = "list-group-item flex-container flexGap5 interactable";
      row.tabIndex = 0;
      row.setAttribute("role", "button");
      const icon = doc.createElement("i");
      icon.className = "fa-solid fa-chart-simple fa-fw";
      icon.setAttribute("aria-hidden", "true");
      const label = doc.createElement("span");
      label.textContent = NAME;
      row.append(icon, label);
      outer.append(row);
      row.onclick = open;
      row.onkeydown = (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          row.click();
        }
      };
      menu.append(outer);
      button = outer;
    }

    function dispose() {
      if (disposed) return;
      disposed = true;
      freeze = true;
      pauseTracking();
      checkpoint();
      clearSaveTimer();
      clearDisplayTimers();
      stopPublicMidnight();
      if (publicTimer !== null) host.clearTimeout(publicTimer);
      if (host[PUBLIC_API] === api) delete host[PUBLIC_API];
      root.removeAttribute(CSS_STATE);
      for (const property of CSS_METRICS) root.style.removeProperty(property);
      for (const release of cleanup.splice(0)) release();
      button?.remove();
      ui?.destroy();
      if (doc[INSTANCE] === dispose) delete doc[INSTANCE];
    }

    doc[INSTANCE] = dispose;
    for (const event of [
      "pointerdown",
      "click",
      "keydown",
      "wheel",
      "touchmove",
    ]) {
      listen(doc, event, userInput, { capture: true, passive: true });
    }
    function resumeVisible() {
      armSave();
      watchPublicDay();
      if (ui?.isOpen() && doc.visibilityState === "visible") {
        syncDate();
        previewDrafts();
        refreshOverview("stale");
        scheduleRender(true);
        armDayRefresh();
      }
    }
    function suspend() {
      stopPublicMidnight();
      clearDisplayTimers();
      clearSaveTimer();
      pauseTracking();
      checkpoint();
    }
    listen(doc, "visibilitychange", () => {
      if (doc.visibilityState !== "visible") suspend();
      else resumeVisible();
    });
    if (updates) listen(updates, "message", ({ data: message }) => {
      if (!canRead() || !isObject(message)) return;
      void initializeDrafts().then((handle) => {
        if (handle !== message.account || !canRead()) return;
        if (message.type === "drafts") {
          previewDrafts(true);
        } else if (message.type === "saved" && Array.isArray(message.months)) {
          for (const key of new Set(message.months)) {
            if (typeof key === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(key))
              void loadMonth(key, true, true);
          }
        }
      }).catch(() => {});
    });
    listen(host, "focus", resumeVisible);
    listen(host, "blur", () => pauseTracking());
    listen(host, "online", () => {
      startLegacyMigration();
      watchPublicDay();
      if (canRead()) refreshOverview("stale");
      checkpoint();
      armSave();
    });
    listen(doc, "freeze", () => {
      freeze = true;
      suspend();
    });
    listen(doc, "resume", () => {
      freeze = false;
      resumeVisible();
    });
    listen(host, "pagehide", (event) => {
      if (!event.persisted) return dispose();
      freeze = true;
      suspend();
    });
    listen(host, "pageshow", () => {
      freeze = false;
      resumeVisible();
    });

    if (frame !== host) {
      listen(frame, "pagehide", (event) => {
        if (!event.persisted) dispose();
      });
      const iframe = frame.frameElement;
      const observer = iframe
        ? new host.MutationObserver(() => {
            if (!iframe.isConnected) dispose();
          })
        : null;
      if (observer && iframe.parentNode) {
        observer.observe(iframe.parentNode, { childList: true });
        cleanup.push(() => observer.disconnect());
      }
    }
    onEvent("APP_READY", () => {
      syncContext();
      mountMenu();
      startLegacyMigration();
    });
    for (const event of ["CHAT_CHANGED", "GROUP_UPDATED", "CHARACTER_RENAMED"])
      onEvent(event, () => syncContext());
    for (const event of ["PERSONA_CHANGED", "PERSONA_RENAMED"])
      onEvent(event, () => scheduleRender(true));
    onEvent("MESSAGE_SENT", (index) => {
      const context = getContext();
      const message = context.chat?.[index];
      conversations.messageSent(message, subjectFromContext(context));
    });
    onEvent("GENERATION_AFTER_COMMANDS", (type, options, dryRun) => {
      conversations.started(
        type,
        options,
        dryRun,
        subjectFromContext(getContext()),
      );
    });
    onEvent("GENERATE_AFTER_DATA", (_data, dryRun) =>
      conversations.afterData(dryRun),
    );
    onEvent("GENERATION_ENDED", () => conversations.ended());
    onEvent("GENERATION_STOPPED", () => conversations.stopped());
    onEvent("GROUP_WRAPPER_STARTED", (payload) =>
      conversations.groupStarted(payload?.selected_group, payload?.type),
    );
    onEvent("GROUP_WRAPPER_FINISHED", (payload) =>
      conversations.groupFinished(payload?.selected_group),
    );

    if (typeof frame.eventOnButton === "function") {
      frame.eventOnButton(NAME, open);
    }
    mountMenu();
    if (!button) {
      let attempts = 0;
      const timer = host.setInterval(() => {
        mountMenu();
        if (button || ++attempts >= 10) host.clearInterval(timer);
      }, 1_000);
      cleanup.push(() => host.clearInterval(timer));
    }

    startLegacyMigration();
    Object.defineProperty(host, PUBLIC_API, { value: api, configurable: true });
    publishPublicStats();
    host.dispatchEvent(new host.CustomEvent(`${PUBLIC_EVENT}:ready`));
    watchPublicDay();
    return { dispose, open };
  }

  if (typeof window !== "undefined") {
    try {
      const host = window.parent;
      const getContext = () =>
        host.SillyTavern?.getContext?.() ?? window.SillyTavern?.getContext?.();
      if (getContext()?.eventSource) mountFootprint(window, host, getContext);
      else if (
        typeof window.eventOn === "function" &&
        window.tavern_events?.APP_READY
      ) {
        window.eventOn(window.tavern_events.APP_READY, () =>
          mountFootprint(window, host, getContext),
        );
      }
    } catch (error) {
      console.error(`[${NAME}] 启动失败：`, error);
    }
  }
})();
