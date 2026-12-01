(() => {
  'use strict';

  function positive(value) {
    return Number.isFinite(value) && value > 0 ? value : 0;
  }

  function duration(ms, compact = false) {
    if (!positive(ms)) return compact ? '0s' : '0 秒';
    if (ms < 1000) return compact ? '<1s' : '不足 1 秒';
    const secs = Math.floor(ms / 1000);
    const hours = Math.floor(secs / 3600);
    const mins = Math.floor(secs / 60) % 60;
    if (hours) return compact ? `${hours}h${mins ? `${mins}m` : ''}` : `${hours} 小时${mins ? ` ${mins} 分` : ''}`;
    if (mins) return compact ? `${mins}m` : `${mins} 分${secs % 60 ? ` ${secs % 60} 秒` : ''}`;
    return compact ? `${secs}s` : `${secs} 秒`;
  }

  const createFootprintUI = (() => {
    const CSS = `
  :host {
    all: initial;
    position: fixed;
    inset: 0;
    z-index: 2147483647;
    display: none;
    pointer-events: none;
    color-scheme: dark;
    direction: ltr;
    --bg: #191b18;
    --well: #141613;
    --card: #20231f;
    --line: #373c35;
    --ink: #f1f3eb;
    --muted: #b5beb1;
    --subtle: #9fa99c;
    --mint: #a8f0c5;
    --warm: #f4bd9d;
    --mono: ui-monospace, 'Cascadia Mono', Consolas, monospace;
    font: 14px/1.5 system-ui, -apple-system, 'Segoe UI', 'Microsoft YaHei', sans-serif;
    color: var(--ink);
  }
  :host([data-open]) { display: block; }
  *, *::before, *::after { box-sizing: border-box; }
  [hidden] { display: none !important; }
  h1, h2, h3, p, dl, dd { margin: 0; }
  button, select, input { font: inherit; color: inherit; }
  button {
    display: inline-grid; place-items: center; min-height: 36px; min-width: 36px;
    padding: 0; border: 1px solid transparent; border-radius: 8px;
    cursor: pointer; background: transparent;
  }
  button:focus-visible, select:focus-visible, .content:focus-visible {
    outline: 2px solid var(--mint); outline-offset: -2px;
  }
  svg { display: block; flex: none; }
  .mono { font-family: var(--mono); font-variant-numeric: tabular-nums; }
  .sr-only {
    position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip-path: inset(50%); white-space: nowrap;
  }
  dialog {
    position: fixed; inset: 0; width: 100%; height: 100%; max-width: none; max-height: none;
    margin: 0; padding: 16px; border: 0; overflow: hidden;
    color: inherit; background: rgb(9 11 9 / .74); pointer-events: auto;
  }
  dialog[open] { display: grid; place-items: center; grid-template: minmax(0, 1fr) / minmax(0, 1fr); }
  dialog::backdrop { background: transparent; }
  .panel {
    display: flex; flex-direction: column; width: min(100%, 924px); min-width: 0;
    max-height: 100%; overflow: hidden; border: 1px solid #41483f; border-radius: 22px;
    background: var(--bg); box-shadow: 0 22px 88px rgb(0 0 0 / .48);
  }
  .mast {
    display: flex; align-items: center; gap: 12px; flex: none;
    padding: 15px 21px; border-bottom: 1px solid var(--line);
  }
  .mark {
    display: grid; place-items: center; width: 40px; height: 40px; flex: none;
    border-radius: 12px; background: var(--mint); color: #16291e;
  }
  .brand { flex: 1; min-width: 0; }
  .eyebrow { color: var(--subtle); font: 700 10px/1.2 var(--mono); letter-spacing: .15em; }
  h1 { margin-top: 2px; font-size: 21px; line-height: 1.2; letter-spacing: .02em; }
  .state {
    display: inline-flex; gap: 6px; align-items: center; padding: 4px 8px;
    border: 1px solid var(--line); border-radius: 999px;
    color: var(--muted); font-size: 11px; white-space: nowrap;
  }
  .state::before, .legend-dot {
    content: ''; display: inline-block; width: 6px; height: 6px;
    border-radius: 50%; background: var(--mint); flex: none;
  }
  .state[data-state='loading']::before, .state[data-state='saving']::before { background: #f2cf82; }
  .state[data-state='error']::before { background: var(--warm); }
  .icon { color: var(--muted); border-color: var(--line); }
  .icon:hover, .quiet:hover { background: #2b312a; color: var(--ink); }
  .content {
    min-height: 0; overflow: auto; overscroll-behavior: contain;
    scrollbar-color: #525d50 transparent; padding: 14px 21px 12px;
  }
  .toolbar, .scope-area, .idle-area { display: flex; align-items: center; min-width: 0; gap: 9px; }
  .toolbar { justify-content: space-between; gap: 12px; margin-bottom: 15px; }
  .scope-area { flex: 1; }
  .segmented {
    display: inline-flex; gap: 2px; padding: 3px; flex: none;
    background: var(--well); border: 1px solid var(--line); border-radius: 10px;
  }
  .segmented button {
    min-height: 30px; padding: 0 10px; border-radius: 6px;
    font-size: 12px; color: var(--muted); white-space: nowrap;
  }
  .segmented button:not([aria-disabled='true']):hover { color: var(--ink); }
  .segmented button[aria-disabled='true'] { color: var(--subtle); cursor: not-allowed; }
  .segmented button[aria-pressed='true'] {
    background: #304439; border-color: #456654; color: #d6fce3; font-weight: 650;
  }
  .subject {
    min-width: 0; max-width: 100%; overflow: hidden; text-overflow: ellipsis;
    white-space: nowrap; color: var(--muted); font-size: 12px;
  }
  .subject[data-redundant] { display: none; }
  .idle-area { flex: none; gap: 7px; color: var(--muted); font-size: 12px; }
  select {
    min-height: 36px; max-width: 100%; padding: 0 7px;
    border: 1px solid var(--line); border-radius: 8px; background: var(--well); color: var(--ink);
    cursor: pointer;
  }
  .notice {
    display: flex; align-items: center; justify-content: space-between; gap: 10px;
    margin-bottom: 14px; padding: 9px 11px; border: 1px solid #435747;
    border-radius: 10px; background: #202c23; color: #d1e3d1; font-size: 12px;
    overflow-wrap: anywhere;
  }
  .notice[data-kind='error'] { border-color: #6b4c3d; background: #2d231e; color: #f5d5c2; }
  .notice strong { margin-inline-end: 6px; font-weight: 700; }
  .quiet { padding: 0 9px; border-color: var(--line); color: var(--ink); white-space: nowrap; font-size: 12px; }
  .notice .quiet { border-color: currentColor; color: inherit; flex: none; }
  .section-head {
    display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 7px;
  }
  .section-head h2 { font-size: 13px; font-weight: 680; }
  .caption { color: var(--subtle); font-size: 11px; }
  .metrics {
    display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1px;
    overflow: hidden; border: 1px solid var(--line); border-radius: 13px; background: var(--line);
  }
  .metric { min-width: 0; padding: 9px 12px 10px; background: var(--card); }
  .metric dt { color: var(--muted); font-size: 12px; }
  .metric-value {
    width: fit-content; max-width: 100%; margin-top: 2px;
    font-size: clamp(16px, 2.35vw, 25px); font-weight: 730; line-height: 1.2;
    letter-spacing: -.055em; overflow-wrap: anywhere;
  }
  .metric:first-child .metric-value { color: var(--mint); }
  .metric-note { margin-top: 4px; color: var(--subtle); font-size: 11px; font-variant-numeric: tabular-nums; }
  .lifetime { margin-top: 12px; }
  .lifetime-head { align-items: center; }
  .lifetime-info { display: flex; align-items: center; justify-content: end; gap: 7px; text-align: right; }
  .lifetime-info button { min-height: 28px; }
  .lifetime-grid {
    display: grid; grid-template-columns: 1.2fr 1fr .8fr; gap: 1px;
    border: 1px solid var(--line); border-radius: 13px; overflow: hidden; background: var(--line);
  }
  .lifetime-metric { min-width: 0; padding: 7px 12px 8px; background: var(--card); }
  .lifetime-metric dt { color: var(--muted); font-size: 11px; }
  .lifetime-metric dd { color: var(--ink); font-size: clamp(14px, 2vw, 19px); }
  .lifetime-metric:first-child dd { color: var(--mint); }
  .workspace {
    display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); align-items: start;
    gap: 12px; margin-top: 14px;
  }
  .card { min-width: 0; padding: 12px; border: 1px solid var(--line); border-radius: 16px; background: var(--card); }
  .card-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .card-head h2 { margin-top: 3px; font-size: 17px; line-height: 1.25; }
  .month-controls { display: flex; align-items: center; gap: 4px; }
  .weekdays, .calendar { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 3px; }
  .weekdays { margin: 9px 0 3px; text-align: center; color: var(--subtle); font-size: 11px; }
  .day {
    display: flex; flex-direction: column; align-items: flex-start; justify-content: space-between;
    min-width: 0; height: 47px; padding: 3px 4px 4px; border-radius: 7px;
    text-align: left; line-height: 1.05; background: #1a1d19; color: var(--muted);
  }
  .day:not(:disabled):hover { border-color: #728d79; background: #2b382e; }
  .day .day-number { color: var(--ink); font-size: 12px; font-weight: 650; }
  .day[aria-current='date'] .day-number { display: inline-flex; align-items: center; gap: 3px; color: var(--mint); }
  .day[aria-current='date'] .day-number::after {
    content: ''; width: 4px; height: 4px; border-radius: 50%; background: currentColor;
  }
  .day[data-logged] { background: #253229; }
  .day[data-logged] .day-time { color: #d0f6da; }
  .day[aria-pressed='true'] { border-color: #a3e5b9; background: #324a39; }
  .day[aria-pressed='true']:focus-visible { outline: 2px solid var(--ink); }
  .day[data-outside] { background: transparent; pointer-events: none; }
  .day[data-outside] .day-number { color: #778072; }
  .day-readout { display: grid; gap: 2px; white-space: nowrap; }
  .day-time { color: var(--subtle); font: 700 11px/1 var(--mono); letter-spacing: -.05em; }
  .day-peak { color: var(--muted); font-size: 10px; font-variant-numeric: tabular-nums; letter-spacing: -.04em; }
  .cal-note { display: flex; align-items: center; gap: 6px; margin-top: 8px; min-height: 16px; color: var(--subtle); font-size: 11px; }
  .cal-note .legend-dot { opacity: .78; }
  .day-tag {
    border: 1px solid var(--line); border-radius: 999px; padding: 3px 8px;
    color: var(--muted); font-size: 11px; white-space: nowrap;
  }
  .detail-summary { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin: 11px 0 13px; }
  .detail-metric { min-width: 0; padding: 7px 9px; border-radius: 9px; background: var(--well); }
  .detail-metric dt { color: var(--muted); font-size: 11px; }
  .detail-metric dd { color: var(--ink); font-size: 16px; font-weight: 680; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
  .detail-metric:first-child dd { color: var(--mint); }
  .chart-head { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 2px 8px; }
  .chart-head h3 { font-size: 12px; font-weight: 680; }
  .peak { color: var(--muted); font-variant-numeric: tabular-nums; font-size: 11px; }
  .plot-row { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 6px; margin-top: 8px; }
  .y-axis { display: flex; flex-direction: column; justify-content: space-between; align-items: flex-end; height: 77px; color: var(--subtle); font-size: 10px; }
  .plot-wrap { min-width: 0; }
  .plot {
    position: relative; display: grid; grid-template-columns: repeat(24, minmax(0, 1fr)); gap: 2px; height: 77px;
    background: repeating-linear-gradient(to top, #3a4138 0 1px, transparent 1px 25%); border-top: 1px solid #3a4138;
  }
  .bar { position: relative; min-width: 0; }
  .bar[data-selected] { background: rgb(168 240 197 / .09); }
  .bar::after {
    content: ''; position: absolute; inset: auto 0 0; height: max(2px, var(--level, 0%));
    border-radius: 2px 2px 0 0; background: #4d5850;
  }
  .bar[data-active]::after { background: #609b78; }
  .bar[data-peak]::after { background: #87cca2; }
  .bar[data-selected]::after { background: var(--mint); }
  .plot input {
    position: absolute; inset: 0; width: 100%; height: 100%; margin: 0;
    appearance: none; opacity: 0; cursor: ew-resize; touch-action: pan-y;
  }
  .plot input::-webkit-slider-runnable-track { height: 100%; }
  .plot input::-moz-range-track { height: 100%; }
  .plot input::-webkit-slider-thumb { appearance: none; width: 11px; height: 100%; }
  .plot input::-moz-range-thumb { width: 11px; height: 100%; border: 0; }
  .plot input:disabled { cursor: default; }
  .plot:focus-within { outline: 2px solid var(--mint); outline-offset: 2px; }
  .x-axis { display: flex; justify-content: space-between; margin-top: 3px; color: var(--subtle); font-size: 10px; }
  .chart-readout {
    display: flex; align-items: baseline; justify-content: space-between; gap: 6px;
    margin-top: 7px; padding-top: 8px; border-top: 1px solid var(--line); color: var(--muted); font-size: 12px;
  }
  .chart-readout strong { color: var(--ink); font-variant-numeric: tabular-nums; text-align: right; }
  .chart-help { margin-top: 3px; color: var(--subtle); font-size: 11px; }
  .footnote { margin-top: 10px; color: var(--subtle); font-size: 11px; text-align: right; }
  @media (max-width: 670px) {
    .workspace { grid-template-columns: minmax(0, 1fr); }
    .day { height: 48px; }
  }
  @media (max-width: 460px) {
    dialog { padding: max(6px, env(safe-area-inset-top)) max(6px, env(safe-area-inset-right)) max(6px, env(safe-area-inset-bottom)) max(6px, env(safe-area-inset-left)); }
    .panel { border-radius: 16px; }
    .mast { padding: 9px 10px; gap: 8px; }
    .mark { width: 34px; height: 34px; border-radius: 9px; }
    h1 { font-size: 19px; }
    .content { padding: 10px 9px; }
    .toolbar { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 5px 6px; margin-bottom: 11px; }
    .scope-area { display: contents; }
    .segmented { grid-area: 1 / 1; justify-self: start; }
    .subject { grid-area: 2 / 1 / auto / -1; }
    .idle-area { grid-area: 1 / 2; }
    .metric { padding: 8px 5px; }
    .metric-value { font-size: clamp(14px, 4vw, 18px); }
    .lifetime-metric { padding-inline: 7px; }
    .lifetime-metric dd { font-size: clamp(13px, 3.9vw, 17px); }
    .card { padding: 9px; }
    .card-head { gap: 5px; }
    .card-head h2 { font-size: 15px; }
    #footprint-month { white-space: nowrap; }
    .month-controls { gap: 3px; }
    .month-controls .quiet { padding-inline: 6px; }
    .day { padding-inline: 2px; }
    .day-time { font-size: 10px; }
    .day-peak { font-size: 9px; }
  }
  @media (pointer: coarse) {
    .icon, .quiet, select { min-height: 44px; }
    .icon { min-width: 44px; }
    .segmented button { min-height: 38px; }
    .lifetime-info button { min-height: 44px; }
  }
  @media (forced-colors: active) {
    .day[aria-pressed='true'], .segmented button[aria-pressed='true'] { border-color: Highlight; }
    .bar[data-active]::after { forced-color-adjust: none; background: GrayText; }
    .bar[data-selected]::after { forced-color-adjust: none; background: Highlight; }
    .plot:focus-within { outline-color: Highlight; }
  }
`;

    const icon = (path) => `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
    const PERIODS = [['day', '今日'], ['week', '本周'], ['month', '本月'], ['year', '今年']];
    const LIFETIME_METRICS = [['activeMs', '活跃时长'], ['generationMs', '生成用时'], ['chatDays', '聊天天数']];
    const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'];
    const IDLE_OPTIONS = [15_000, 30_000, 60_000, 90_000, 120_000, 180_000, 300_000];
    const STATUS = { loading: '读取中', ready: '记录就绪', saving: '保存中', error: '存取异常' };
    const ZERO_HOURS = Array(24).fill(0);
    const HOUR_SCALES = [1, 2, 5, 10, 15, 30, 60].map((minutes) => minutes * 60_000);
    const DATE_STEP = 86_400_000;

    const MARKUP = `
  <dialog aria-labelledby="footprint-title" aria-modal="true" lang="zh-CN">
    <div class="panel">
      <header class="mast">
        <span class="mark" aria-hidden="true">${icon('M3 16h4l3-9 4 12 3-7h4')}</span>
        <div class="brand"><p class="eyebrow">FOOTPRINT</p><h1 id="footprint-title">使用足迹</h1></div>
        <span class="state" aria-hidden="true"></span><span class="sr-only status-live" role="status"></span>
        <button type="button" class="icon close" aria-label="关闭使用足迹" autofocus>${icon('m6 6 12 12M18 6 6 18')}</button>
      </header>
      <div class="content" role="region" aria-label="统计面板" tabindex="0">
        <div class="toolbar">
          <div class="scope-area">
            <div class="segmented" role="group" aria-label="统计范围">
              <button type="button" data-scope="all" aria-pressed="true">全部</button>
              <button type="button" data-scope="current" aria-pressed="false">当前角色</button>
            </div>
            <span class="subject"></span>
          </div>
          <label class="idle-area"><span>空闲阈值</span><select aria-describedby="footprint-idle-help"></select></label>
          <span id="footprint-idle-help" class="sr-only">超过阈值未操作时，暂停计入活跃时长。此设置仅本次页面有效。</span>
        </div>
        <div class="notice" hidden>
          <p><strong></strong><span></span></p><button type="button" class="quiet retry" hidden>重试</button>
        </div>
        <section aria-labelledby="footprint-overview">
          <div class="section-head"><h2 id="footprint-overview">活跃时长概览</h2><span class="caption">以今天为基准</span></div>
          <dl class="metrics">${PERIODS.map(([key, label]) => `<div class="metric" data-period="${key}"><dt>${label}</dt><dd class="metric-value mono"><span aria-hidden="true"></span><span class="sr-only"></span></dd><dd class="metric-note"></dd></div>`).join('')}</dl>
        </section>
        <section class="lifetime" aria-labelledby="footprint-lifetime">
          <div class="section-head lifetime-head"><h2 id="footprint-lifetime" tabindex="-1">累计使用</h2><div class="lifetime-info"><span class="caption lifetime-caption" role="status"></span><button type="button" class="quiet lifetime-retry" hidden>重试累计</button></div></div>
          <dl class="lifetime-grid">${LIFETIME_METRICS.map(([key, label]) => `<div class="lifetime-metric" data-lifetime="${key}"><dt>${label}</dt><dd class="metric-value mono"><span aria-hidden="true"></span><span class="sr-only"></span></dd></div>`).join('')}</dl>
        </section>
        <div class="workspace">
          <section class="card" aria-labelledby="footprint-month">
            <div class="card-head">
              <div><p class="eyebrow" aria-hidden="true">CALENDAR</p><h2 id="footprint-month" aria-live="polite"></h2></div>
              <div class="month-controls">
                <button type="button" class="icon prev" aria-label="上个月">${icon('m15 5-7 7 7 7')}</button>
                <button type="button" class="quiet today">回到今天</button>
                <button type="button" class="icon next" aria-label="下个月">${icon('m9 5 7 7-7 7')}</button>
              </div>
            </div>
            <p id="footprint-calendar-help" class="sr-only">日历从周一开始。用方向键在当月移动焦点，按空格或回车查看当天明细。</p>
            <div class="weekdays" aria-hidden="true">${WEEKDAYS.map((day) => `<span>${day}</span>`).join('')}</div>
            <div class="calendar" role="group" aria-labelledby="footprint-month" aria-describedby="footprint-calendar-help">
              ${Array.from({ length: 42 }, () => '<button type="button" class="day" tabindex="-1" hidden><span class="day-number"></span><span class="day-readout"><span class="day-time"></span><span class="day-peak"></span></span></button>').join('')}
            </div>
            <p class="cal-note"><span class="legend-dot" aria-hidden="true"></span><span></span></p>
          </section>
          <section class="card" aria-labelledby="footprint-day">
            <div class="card-head">
              <div><p class="eyebrow" aria-hidden="true">DAILY DETAIL</p><h2 id="footprint-day" aria-live="polite"></h2></div><span class="day-tag"></span>
            </div>
            <dl class="detail-summary">
              <div class="detail-metric"><dt>活跃时长</dt><dd class="detail-active"></dd></div>
              <div class="detail-metric"><dt>生成用时</dt><dd class="detail-generation"></dd></div>
            </dl>
            <div class="chart-head"><h3>24 小时分布</h3><span class="peak"></span></div>
            <div class="plot-row">
              <div class="y-axis" aria-hidden="true"><span class="scale"></span><span class="mono">0</span></div>
              <div class="plot-wrap">
                <div class="plot">
                  ${Array.from({ length: 24 }, () => '<span class="bar" aria-hidden="true"></span>').join('')}
                  <input type="range" min="0" max="23" value="0" step="1" aria-label="逐小时查看活跃时长" aria-describedby="footprint-hour-help">
                </div>
                <div class="x-axis mono" aria-hidden="true"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>
              </div>
            </div>
            <p class="chart-readout"><span></span><strong></strong></p>
            <p id="footprint-hour-help" class="chart-help">拖动图表或用方向键查看每小时用时。</p>
          </section>
        </div>
        <p class="footnote">空闲阈值仅本次页面有效 · 北京时间 UTC+8</p>
      </div>
    </div>
  </dialog>
`;

    function idleLabel(ms) {
      const seconds = ms / 1000;
      if (!seconds || !Number.isInteger(seconds)) return `${ms} 毫秒`;
      return seconds % 60 === 0 ? `${seconds / 60} 分钟` : `${seconds} 秒`;
    }

    const pad = (number) => String(number).padStart(2, '0');
    const peakValid = (hour) => Number.isInteger(hour) && hour >= 0 && hour < 24;
    const shortHour = (hour) => `${pad(hour)}–${pad(hour + 1)}时`;
    const fullHour = (hour) => `${pad(hour)}:00–${hour === 23 ? '次日 00:00' : `${pad(hour + 1)}:00`}`;
    const hasRecord = (day) => Boolean(day && (positive(day.activeMs) || positive(day.generationMs) || day.chat));

    function monthLayout(month) {
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month ?? '')) return null;
      const [year, number] = month.split('-').map(Number);
      const date = new Date(0);
      const first = date.setUTCFullYear(year, number - 1, 1);
      const offset = (date.getUTCDay() + 6) % 7;
      const count = (date.setUTCMonth(number) - first) / DATE_STEP;
      return { year, number, first, offset, count, slots: Math.ceil((offset + count) / 7) * 7 };
    }

    function text(node, value) {
      if (node.textContent !== value) node.textContent = value;
    }

    function attr(node, name, value) {
      if (value === null) {
        if (node.hasAttribute(name)) node.removeAttribute(name);
      } else if (node.getAttribute(name) !== value) node.setAttribute(name, value);
    }

    function flag(node, name, value) {
      if (node.hasAttribute(name) !== value) node.toggleAttribute(name, value);
    }

    function focus(node) {
      node?.focus({ preventScroll: true });
    }

    function deepestActive(document) {
      let node = document.activeElement;
      while (node?.shadowRoot?.activeElement) node = node.shadowRoot.activeElement;
      return node;
    }

    function createFootprintUI({ document, onAction = () => {}, onClose = () => {} }) {
      const host = document.createElement('div');
      const root = host.attachShadow({ mode: 'open' });
      root.innerHTML = `<style>${CSS}</style>${MARKUP}`;
      const pick = (selector) => root.querySelector(selector);
      const all = (selector) => Array.from(root.querySelectorAll(selector));
      const dialog = pick('dialog');
      const content = pick('.content');
      const closeButton = pick('.close');
      const state = pick('.state');
      const live = pick('.status-live');
      const subject = pick('.subject');
      const scopeButtons = all('[data-scope]');
      const idle = pick('select');
      const notice = pick('.notice');
      const noticeTitle = pick('.notice strong');
      const noticeBody = pick('.notice p span');
      const retry = pick('.retry');
      const metrics = all('.metric').map((node) => ({
        key: node.dataset.period, value: node.querySelector('.metric-value span'), full: node.querySelector('.metric-value .sr-only'), note: node.querySelector('.metric-note'),
      }));
      const lifetimeHeading = pick('#footprint-lifetime');
      const lifetimeCaption = pick('.lifetime-caption');
      const lifetimeRetry = pick('.lifetime-retry');
      const lifetimeMetrics = all('[data-lifetime]').map(node => ({
        key: node.dataset.lifetime, value: node.querySelector('[aria-hidden]'), full: node.querySelector('.sr-only'),
      }));
      const monthTitle = pick('#footprint-month');
      const todayButton = pick('.today');
      const calendar = pick('.calendar');
      const days = all('.day').map((button) => ({
        button, number: button.querySelector('.day-number'), time: button.querySelector('.day-time'), peak: button.querySelector('.day-peak'),
      }));
      const calendarNote = pick('.cal-note span:last-child');
      const dayTitle = pick('#footprint-day');
      const dayTag = pick('.day-tag');
      const detailActive = pick('.detail-active');
      const detailGeneration = pick('.detail-generation');
      const peakLabel = pick('.peak');
      const yScale = pick('.scale');
      const readoutLabel = pick('.chart-readout span');
      const readoutValue = pick('.chart-readout strong');
      const bars = all('.bar');
      const slider = pick('input');
      const chartHelp = pick('.chart-help');
      let model = {};
      let layout;
      let renderedMonth;
      let requestedDay = null;
      let lastDetailContext;
      let inspectedHour = null;
      let detail;
      let returnFocus;
      let opened = false;
      let destroyed = false;
      let backdropDown = false;
      let customIdle;

      function addIdleOption(ms) {
        const option = document.createElement('option');
        option.value = String(ms);
        text(option, idleLabel(ms));
        const next = Array.from(idle.options).find((item) => Number(item.value) > ms);
        idle.insertBefore(option, next ?? null);
        return option;
      }
      IDLE_OPTIONS.forEach(addIdleOption);

      function renderStatus(unavailable, anyRecords) {
        const key = Object.hasOwn(STATUS, model.status?.state) ? model.status.state : 'ready';
        const message = typeof model.status?.message === 'string' ? model.status.message : '';
        attr(state, 'data-state', key);
        attr(state, 'title', message || null);
        text(state, STATUS[key]);
        text(live, `${STATUS[key]}${message ? `：${message}` : ''}`);
        let kind = '';
        let heading = '';
        let body = '';
        if (key === 'error') {
          kind = 'error'; heading = '统计暂时无法同步'; body = message || '请重试，或稍后再打开面板。';
        } else if (key === 'loading' && !anyRecords) {
          kind = 'info'; heading = '正在读取足迹'; body = message || '历史统计读取完成后会自动显示。';
        } else if (unavailable) {
          kind = 'info'; heading = '未打开会话'; body = '打开一个角色或群聊来查看对应的足迹，或切换到「全部」。';
        } else if (!anyRecords && model.lifetimeState === 'ready' && model.month === model.today?.slice(0, 7) && (key === 'ready' || key === 'saving')) {
          kind = 'info'; heading = '暂无使用足迹'; body = '开始聊天或在酒馆中互动，活跃时长会自动出现在这里。';
        }
        if (root.activeElement === retry && key !== 'error') focus(closeButton);
        flag(notice, 'hidden', !kind);
        attr(notice, 'data-kind', kind || null);
        text(noticeTitle, heading);
        text(noticeBody, body);
        flag(retry, 'hidden', key !== 'error');
      }

      function dayButton(key) {
        return days.find(({ button }) => !button.hidden && button.dataset.day === key)?.button;
      }

      function setDayTabStop(target) {
        for (const { button } of days) {
          const index = button === target ? 0 : -1;
          if (button.tabIndex !== index) button.tabIndex = index;
        }
      }

      function renderCalendar(records, blocked) {
        const active = root.activeElement;
        const hadCalendarFocus = calendar.contains(active);
        const sameMonth = renderedMonth === model.month;
        if (!sameMonth) layout = monthLayout(model.month);
        renderedMonth = model.month;
        text(monthTitle, layout ? `${layout.year} 年 ${layout.number} 月` : '月历');
        let loggedDays = 0;
        days.forEach(({ button, number, time, peak }, index) => {
          const visible = Boolean(layout && index < layout.slots);
          flag(button, 'hidden', !visible);
          if (!visible) {
            attr(button, 'data-day', null);
            attr(button, 'aria-current', null);
            attr(button, 'aria-pressed', null);
            return;
          }
          const day = index + 1 - layout.offset;
          const inside = day >= 1 && day <= layout.count;
          const key = inside ? `${model.month}-${pad(day)}` : null;
          const entry = inside ? records[key] : null;
          const logged = hasRecord(entry);
          if (logged) loggedDays += 1;
          const activeMs = positive(entry?.activeMs);
          const hour = peakValid(entry?.peakHour) ? entry.peakHour : null;
          const today = inside && key === model.today;
          if (button.disabled !== !inside) button.disabled = !inside;
          flag(button, 'data-outside', !inside);
          flag(button, 'data-logged', logged);
          attr(button, 'data-day', key);
          attr(button, 'aria-hidden', inside ? null : 'true');
          attr(button, 'aria-current', today ? 'date' : null);
          attr(button, 'aria-pressed', inside ? String(key === model.selectedDay) : null);
          const date = inside ? day : new Date(layout.first + (day - 1) * DATE_STEP).getUTCDate();
          text(number, String(date));
          const showTime = inside && !blocked;
          text(time, showTime && activeMs ? duration(activeMs, true) : showTime && (logged || key <= model.today) ? '—' : '');
          text(peak, hour === null || blocked ? '' : shortHour(hour));
          const summary = blocked ? '暂无统计' : logged ? `活跃时长 ${duration(activeMs)}${entry.chat ? '，有聊天' : ''}${hour !== null ? `，峰值 ${fullHour(hour)}` : ''}` : '无记录';
          attr(button, 'aria-label', inside ? `${layout.year}年${layout.number}月${day}日${today ? '，今天' : ''}，${summary}` : null);
        });
        const tabStop = (sameMonth && hadCalendarFocus && !active.hidden && !active.disabled ? active : null)
          ?? dayButton(requestedDay) ?? dayButton(model.selectedDay) ?? dayButton(model.today)
          ?? days.find(({ button }) => !button.hidden && !button.disabled)?.button;
        requestedDay = null;
        setDayTabStop(tabStop);
        if (hadCalendarFocus && (active !== tabStop || root.activeElement !== tabStop)) focus(tabStop ?? todayButton);
        text(calendarNote, blocked ? '暂无可显示的月历统计' : loggedDays ? `${loggedDays} 天有记录 · 卡片显示活跃时长和峰值时段` : '本月暂无记录');
      }

      function renderHour() {
        const { hours, peak, available, emptyLabel } = detail;
        const hour = inspectedHour ?? peak;
        const value = hour === null ? 0 : hours[hour];
        const hourText = hour === null ? '' : fullHour(hour);
        const rangeValue = String(hour ?? 0);
        if (slider.value !== rangeValue) slider.value = rangeValue;
        attr(slider, 'aria-valuetext', `${fullHour(hour ?? 0)}，${available ? duration(value) : '暂无统计'}`);
        bars.forEach((bar, i) => flag(bar, 'data-selected', available && i === hour));
        text(readoutLabel, available && hourText ? hourText : emptyLabel);
        text(readoutValue, available && hourText ? duration(value) : '—');
      }

      function renderDetail(records, blocked) {
        const date = model.selectedDay;
        const subjectId = model.scope === 'current' ? model.currentSubject?.id : null;
        const context = JSON.stringify([date, model.scope, subjectId]);
        if (context !== lastDetailContext) inspectedHour = null;
        lastDetailContext = context;
        const day = Number(date?.slice(-2));
        const thisMonth = layout && date?.slice(0, -3) === model.month && day >= 1 && day <= layout.count;
        const available = Boolean(thisMonth && !blocked);
        const entry = available ? records[date] : undefined;
        const hours = entry?.hours ? Array.from({ length: 24 }, (_, i) => positive(entry.hours[i])) : ZERO_HOURS;
        const highest = Math.max(...hours);
        const peak = peakValid(entry?.peakHour) ? entry.peakHour : null;
        const scale = HOUR_SCALES.find((ms) => ms >= highest) ?? highest;
        detail = { hours, peak, available, emptyLabel: available ? hasRecord(entry) ? '当日暂无有效时段' : '当日暂无记录' : '暂无可显示的数据' };
        text(dayTitle, thisMonth ? `${layout.number} 月 ${day} 日` : '单日明细');
        text(dayTag, thisMonth ? date === model.today ? '今天' : `周${WEEKDAYS[(layout.offset + day - 1) % 7]}` : '请选择日期');
        text(detailActive, available ? duration(entry?.activeMs) : '—');
        text(detailGeneration, available ? duration(entry?.generationMs) : '—');
        text(peakLabel, available && peak !== null ? `峰值 ${fullHour(peak)}` : '无峰值');
        text(yScale, `${Math.round(scale / 60_000)} 分`);
        if (!available && root.activeElement === slider) focus(closeButton);
        if (slider.disabled !== !available) slider.disabled = !available;
        flag(chartHelp, 'hidden', !available);
        bars.forEach((bar, i) => {
          const level = `${(hours[i] / scale) * 100}%`;
          if (bar.style.getPropertyValue('--level') !== level) bar.style.setProperty('--level', level);
          flag(bar, 'data-active', hours[i] > 0);
          flag(bar, 'data-peak', i === peak && hours[i] > 0);
        });
        renderHour();
      }

      let renderedCalendar = null;
      let renderedDetail = null;
      function update(nextModel) {
        if (destroyed) return;
        model = nextModel ?? {};
        const isCurrent = model.scope === 'current';
        const unavailable = isCurrent && !model.currentSubject;
        const records = unavailable ? {} : model.calendar ?? {};
        const periods = unavailable ? {} : model.periods ?? {};
        const anyRecords = Object.values(records).some(hasRecord)
          || Object.values(periods).some((period) => period && (period.activeMs > 0 || period.generationMs > 0 || period.chatDays > 0));
        const blocked = unavailable || ((model.status?.state === 'loading' || model.status?.state === 'error') && !anyRecords);
        for (const button of scopeButtons) {
          const currentButton = button.dataset.scope === 'current';
          if (currentButton) text(button, model.currentSubject?.type === 'group' ? '当前群聊' : '当前角色');
          const disabled = currentButton && !model.currentSubject && !isCurrent;
          attr(button, 'aria-pressed', String(currentButton === isCurrent));
          attr(button, 'aria-disabled', disabled ? 'true' : null);
          attr(button, 'title', disabled ? '请先打开一个角色或群聊' : null);
        }
        const subjectLabel = !model.currentSubject ? '未打开会话' : isCurrent ? model.currentSubject.name || '未命名会话' : '所有会话';
        text(subject, subjectLabel);
        flag(subject, 'data-redundant', !isCurrent && Boolean(model.currentSubject));
        attr(subject, 'title', subjectLabel);
        const ms = Number.isFinite(model.idleMs) && model.idleMs >= 0 ? model.idleMs : 90_000;
        if (customIdle && customIdle.value !== String(ms)) { customIdle.remove(); customIdle = null; }
        if (!IDLE_OPTIONS.includes(ms) && !customIdle) customIdle = addIdleOption(ms);
        if (idle.value !== String(ms)) idle.value = String(ms);
        const lifetime = unavailable ? null : model.lifetime;
        renderStatus(unavailable, anyRecords || Boolean(lifetime && (lifetime.activeMs || lifetime.generationMs || lifetime.chatDays)));
        for (const metric of metrics) {
          const period = periods[metric.key];
          text(metric.value, blocked || !period ? '—' : duration(period.activeMs, true));
          text(metric.full, blocked || !period ? '暂无统计' : duration(period.activeMs));
          text(metric.note, blocked || !period ? '暂无统计' : `聊天 ${positive(period.chatDays)} 天`);
        }
        const historyFailed = !unavailable && model.lifetimeState === 'error';
        text(lifetimeCaption, unavailable ? '未打开会话' : historyFailed ? '部分记录未能读取' : lifetime ? '历年合计 · 自启用起' : '正在读取累计…');
        if (root.activeElement === lifetimeRetry && !historyFailed) focus(lifetimeHeading);
        flag(lifetimeRetry, 'hidden', !historyFailed);
        for (const metric of lifetimeMetrics) {
          const value = lifetime?.[metric.key];
          const days = metric.key === 'chatDays';
          text(metric.value, value == null ? '—' : days ? `${value} 天` : duration(value, true));
          text(metric.full, value == null ? '暂无统计' : days ? `${value} 天` : duration(value));
        }
        const calendarState = [records, blocked, model.month, model.today, model.selectedDay];
        if (!renderedCalendar || calendarState.some((value, i) => value !== renderedCalendar[i])) {
          renderCalendar(records, blocked);
          renderedCalendar = calendarState;
        }
        const detailState = [records[model.selectedDay], blocked, model.selectedDay, model.today, model.scope, model.currentSubject?.id];
        if (!renderedDetail || detailState.some((value, i) => value !== renderedDetail[i])) {
          renderDetail(records, blocked);
          renderedDetail = detailState;
        }
      }

      for (const button of scopeButtons) button.addEventListener('click', () => {
        if (button.getAttribute('aria-disabled') !== 'true') onAction({ type: 'scope', scope: button.dataset.scope });
      });
      pick('.prev').addEventListener('click', () => onAction({ type: 'month', delta: -1 }));
      pick('.next').addEventListener('click', () => onAction({ type: 'month', delta: 1 }));
      todayButton.addEventListener('click', () => onAction({ type: 'today' }));
      retry.addEventListener('click', () => onAction({ type: 'retry' }));
      lifetimeRetry.addEventListener('click', () => onAction({ type: 'retry-history' }));
      idle.addEventListener('change', () => onAction({ type: 'idle', ms: Number(idle.value) }));
      slider.addEventListener('input', () => {
        inspectedHour = Number(slider.value);
        renderHour();
      });
      calendar.addEventListener('focusin', (event) => {
        if (event.target.dataset.day) setDayTabStop(event.target);
      });
      calendar.addEventListener('click', (event) => {
        const button = event.target.closest('.day[data-day]');
        if (!button) return;
        requestedDay = button.dataset.day;
        setDayTabStop(button);
        onAction({ type: 'day', day: requestedDay });
      });
      calendar.addEventListener('keydown', (event) => {
        if (!layout || !event.target.dataset.day || event.ctrlKey || event.metaKey || event.altKey) return;
        const index = days.findIndex(({ button }) => button === event.target);
        let next;
        switch (event.key) {
          case 'ArrowLeft': next = index - 1; break;
          case 'ArrowRight': next = index + 1; break;
          case 'ArrowUp': next = index - 7; break;
          case 'ArrowDown': next = index + 7; break;
          case 'Home': next = index - index % 7; break;
          case 'End': next = index + 6 - index % 7; break;
          default: return;
        }
        event.preventDefault();
        event.stopPropagation();
        const target = days[Math.max(layout.offset, Math.min(layout.offset + layout.count - 1, next))].button;
        target.focus();
      });

      function close() {
        if (!opened) return;
        opened = false;
        backdropDown = false;
        if (dialog.open && typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
        host.removeAttribute('data-open');
        if (returnFocus?.isConnected) focus(returnFocus);
        returnFocus = null;
        onClose();
      }

      closeButton.addEventListener('click', close);
      dialog.addEventListener('cancel', (event) => { event.preventDefault(); close(); });
      dialog.addEventListener('pointerdown', (event) => { backdropDown = event.target === dialog; });
      dialog.addEventListener('click', (event) => {
        if (event.target === dialog && backdropDown) close();
        backdropDown = false;
      });
      dialog.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && event.target !== idle && !event.defaultPrevented) {
          event.preventDefault();
          event.stopPropagation();
          close();
          return;
        }
        if (event.key !== 'Tab' || event.defaultPrevented) return;
        const tabbable = all('button, select, input, [tabindex]').filter((node) =>
          !node.disabled && node.tabIndex >= 0 && !node.closest('[hidden]'));
        const end = event.shiftKey ? tabbable[0] : tabbable.at(-1);
        if (end && root.activeElement === end) {
          event.preventDefault();
          (event.shiftKey ? tabbable.at(-1) : tabbable[0]).focus();
        }
      });

      return {
        open(nextModel) {
          if (destroyed) return;
          if (nextModel !== undefined || !renderedMonth) update(nextModel ?? model);
          if (opened) return;
          returnFocus = deepestActive(document);
          if (!host.isConnected) (document.body ?? document.documentElement).append(host);
          host.setAttribute('data-open', '');
          opened = true;
          try { dialog.showModal(); } catch { dialog.setAttribute('open', ''); }
          content.scrollTop = 0;
          focus(closeButton);
        },
        update,
        close,
        destroy() {
          close();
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
    checkDuration(idleMs, 'idleMs');
    checkDuration(maxGapMs, 'maxGapMs');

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
        record = { ...segment, kind: 'active', subject: copySubject(subject) };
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
          const changed = subject?.name !== next?.name || subject?.type !== next?.type;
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
        checkDuration(ms, 'idleMs');
        advance(t);
        idleMs = ms;
        if (lastActivity !== null && (idleMs === 0 || t > lastActivity + idleMs)) stop();
      },
    };
  }

  function shanghaiDayStart(ts) {
    return Math.floor((ts + SHANGHAI_OFFSET) / DAY) * DAY - SHANGHAI_OFFSET;
  }

  function dayKey(ts) {
    return new Date(shanghaiDayStart(ts) + SHANGHAI_OFFSET).toISOString().split('T', 1)[0];
  }

  function monthKey(ts) {
    return dayKey(ts).slice(0, -3);
  }

  function parseMonth(key) {
    const match = /^(\d{4}|[+-]\d{6})-(0[1-9]|1[0-2])$/.exec(key);
    if (!match) throw new RangeError('Expected a month key in yyyy-mm format');
    return [Number(match[1]), Number(match[2]) - 1];
  }

  function monthStart(year, month) {
    return new Date(0).setUTCFullYear(year, month, 1) - SHANGHAI_OFFSET;
  }

  function calendarBounds(year, month, months) {
    return { start: monthStart(year, month), end: monthStart(year, month + months) };
  }

  function monthBounds(key) {
    const [year, month] = parseMonth(key);
    return calendarBounds(year, month, 1);
  }

  function shiftMonth(key, delta) {
    if (!Number.isInteger(delta)) throw new RangeError('Expected an integer month shift');
    const [year, month] = parseMonth(key);
    return monthKey(monthStart(year, month + delta));
  }

  function periodFor(ts, period) {
    const day = shanghaiDayStart(ts);
    const date = new Date(day + SHANGHAI_OFFSET);
    switch (period) {
      case 'day':
        return { start: day, end: day + DAY };
      case 'week': {
        const start = day - ((date.getUTCDay() + 6) % 7) * DAY;
        return { start, end: start + 7 * DAY };
      }
      case 'month':
        return calendarBounds(date.getUTCFullYear(), date.getUTCMonth(), 1);
      case 'year':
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

  function summarize(records, { start, end, subjectId = null }) {
    const result = { activeMs: 0, generationMs: 0, chatDays: 0, days: {} };
    if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end) return result;

    function getDay(ts) {
      const key = dayKey(ts);
      return result.days[key] ??= {
        activeMs: 0,
        generationMs: 0,
        chat: false,
        hours: Array(24).fill(0),
        peakHour: null,
      };
    }

    const spans = { active: [], generation: [] };
    for (const record of records) {
      if (subjectId !== null && record.subject?.id !== subjectId) continue;
      if (record.kind === 'chat') {
        if (record.start >= start && record.start < end) {
          const day = getDay(record.start);
          if (!day.chat) result.chatDays++;
          day.chat = true;
        }
      } else if (record.kind === 'active' || record.kind === 'generation') {
        const from = Math.max(start, record.start);
        const to = Math.min(end, record.end);
        if (from < to) spans[record.kind].push([from, to]);
      }
    }

    for (const kind of ['active', 'generation']) {
      const field = `${kind}Ms`;
      for (const [from, to] of union(spans[kind])) {
        result[field] += to - from;
        for (let at = from; at < to;) {
          const midnight = shanghaiDayStart(at);
          const until = Math.min(to, midnight + DAY);
          const day = getDay(midnight);
          day[field] += until - at;
          if (kind === 'active') {
            let hour = Math.floor((at - midnight) / HOUR);
            for (let cursor = at; cursor < until; hour++) {
              const hourEnd = Math.min(until, midnight + (hour + 1) * HOUR);
              day.hours[hour] += hourEnd - cursor;
              cursor = hourEnd;
            }
          }
          at = until;
        }
      }
    }

    for (const day of Object.values(result.days)) {
      let peakMs = 0;
      for (let hour = 0; hour < 24; hour++) {
        if (day.hours[hour] > peakMs) {
          peakMs = day.hours[hour];
          day.peakHour = hour;
        }
      }
    }
    return result;
  }

  const ACCEPTED = {
    send: new Set(['normal', 'regenerate', 'continue']),
    regenerate: new Set(['normal', 'regenerate']),
    swipe: new Set(['swipe', 'regenerate']),
    continue: new Set(['continue']),
    impersonate: new Set(['impersonate']),
  };
  const INTENT_TIMEOUT = 20_000;
  const MESSAGE_TIMEOUT = 90_000;
  const MAX_GENERATION = 6 * 60 * 60 * 1000;

  function subjectFromContext(context) {
    if (!context) return null;
    if (context.groupId != null && context.groupId !== '') {
      const id = String(context.groupId);
      const group = context.groups?.find(group => String(group.id) === id);
      return { id: `group:${id}`, name: group?.name || '群聊', type: 'group' };
    }
    const character = context.characters?.[context.characterId];
    return character?.avatar
      ? { id: `character:${character.avatar}`, name: character.name || '未命名角色', type: 'character' }
      : null;
  }

  function intentFromInput(event, context) {
    if (!event.isTrusted) return null;
    const target = event.target;
    if (event.type === 'click') {
      if (target?.closest?.('#send_but')) return 'send';
      if (target?.closest?.('#option_regenerate')) return 'regenerate';
      if (target?.closest?.('.last_mes .swipe_right')) return 'swipe';
      if (target?.closest?.('#option_continue, #mes_continue')) return 'continue';
      if (target?.closest?.('#option_impersonate, #mes_impersonate')) return 'impersonate';
    }
    if (event.type === 'keydown' && !event.repeat && !event.isComposing && event.keyCode !== 229) {
      if (event.key === 'Enter' && !event.shiftKey && target?.matches?.('#send_textarea')) {
        return context?.shouldSendOnEnter?.() ? 'send' : null;
      }
      if (['Enter', ' '].includes(event.key) && target?.matches?.('#send_but, #option_regenerate, .last_mes .swipe_right, #option_continue, #mes_continue, #option_impersonate, #mes_impersonate')) {
        return intentFromInput({ type: 'click', target, isTrusted: true }, context);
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
      onRecord({ id: makeId(), kind: 'chat', start: time, end: time, subject });
    }

    function complete(time = now()) {
      if (!running) return;
      const { subject, start } = running;
      running = null;
      if (time > start && time - start <= MAX_GENERATION) {
        onRecord({ id: makeId(), kind: 'generation', start, end: time, subject });
      }
    }

    function sameSubject(expected, actual) {
      return expected?.id === actual?.id;
    }

    return {
      markIntent(kind, subject, time = now()) {
        if (!ACCEPTED[kind]) return;
        intent = { kind, subject, time, usedGeneration: false, claimedMessage: false, chatRecorded: false };
      },
      messageSent(message, subject, time = now()) {
        if (!intent || intent.kind !== 'send' || time < intent.time || time - intent.time > MESSAGE_TIMEOUT
          || !message?.is_user || message.is_system || intent.chatRecorded
          || (!sameSubject(intent.subject, subject) && intent.subject !== null)
          || (!intent.claimedMessage && time - intent.time > INTENT_TIMEOUT)) return;
        intent.chatRecorded = true;
        chat(subject ?? intent.subject, time);
      },
      started(type, options, dryRun, subject, time = now()) {
        if (dryRun) return;
        pendingGeneration = null;
        const isGroupChain = groupIntent && sameSubject(groupIntent.subject, subject)
          && time >= groupIntent.time && time - groupIntent.time <= MAX_GENERATION;
        const isGroupContinuation = isGroupChain && type === 'continue';
        const candidate = isGroupChain ? groupIntent : intent;
        if (!candidate || options?.automatic_trigger || options?.quiet_prompt || options?.quietImage
          || (!ACCEPTED[candidate.kind]?.has(type) && !isGroupContinuation)
          || !sameSubject(candidate.subject, subject) && candidate.subject !== null) return;
        if (!isGroupChain && (candidate.usedGeneration || time < candidate.time || time - candidate.time > INTENT_TIMEOUT)) return;
        candidate.claimedMessage = candidate.kind === 'send';
        candidate.usedGeneration = true;
        pendingGeneration = { candidate, subject: candidate.subject ?? subject, time, type };
      },
      afterData(dryRun, time = now()) {
        if (dryRun || !pendingGeneration) return;
        const { candidate, subject, time: startedAt, type } = pendingGeneration;
        pendingGeneration = null;
        if (time < startedAt || time - startedAt > MESSAGE_TIMEOUT) return;
        running = { start: time, subject };
        if ((['regenerate', 'swipe', 'continue'].includes(candidate.kind) || candidate.kind === 'send' && type === 'continue') && !candidate.chatRecorded) {
          candidate.chatRecorded = true;
          chat(subject, time);
        }
      },
      groupStarted(id, type, time = now()) {
        if (!intent || intent.subject?.id !== `group:${String(id)}`
          || time < intent.time || time - intent.time > INTENT_TIMEOUT
          || !ACCEPTED[intent.kind]?.has(type)) return;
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

  const FIRST_MONTH = '2000-01';

  function historyMonths(year) {
    const keys = [];
    for (let key = FIRST_MONTH; key < `${year}-01`; key = shiftMonth(key, 1)) keys.push(key);
    return keys;
  }

  function dashboardMonths(at, displayMonth) {
    const week = periodFor(at, 'week');
    const current = monthKey(at);
    const keys = new Set([displayMonth, current, monthKey(week.start), monthKey(week.end - 1)]);
    for (let key = `${current.slice(0, 4)}-01`; key < current; key = shiftMonth(key, 1)) keys.add(key);
    return [...keys];
  }

  const PERIODS = ['day', 'week', 'month', 'year'];
  const EMPTY_DAYS = Object.freeze({});
  const totals = () => ({ activeMs: 0, generationMs: 0, chatDays: 0 });
  const EMPTY_SUMMARY = Object.freeze({ ...totals(), days: EMPTY_DAYS });

  function createDashboardData(summarizeMonth = summarize) {
    const months = new Map();
    function getMonth(key) {
      if (!months.has(key)) months.set(key, { bounds: monthBounds(key), disk: null, local: new Map(), summaries: new Map() });
      return months.get(key);
    }

    function remember(record) {
      const last = record.kind === 'chat' ? record.start : record.end - 1;
      const endKey = monthKey(last);
      for (let key = monthKey(record.start); key <= endKey; key = shiftMonth(key, 1)) {
        const entry = getMonth(key);
        const start = Math.max(record.start, entry.bounds.start);
        const end = Math.min(record.end, entry.bounds.end);
        const previous = entry.local.get(record.id);
        if (previous && previous.end >= end && previous.subject?.id === record.subject?.id) continue;
        entry.local.set(record.id, { ...record, start, end });
        entry.summaries.clear();
      }
    }

    function replaceMonth(key, records) {
      const entry = getMonth(key);
      entry.disk = records;
      for (const { id, start, end, subject } of records) {
        const local = entry.local.get(id);
        if (local && start <= local.start && end >= local.end && subject?.id === local.subject?.id) entry.local.delete(id);
      }
      entry.summaries.clear();
    }

    function monthSummary(key, subjectId) {
      const entry = months.get(key);
      if (!entry) return EMPTY_SUMMARY;
      if (entry.summaries.has(subjectId)) return entry.summaries.get(subjectId);
      const records = (entry.disk ?? []).concat([...entry.local.values()]);
      const summary = summarizeMonth(records, { ...entry.bounds, subjectId });
      if (subjectId !== null) for (const key of entry.summaries.keys()) if (key !== null) entry.summaries.delete(key);
      entry.summaries.set(subjectId, summary);
      return summary;
    }

    function build(at, displayMonth, subjectId = null, includeLifetime = true) {
      const ranges = PERIODS.map(key => {
        const { start, end } = periodFor(at, key);
        return { key, first: dayKey(start), last: dayKey(end - 1), result: { ...totals(), days: {} } };
      });
      let calendar = EMPTY_DAYS;
      for (const month of dashboardMonths(at, displayMonth)) {
        const { days } = monthSummary(month, subjectId);
        if (month === displayMonth) calendar = days;
        for (const [day, record] of Object.entries(days)) {
          for (const range of ranges) {
            if (day < range.first || day > range.last) continue;
            range.result.activeMs += record.activeMs;
            range.result.generationMs += record.generationMs;
            range.result.chatDays += Number(record.chat);
            range.result.days[day] = record;
          }
        }
      }
      let lifetime = null;
      if (includeLifetime) {
        lifetime = totals();
        const current = monthKey(at);
        for (const key of months.keys()) {
          if (key > current) continue;
          const summary = monthSummary(key, subjectId);
          lifetime.activeMs += summary.activeMs;
          lifetime.generationMs += summary.generationMs;
          lifetime.chatDays += summary.chatDays;
        }
      }
      return { periods: Object.fromEntries(ranges.map(({ key, result }) => [key, result])), calendar, lifetime };
    }

    return {
      remember, replaceMonth, build,
      day: date => monthSummary(date.slice(0, 7), null).days[date],
    };
  }

  const VERSION = 1;
  const PREFIX = `st-usage-footprint-v${VERSION}`;
  const KINDS = new Set(['active', 'generation', 'chat']);

  function validateMonth(key) {
      if (typeof key !== 'string' || key.length !== 7 || !/^\d{4}-(0[1-9]|1[0-2])$/.test(key)) {
          throw new TypeError('Invalid usage month (expected YYYY-MM)');
      }
      return key;
  }

  function filename(key) {
      return `${PREFIX}-${validateMonth(key)}.json`;
  }

  function isObject(value) {
      return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  function isId(value) {
      return typeof value === 'string' && value.length > 0;
  }

  function isTimestamp(value) {
      return Number.isSafeInteger(value) && Math.abs(value) <= 8.64e15;
  }

  function copyRecord(record) {
      if (!isObject(record)) throw new TypeError('Expected a usage record object');
      const { id, kind, start, end, subject } = record;
      if (!isId(id) || !KINDS.has(kind) || !isTimestamp(start) || !isTimestamp(end)
          || (kind === 'chat' ? start !== end : start >= end)) {
          throw new TypeError('Invalid usage record id, kind, or time range');
      }
      if (subject !== null && (!isObject(subject) || !isId(subject.id)
          || typeof subject.name !== 'string' || !isId(subject.type))) {
          throw new TypeError('Invalid usage record subject');
      }
      return { id, kind, start, end, subject: subject === null ? null : {
          id: subject.id,
          name: subject.name,
          type: subject.type,
      } };
  }

  function sameSubject(a, b) {
      return a === b || (a !== null && b !== null && a.id === b.id && a.name === b.name && a.type === b.type);
  }

  function upsert(byId, record) {
      const previous = byId.get(record.id);
      if (previous) {
          if (previous.kind !== record.kind || previous.start !== record.start) {
              throw new TypeError(`Conflicting usage checkpoints for id ${record.id}`);
          }
          if (previous.end > record.end || (previous.end === record.end && sameSubject(previous.subject, record.subject))) {
              return false;
          }
      }
      byId.set(record.id, record);
      return true;
  }

  function partition(records) {
      if (!Array.isArray(records)) throw new TypeError('Expected an array of usage records');
      const months = new Map();
      function add(key, record) {
          if (!months.has(key)) months.set(key, new Map());
          upsert(months.get(key), record);
      }

      for (const input of records) {
          const record = copyRecord(input);
          if (record.kind === 'chat') {
              add(validateMonth(monthKey(record.start)), record);
              continue;
          }
          validateMonth(monthKey(record.end - 1));
          for (let start = record.start; start < record.end;) {
              const key = validateMonth(monthKey(start));
              const { end: monthEnd } = monthBounds(key);
              const end = Math.min(record.end, monthEnd);
              if (!(end > start)) throw new RangeError(`Invalid bounds for usage month ${key}`);
              add(key, { ...record, start, end });
              start = end;
          }
      }
      return months;
  }

  function decodeMonth(data, key) {
      if (!isObject(data) || data.version !== VERSION || !Array.isArray(data.records)) {
          throw new TypeError(`Expected a version ${VERSION} usage file with a records array`);
      }
      const { start, end } = monthBounds(key);
      const byId = new Map();
      for (const input of data.records) {
          const record = copyRecord(input);
          if (record.start < start || record.start >= end || record.end > end || byId.has(record.id)) {
              throw new TypeError('Usage records must be clipped to their file month with unique ids');
          }
          byId.set(record.id, record);
      }
      return byId;
  }

  function encodeMonth(byId) {
      const bytes = new TextEncoder().encode(JSON.stringify({ version: VERSION, records: [...byId.values()] }));
      if (typeof bytes.toBase64 === 'function') return bytes.toBase64();
      const chunks = [];
      for (let offset = 0; offset < bytes.length; offset += 8192) {
          chunks.push(String.fromCharCode(...bytes.subarray(offset, offset + 8192)));
      }
      return btoa(chunks.join(''));
  }

  function createStorage({ fetch, getHeaders, locks = null }) {
      let queue = Promise.resolve();

      async function request(path, options) {
          try {
              return await fetch(path, {
                  credentials: 'same-origin',
                  redirect: 'error',
                  headers: getHeaders(),
                  ...options,
              });
          } catch (cause) {
              throw new Error(`${options.method} ${path} failed`, { cause });
          }
      }

      async function readMonth(key) {
          const path = `/user/files/${filename(key)}`;
          const response = await request(path, { method: 'GET', cache: 'no-store' });
          if (response.status === 404) return new Map();
          if (response.status !== 200) throw new Error(`GET ${path} failed (HTTP ${response.status})`);
          try {
              const bytes = await response.arrayBuffer();
              const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
              return decodeMonth(JSON.parse(text), key);
          } catch (cause) {
              throw new Error(`Invalid or unreadable usage file: ${path}`, { cause });
          }
      }

      async function loadMonth(key, _options = {}) {
          return [...(await readMonth(key)).values()];
      }

      async function findMonths(keys) {
          const paths = [...new Set(keys)].map(key => [key, `user/files/${filename(key)}`]);
          const found = [];
          for (let offset = 0; offset < paths.length; offset += 512) {
              const batch = paths.slice(offset, offset + 512);
              const path = '/api/files/verify';
              const response = await request(path, { method: 'POST', body: JSON.stringify({ urls: batch.map(([, url]) => url) }) });
              if (!response.ok) throw new Error(`POST ${path} failed (HTTP ${response.status})`);
              const result = await response.json();
              if (!isObject(result) || batch.some(([, url]) => typeof result[url] !== 'boolean')) {
                  throw new TypeError('Invalid usage month verification response');
              }
              for (const [key, url] of batch) if (result[url]) found.push(key);
          }
          return found;
      }

      async function writeMonth(key, byId, keepalive) {
          const name = filename(key);
          const path = '/api/files/upload';
          const body = JSON.stringify({ name, data: encodeMonth(byId) });
          const response = await request(path, {
              method: 'POST', body,
              ...(keepalive && body.length < 60_000 ? { keepalive: true } : {}),
          });
          if (!response.ok) throw new Error(`POST ${path} for ${name} failed (HTTP ${response.status})`);
      }

      async function save(records, { keepalive = false } = {}) {
          const months = partition(records);
          if (!months.size) return;

          async function mergeAndWrite() {
              const changed = new Map();
              for (const [key, incoming] of months) {
                  const merged = await readMonth(key);
                  let dirty = false;
                  for (const record of incoming.values()) {
                      if (upsert(merged, record)) dirty = true;
                  }
                  if (dirty) changed.set(key, merged);
              }
              for (const [key, merged] of changed) await writeMonth(key, merged, keepalive);
          }

          function run() {
              return typeof locks?.request === 'function'
                  ? locks.request(PREFIX, { mode: 'exclusive' }, mergeAndWrite)
                  : mergeAndWrite();
          }

          const task = queue.then(run);
          queue = task.catch(() => {});
          await task;
      }

      return { loadMonth, findMonths, save };
  }

  const NAME = '使用足迹';
  const PULSE_MS = 4_000;
  const SAVE_MS = 30_000;
  const RENDER_MS = 1_000;
  const CACHE_MS = 60_000;
  const HISTORY_CACHE_MS = 5 * 60_000;
  const DEFAULT_IDLE_MS = 90_000;
  const MENU_ID = 'st-usage-footprint-menu';
  const PUBLIC_API = 'STUsageFootprint';
  const PUBLIC_EVENT = 'st-usage-footprint';
  const CSS_STATE = `data-${PUBLIC_EVENT}-state`;
  const CSS_METRICS = ['active-ms', 'generation-ms', 'chat-days', 'active-text', 'generation-text']
    .map(key => `--${PUBLIC_EVENT}-today-${key}`);

  function mountFootprint(frame, host, getContext) {
    const doc = host.document;
    const wallNow = () => host.Date.now();
    const events = getContext();
    if (!doc?.body || !events?.eventSource || !events.eventTypes) return;
    if (PUBLIC_API in host || doc.getElementById(MENU_ID)) return;

    let counter = 0;
    const bytes = new Uint8Array(16);
    host.crypto.getRandomValues(bytes);
    const runId = Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('');
    const makeId = () => `${runId}-${(++counter).toString(36)}`;
    const storage = createStorage({
      fetch: host.fetch.bind(host),
      getHeaders: () => events.getRequestHeaders(),
      locks: host.navigator?.locks ?? null,
    });
    const pending = new Map();
    const data = createDashboardData();
    const loadedAt = new Map();
    const loading = new Map();
    const readErrors = new Set();
    const history = new Map();
    let historyTask = null;
    const cleanup = [];
    let write = null;
    let retryAt = 0;
    let writeError = false;
    let scope = 'all';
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
    const enterContext = { shouldSendOnEnter: () => getContext().shouldSendOnEnter?.() };

    const api = Object.freeze({ version: 1, getStats });
    const root = doc.documentElement;
    let publicValues = [];
    let publicDirty = false;
    let publicTimer = null;
    let publicMidnight = null;
    let publicDay = null;

    function record(value) {
      pending.set(value.id, value);
      data.remember(value);
      armSave();
      scheduleRender();
      schedulePublicUpdate(true);
    }
    const tracker = createTracker({ onRecord: record, makeId, idleMs, now: wallNow });
    const conversations = createConversationTracker({ onRecord: record, makeId, now: wallNow });
    tracker.setContext(currentSubject, now);

    function foreground() {
      return !freeze && doc.visibilityState === 'visible' && doc.hasFocus();
    }


    function syncContext(time = wallNow()) {
      const next = subjectFromContext(getContext());
      if (next?.id === currentSubject?.id && next?.name === currentSubject?.name) return;
      currentSubject = next;
      tracker.setContext(next, time);
      if (!next && scope === 'current') scope = 'all';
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

    function loadMonth(key) {
      if (loading.has(key)) return loading.get(key);
      const task = storage.loadMonth(key).then(records => {
        data.replaceMonth(key, records);
        loadedAt.set(key, wallNow());
        readErrors.delete(key);
      }).catch(error => {
        readErrors.add(key);
        console.warn(`[${NAME}] 无法读取 ${key}：`, error);
      }).finally(() => {
        loading.delete(key);
        scheduleRender();
        if (key === monthKey(wallNow())) schedulePublicUpdate();
      });
      loading.set(key, task);
      return task;
    }

    function canRead() {
      return !disposed && ui?.isOpen() && doc.visibilityState === 'visible';
    }

    async function readMonths(keys, mode, maxAge = CACHE_MS, canContinue = canRead) {
      const at = wallNow();
      const queue = keys.filter(key => loading.has(key) || mode === 'force'
        || (mode === 'stale' && (!loadedAt.has(key) || readErrors.has(key) || at - loadedAt.get(key) >= maxAge))
        || (!loadedAt.has(key) && !readErrors.has(key)));
      if (!queue.length) return;
      let index = 0;
      async function worker() {
        while (canContinue() && index < queue.length) await loadMonth(queue[index++]);
      }
      await Promise.all(Array.from({ length: Math.min(4, queue.length) }, worker));
    }

    function refresh(mode = 'missing') {
      return readMonths(relevantMonths(), mode);
    }

    function probeHistory(year, mode) {
      if (!history.has(year)) history.set(year, {});
      const state = history.get(year);
      if (state.task) return state.task;
      if (state.keys && mode !== 'force' && (mode === 'missing'
        || (!state.error && wallNow() - state.at < HISTORY_CACHE_MS))) return Promise.resolve(state.keys);

      state.task = Promise.resolve().then(async () => {
        const candidates = historyMonths(year);
        const keys = await storage.findMonths(candidates);
        const present = new Set(keys);
        for (const key of candidates) {
          if (present.has(key) || loading.has(key)) continue;
          if (loadedAt.has(key)) data.replaceMonth(key, []);
          if (readErrors.has(key)) loadedAt.set(key, wallNow());
          readErrors.delete(key);
        }
        Object.assign(state, { keys, at: wallNow(), error: false });
        return keys;
      }).catch(error => {
        state.error = true;
        throw error;
      }).finally(() => { state.task = null; });
      return state.task;
    }

    function refreshHistory(mode = 'missing') {
      if (!canRead() || historyTask) return;
      const year = today.slice(0, 4);
      if (mode === 'missing' && history.get(year)?.error) return;
      historyTask = probeHistory(year, mode).then(keys => readMonths(keys, mode, HISTORY_CACHE_MS)).catch(error => {
        console.warn(`[${NAME}] 无法核对历年统计文件：`, error);
      }).finally(() => {
        historyTask = null;
        scheduleRender();
        if (today.slice(0, 4) !== year) refreshHistory();
      });
    }

    function refreshOverview(mode = 'missing') {
      void refresh(mode).then(() => refreshHistory(mode));
    }

    function toModel() {
      const keys = relevantMonths();
      const currentMonth = today.slice(0, 7);
      const year = today.slice(0, 4);
      const probe = history.get(year);
      const lifetimeKeys = keys.filter(key => key.startsWith(`${year}-`) && key <= currentMonth)
        .concat(probe?.keys ?? []);
      const lifetimeState = probe?.error || lifetimeKeys.some(key => readErrors.has(key))
        ? 'error'
        : !probe?.keys || lifetimeKeys.some(key => !loadedAt.has(key)) ? 'loading' : 'ready';
      const { periods, calendar, lifetime } = data.build(now, month, scope === 'current' ? currentSubject?.id ?? null : null, lifetimeState === 'ready');
      const status = writeError
        ? { state: 'error', message: '暂未写入用户目录；请保持此页打开并重试。' }
        : keys.some(key => readErrors.has(key))
          ? { state: 'error', message: '部分月份读取失败，当前数字可能不完整。' }
          : keys.some(key => !loadedAt.has(key))
            ? { state: 'loading', message: '正在读取用户目录…' }
            : write || pending.size
              ? { state: 'saving', message: '记录中 · 即将写入用户目录' }
              : { state: 'ready', message: '数据仅保存在酒馆用户目录' };
      return { scope, currentSubject, month, selectedDay, today, periods, calendar, lifetime, lifetimeState, idleMs, status };
    }

    async function getStats(options = {}) {
      if (!isObject(options)) throw new TypeError('Usage Footprint options must be an object');
      if (disposed) throw new Error('Usage Footprint is no longer active');
      const at = wallNow();
      const date = dayKey(at);
      const { scope = 'all', month: displayMonth = monthKey(at), includeLifetime = false } = options;
      if (scope !== 'all' && scope !== 'current') throw new TypeError('Invalid Usage Footprint scope');
      if (typeof includeLifetime !== 'boolean') throw new TypeError('includeLifetime must be a boolean');
      validateMonth(displayMonth);
      const subject = subjectFromContext(getContext());
      if (scope === 'current' && !subject) return null;
      const keys = dashboardMonths(at, displayMonth);
      const active = () => !disposed;
      await readMonths(keys, 'stale', CACHE_MS, active);
      if (includeLifetime && active()) {
        const past = await probeHistory(date.slice(0, 4), 'stale');
        await readMonths(past.filter(key => !keys.includes(key)), 'stale', HISTORY_CACHE_MS, active);
        keys.push(...past);
      }
      if (!active()) throw new Error('Usage Footprint is no longer active');
      const failed = [...new Set(keys)].filter(key => readErrors.has(key) || !loadedAt.has(key));
      if (failed.length) throw new Error(`Unable to load Usage Footprint months: ${failed.join(', ')}`);
      const stats = data.build(at, displayMonth, scope === 'current' ? subject.id : null, includeLifetime);
      return host.structuredClone({ scope, currentSubject: subject, today: date, month: displayMonth, ...stats });
    }

    function publishPublicStats() {
      const date = dayKey(wallNow());
      const key = date.slice(0, 7);
      const state = readErrors.has(key) ? 'error' : loadedAt.has(key) ? 'ready' : 'loading';
      const day = state === 'ready' ? data.day(date) : null;
      const activeMs = day?.activeMs ?? 0;
      const generationMs = day?.generationMs ?? 0;
      const values = state === 'ready'
        ? [state, activeMs, generationMs, Number(Boolean(day?.chat))]
        : [state];
      const changed = values.length !== publicValues.length || values.some((value, i) => value !== publicValues[i]);
      if (changed) {
        publicValues = values;
        root.setAttribute(CSS_STATE, state);
        const metrics = values.slice(1).concat(JSON.stringify(duration(activeMs)), JSON.stringify(duration(generationMs)));
        CSS_METRICS.forEach((property, i) => {
          if (state === 'ready') root.style.setProperty(property, String(metrics[i]));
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
      if (disposed || freeze || doc.visibilityState !== 'visible') return;
      const at = wallNow();
      schedulePublicUpdate();
      void readMonths([monthKey(at)], 'stale', CACHE_MS, () => !disposed);
      publicMidnight = host.setTimeout(watchPublicDay, shanghaiDayStart(at) + DAY - at);
    }

    function clearDisplayTimers() {
      if (renderRequest !== null) host.cancelAnimationFrame(renderRequest);
      if (renderDelay !== null) host.clearTimeout(renderDelay);
      if (dayTimer !== null) host.clearTimeout(dayTimer);
      renderRequest = renderDelay = dayTimer = null;
    }

    function scheduleRender(immediate = false) {
      if (disposed || !ui?.isOpen() || doc.visibilityState !== 'visible' || renderRequest !== null) return;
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
          lastRender = wallNow();
          ui.update(toModel());
        }
      });
    }

    function armDayRefresh() {
      if (dayTimer !== null || !ui?.isOpen() || doc.visibilityState !== 'visible') return;
      dayTimer = host.setTimeout(() => {
        dayTimer = null;
        if (!ui?.isOpen() || disposed) return;
        if (syncDate()) {
          refreshOverview();
          scheduleRender(true);
        }
        armDayRefresh();
      }, SAVE_MS);
    }

    function open() {
      if (disposed) return;
      const menuControl = doc.getElementById('extensionsMenuButton');
      const menu = doc.getElementById('extensionsMenu');
      if (menu && host.getComputedStyle(menu).display !== 'none') menuControl?.click();
      syncDate();
      syncContext();
      if (pulse !== null) tracker.tick();
      ui ??= createFootprintUI({ document: doc, onAction: userAction, onClose: clearDisplayTimers });
      const wasOpen = ui.isOpen();
      ui.open(toModel());
      lastRender = wallNow();
      if (!wasOpen) refreshOverview('stale');
      armDayRefresh();
    }

    function userAction(action) {
      switch (action?.type) {
        case 'scope':
          if (action.scope === 'all' || (action.scope === 'current' && currentSubject)) scope = action.scope;
          break;
        case 'month':
          if (action.delta === 1 || action.delta === -1) {
            const next = shiftMonth(month, action.delta);
            if (next < FIRST_MONTH || next > '2099-12') break;
            month = next;
            selectedDay = month === today.slice(0, 7) ? today : `${month}-01`;
            refresh();
          }
          break;
        case 'today':
          const changed = syncDate();
          month = today.slice(0, 7);
          selectedDay = today;
          if (changed) refreshOverview();
          else refresh();
          break;
        case 'day':
          if (typeof action.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(action.day) && action.day.startsWith(month)) {
            selectedDay = action.day;
          }
          break;
        case 'idle':
          if (Number.isFinite(action.ms) && action.ms >= 15_000 && action.ms <= 300_000) {
            idleMs = action.ms;
            tracker.setIdleMs(idleMs);
            if (pulse !== null) {
              stopPulse();
              armPulse();
            }
          }
          break;
        case 'retry':
          refresh('force');
          void flush({ force: true });
          break;
        case 'retry-history':
          refreshOverview('force');
          break;
        default: return;
      }
      scheduleRender(true);
    }

    function clearSaveTimer() {
      if (saveTimer !== null) host.clearTimeout(saveTimer);
      saveTimer = null;
    }

    function armSave(delay = SAVE_MS) {
      if (disposed || write || !pending.size || saveTimer !== null) return;
      saveTimer = host.setTimeout(() => {
        saveTimer = null;
        void flush();
      }, Math.max(delay, retryAt - wallNow()));
    }

    function flush({ force = false, keepalive = false, drain = false } = {}) {
      if (write) return drain ? write.then(() => flush({ force, keepalive, drain: false })) : write;
      if (!pending.size || (!force && wallNow() < retryAt)) {
        armSave(0);
        return Promise.resolve();
      }
      clearSaveTimer();
      const batch = [...pending.values()];
      write = Promise.resolve().then(() => storage.save(batch, { keepalive })).then(() => {
        for (const value of batch) if (pending.get(value.id) === value) pending.delete(value.id);
        writeError = false;
        retryAt = 0;
      }).catch(error => {
        writeError = true;
        retryAt = wallNow() + SAVE_MS;
        console.warn(`[${NAME}] 统计暂未写入用户目录：`, error);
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

    function pauseTracking(keepalive = false, force = false) {
      if (pulse !== null || lastActivity !== -Infinity) tracker.setForeground(false);
      stopPulse();
      lastActivity = lastInput = -Infinity;
      void flush({ keepalive, force, drain: true });
    }

    function armPulse() {
      if (disposed || pulse !== null) return;
      const untilIdle = lastActivity + idleMs - wallNow();
      if (untilIdle <= 0) return;
      pulse = host.setTimeout(() => {
        pulse = null;
        if (!foreground()) return pauseTracking(true);
        tracker.tick();
        armPulse();
      }, Math.min(PULSE_MS, untilIdle));
    }

    function userInput(event) {
      if (!event.isTrusted || event.type === 'keydown' && ['Shift', 'Meta', 'Control', 'Alt'].includes(event.key)) return;
      const time = wallNow();
      const sample = time - lastInput >= 250 || time < lastInput;
      const canStartReply = event.type === 'click' || (event.type === 'keydown' && (event.key === 'Enter' || event.key === ' '));
      if (!sample && !canStartReply) return;
      const kind = canStartReply ? intentFromInput(event, enterContext) : null;
      if ((!sample && !kind) || !foreground()) return;
      if (sample) {
        if (pulse === null) syncContext(time);
        tracker.setForeground(true, time);
        tracker.activity(time);
        lastActivity = lastInput = time;
        armPulse();
      }
      if (kind) conversations.markIntent(kind, subjectFromContext(getContext()), time);
    }

    function mountMenu() {
      if (button?.isConnected) return;
      const menu = doc.getElementById('extensionsMenu');
      if (!menu || doc.getElementById(MENU_ID)) return;
      const outer = doc.createElement('div');
      outer.className = 'extension_container';
      outer.id = MENU_ID;
      const row = doc.createElement('div');
      row.className = 'list-group-item flex-container flexGap5 interactable';
      row.tabIndex = 0;
      row.setAttribute('role', 'button');
      const icon = doc.createElement('i');
      icon.className = 'fa-solid fa-chart-simple fa-fw';
      icon.setAttribute('aria-hidden', 'true');
      const label = doc.createElement('span');
      label.textContent = NAME;
      row.append(icon, label);
      outer.append(row);
      row.onclick = open;
      row.onkeydown = event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          open();
        }
      };
      menu.append(outer);
      button = outer;
    }

    function dispose() {
      if (disposed) return;
      disposed = true;
      freeze = true;
      pauseTracking(true, true);
      clearSaveTimer();
      clearDisplayTimers();
      for (const release of cleanup.splice(0)) release();
      button?.remove();
      ui?.destroy();
      stopPublicMidnight();
      if (publicTimer !== null) host.clearTimeout(publicTimer);
      if (host[PUBLIC_API] === api) {
        delete host[PUBLIC_API];
        root.removeAttribute(CSS_STATE);
        for (const property of CSS_METRICS) root.style.removeProperty(property);
      }
    }

    for (const event of ['pointerdown', 'click', 'keydown', 'wheel', 'touchmove']) {
      listen(doc, event, userInput, { capture: true, passive: true });
    }
    listen(doc, 'visibilitychange', () => {
      watchPublicDay();
      if (doc.visibilityState !== 'visible') {
        clearDisplayTimers();
        pauseTracking(true);
      } else if (ui?.isOpen()) {
        syncDate();
        refreshOverview();
        scheduleRender(true);
        armDayRefresh();
      }
    });
    listen(host, 'blur', () => pauseTracking());
    listen(doc, 'freeze', () => { freeze = true; stopPublicMidnight(); pauseTracking(true); });
    listen(doc, 'resume', () => { freeze = false; watchPublicDay(); });
    listen(host, 'pagehide', event => {
      if (!event.persisted) return dispose();
      freeze = true;
      stopPublicMidnight();
      clearDisplayTimers();
      pauseTracking(true);
    });
    listen(host, 'pageshow', () => {
      freeze = false;
      watchPublicDay();
      if (ui?.isOpen()) {
        syncDate();
        refreshOverview();
        scheduleRender(true);
        armDayRefresh();
      }
    });

    if (frame !== host) {
      listen(frame, 'pagehide', event => { if (!event.persisted) dispose(); });
      const iframe = frame.frameElement;
      const observer = iframe ? new host.MutationObserver(() => { if (!iframe.isConnected) dispose(); }) : null;
      if (observer && iframe.parentNode) {
        observer.observe(iframe.parentNode, { childList: true });
        cleanup.push(() => observer.disconnect());
      }
    }
    onEvent('APP_READY', () => { syncContext(); mountMenu(); });
    for (const event of ['CHAT_CHANGED', 'GROUP_UPDATED', 'CHARACTER_RENAMED']) onEvent(event, () => syncContext());
    onEvent('MESSAGE_SENT', index => {
      const context = getContext();
      const message = context.chat?.[index];
      conversations.messageSent(message, subjectFromContext(context));
    });
    onEvent('GENERATION_AFTER_COMMANDS', (type, options, dryRun) => {
      conversations.started(type, options, dryRun, subjectFromContext(getContext()));
    });
    onEvent('GENERATE_AFTER_DATA', (_data, dryRun) => conversations.afterData(dryRun));
    onEvent('GENERATION_ENDED', () => conversations.ended());
    onEvent('GENERATION_STOPPED', () => conversations.stopped());
    onEvent('GROUP_WRAPPER_STARTED', payload => conversations.groupStarted(payload?.selected_group, payload?.type));
    onEvent('GROUP_WRAPPER_FINISHED', payload => conversations.groupFinished(payload?.selected_group));

    if (typeof frame.eventOnButton === 'function') {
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

    Object.defineProperty(host, PUBLIC_API, { value: api, configurable: true });
    publishPublicStats();
    watchPublicDay();
    host.dispatchEvent(new host.CustomEvent(`${PUBLIC_EVENT}:ready`));
    return { dispose, open };
  }

  if (typeof window !== 'undefined') {
    try {
      const host = window.parent;
      const getContext = () => host.SillyTavern?.getContext?.() ?? window.SillyTavern?.getContext?.();
      if (getContext()?.eventSource) mountFootprint(window, host, getContext);
      else if (typeof window.eventOn === 'function' && window.tavern_events?.APP_READY) {
        window.eventOn(window.tavern_events.APP_READY, () => mountFootprint(window, host, getContext));
      }
    } catch (error) {
      console.error(`[${NAME}] 启动失败：`, error);
    }
  }
})();
