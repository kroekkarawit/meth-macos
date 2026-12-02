// Landing page for the Meth download site. Plain HTML + CSS rendered by the Worker;
// the small interactive layer lives in client.js and is served as /app.js.

import { syringeSVG, MODES, barColors } from "./shared.js";

const REPO_URL = "https://github.com/kroekkarawit/meth-macos";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Small line icons (24-unit grid, stroked with currentColor). Drawn for this page.
const ICON = {
  leaf: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z"/><path d="M5 19 13 11"/>',
  bolt: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6L13 3Z" fill="currentColor" stroke="none"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="3.4" fill="var(--eye-hole,#fff)" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
  star: '<g stroke-width="3.2"><path d="M12 4v16M5.1 8l13.8 8M18.9 8 5.1 16"/></g>',
  power: '<path d="M12 3.5v8"/><path d="M7 6.5a7 7 0 1 0 10 0"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3 5.5 5.5"/>',
  app: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 12h6M12 9v6"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  battery: '<rect x="2.5" y="7" width="17" height="10" rx="2.5"/><path d="M21.5 10.5v3"/><rect x="5" y="9.5" width="6" height="5" rx="1" fill="currentColor" stroke="none"/>',
  plug: '<path d="M9 3v5M15 3v5M6.5 8h11v3a5.5 5.5 0 0 1-11 0V8ZM12 16.5V21"/>',
  keys: '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h1M9.5 10h1M13 10h1M16.5 10h1.5M7 14h10"/>',
  away: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6L12 3Z"/><path d="m8.8 12 2.2 2.2 4.4-4.4"/>',
  lock: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6L12 3Z"/><path d="M12 9v4M12 15.5v.5"/>',
  code: '<path d="m8.5 7-5 5 5 5M15.5 7l5 5-5 5M13.5 5l-3 14"/>',
  restore: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.3 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.3-3.5-8.5s1-5.9 3.5-8.5Z"/>',
  wifi: '<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.3a9.5 9.5 0 0 1 13 0M8.6 15.5a5 5 0 0 1 6.8 0"/><circle cx="12" cy="19" r="1.3" fill="currentColor" stroke="none"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5"/>',
  arrow: '<path d="M7 17 17 7M9 7h8v8"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
};
const icon = (name, cls = "", w = 1.8) =>
  `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

/** Mini macOS menu bar item: syringe + optional time label. */
function barItem(mode, label, cls = "") {
  const c = barColors(mode);
  return `<span class="bar-item ${cls}" data-mode="${mode}">${syringeSVG(MODES[mode].fill, c.ink, c.liquid, 1.7)}${label ? `<b>${esc(label)}</b>` : ""}</span>`;
}

function popoverRow(mode, sym, title, sub, selected) {
  return `<button class="pr${selected ? " on" : ""}${mode === "overdose" ? " od" : ""}" data-set="${mode}" type="button">
    <span class="pr-ic">${icon(sym, "", sym === "leaf" ? 2 : 1.8)}</span>
    <span class="pr-t"><span>${title}</span><small>${sub}</small></span>
  </button>`;
}

export function renderPage(l) {
  const version = l ? l.version : null;
  const cta = (big) => version
    ? `<a class="btn${big ? " btn-lg" : ""}" href="/download">Download for Mac ${icon("arrow", "btn-ic", 2.2)}</a>
       <a class="link" href="${REPO_URL}">View on GitHub <span aria-hidden="true">›</span></a>`
    : `<span class="btn disabled${big ? " btn-lg" : ""}">Coming soon</span>
       <a class="link" href="${REPO_URL}">Watch on GitHub <span aria-hidden="true">›</span></a>`;
  const meta = version
    ? `Free · Open source · macOS 14+ · Apple silicon &amp; Intel · v${esc(version)} · <a href="${esc(l.notes)}">Release notes</a>`
    : `Free · Open source · macOS 14+ · Apple silicon &amp; Intel`;

  const h = MODES.high;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Meth — Keep your Mac high. Never asleep.</title>
<meta name="description" content="A tiny native menu bar app and command-line tool that keeps your Mac awake, for exactly as long as you say. For humans and AI agents. Free and open source.">
<meta property="og:title" content="Meth — Keep your Mac high. Never asleep.">
<meta property="og:description" content="A tiny native menu bar app and CLI that keeps your Mac awake. For humans and AI agents.">
<meta property="og:image" content="/icon.png">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/icon.png">
<link rel="apple-touch-icon" href="/icon.png">
<style>${CSS}</style>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>

<header class="nav">
  <div class="nav-in">
    <a class="brand" href="/"><img src="/icon.png" alt="" width="22" height="22">Meth</a>
    <nav aria-label="Sections">
      <a href="#overview">Overview</a>
      <a href="#closer">Take a closer look</a>
      <a href="#agents">For agents</a>
    </nav>
    ${version ? `<a class="btn btn-sm" href="/download">Download</a>` : `<a class="btn btn-sm" href="${REPO_URL}">GitHub</a>`}
  </div>
</header>

<main id="main">

<!-- Hero -->
<section class="hero" id="overview">
  <p class="eyebrow">Meth</p>
  <h1>Bump. High. Overdose.<br><span class="dim">Never asleep.</span></h1>
  <p class="lede">A tiny menu bar app that keeps your Mac awake —<br class="br">for exactly as long as you say, and not a second more.</p>
  <div class="cta">${cta(false)}</div>
  <p class="meta">${meta}</p>

  <figure class="stage" aria-label="Animated preview of the four modes">
    <div class="ring" data-hero>
      <div class="glyph" data-glyph>${syringeSVG(h.fill, h.ink, h.liquid, 0.55)}</div>
    </div>
    <div class="call call-l"><span>Your Mac</span><b data-k="mac">${h.mac}</b></div>
    <div class="call call-r"><span>Display</span><b data-k="display">${h.display}</b></div>
    <div class="call call-b"><span data-k="name">${h.name}</span><b data-k="time">59:33 left</b></div>
    <div class="dots" role="tablist" aria-label="Modes">
      ${Object.keys(MODES).map((k) => `<button role="tab" type="button" data-set="${k}" aria-selected="${k === "high"}" class="${k === "high" ? "on" : ""}">${MODES[k].name}</button>`).join("")}
    </div>
  </figure>
</section>

<!-- Menu bar -->
<section class="band">
  <div class="band-head reveal">
    <p class="eyebrow">Right where it belongs.</p>
    <h2>One small syringe.<br>Your Mac, at a glance.</h2>
  </div>
  <div class="wall reveal">
    <div class="menubar" aria-hidden="true">
      <div class="mb-l"><b>Finder</b><span>File</span><span>Edit</span><span>View</span><span>Go</span><span>Window</span><span>Help</span></div>
      <div class="mb-r">${barItem("high", "1:42", "live")}${icon("wifi")}${icon("search")}<span class="mb-batt">${icon("battery")}</span><span>Wed 9:41</span></div>
    </div>
    <div class="loupe" aria-hidden="true">
      ${barItem("high", "1:42", "live lg")}${icon("wifi", "lg-ic")}${icon("search", "lg-ic hide-s")}<span class="lg-batt">${icon("battery")}</span><span class="lg-clock hide-s">Wed 9:41</span>
    </div>
    <p class="wall-cap">Lives next to Wi-Fi and the clock. No Dock icon, no window.</p>
  </div>
  <div class="states">
    <div class="st reveal"><div class="st-bar">${barItem("sober", "", "md")}</div><h3>Sober</h3><p>Grey and empty. Your Mac sleeps as usual.</p></div>
    <div class="st reveal"><div class="st-bar">${barItem("bump", "45m", "md")}</div><h3>Bump</h3><p>Part full. The Mac stays awake.</p></div>
    <div class="st reveal"><div class="st-bar">${barItem("high", "2:00", "md")}</div><h3>High</h3><p>Full. The screen stays on, too.</p></div>
    <div class="st reveal"><div class="st-bar">${barItem("overdose", "12m", "md")}</div><h3>Overdose</h3><p>Orange. Even with the lid closed.</p></div>
  </div>
</section>

<!-- Interactive preview -->
<section class="closer" id="closer">
  <div class="head reveal">
    <p class="eyebrow">Take a closer look.</p>
    <h2>Four modes.<br>One click each.</h2>
    <p class="lede">A familiar Mac panel. Pick a mode, pick how long — and Meth puts everything back when the time is up.</p>
  </div>

  <div class="demo reveal">
    <div class="desk" aria-label="Interactive app preview">
      <div class="desk-bar">${barItem("high", "59m", "live")}${icon("wifi")}<span class="mb-batt">${icon("battery")}</span></div>
      <div class="pop" role="group" aria-label="Meth popover preview">
        <div class="pop-h">
          <div><b>Meth</b><small data-k="status">High · 59:33 left</small></div>
          <span class="quit" aria-hidden="true">${icon("power", "", 2.2)}</span>
        </div>
        <hr>
        <div class="pop-rows">
          ${popoverRow("sober", "leaf", "Sober", "Mac sleeps as usual", false)}
          ${popoverRow("bump", "bolt", "Bump", "Keep Mac awake", false)}
          ${popoverRow("high", "eye", "High", "Keep screen awake", true)}
          ${popoverRow("overdose", "star", "Overdose", "Disable system sleep", false)}
        </div>
        <hr>
        <div class="pop-d">
          <span>Duration</span>
          <div class="seg" role="radiogroup" aria-label="Duration">
            <button type="button" data-dur="1800">30m</button><button type="button" data-dur="3600" class="on">1h</button><button type="button" data-dur="14400">4h</button><button type="button" data-dur="0">∞</button>
          </div>
        </div>
        <hr>
        <div class="pop-f"><span>${icon("gear", "", 1.8)} Meth Settings</span><small>v${esc(version || "0.1.0")}</small></div>
      </div>
    </div>

    <div class="side">
      <h3>Small changes.<br>Instantly understood.</h3>
      <p class="muted">Choose a mode. Change the duration. Click the active mode again to turn it off.</p>
      <div class="chips" role="tablist" aria-label="Modes">
        ${Object.keys(MODES).map((k) => `<button role="tab" type="button" data-set="${k}" aria-selected="${k === "high"}" class="${k === "high" ? "on" : ""}">${MODES[k].name}</button>`).join("")}
      </div>
      <dl class="facts">
        <div><dt>${icon("globe")} Your Mac</dt><dd data-k="mac">${h.mac}</dd></div>
        <div><dt>${icon("eye", "eye-sm")} Display</dt><dd data-k="display">${h.display}</dd></div>
        <div><dt>${icon("clock")} Time left</dt><dd data-k="left">59:33</dd></div>
        <div><dt>${icon("code")} Same as</dt><dd><code data-k="equiv">${h.equiv}</code></dd></div>
      </dl>
      <p class="say" data-k="say">${h.say}</p>
      <p class="fine">Interactive preview. Nothing on your Mac changes.</p>
    </div>
  </div>
</section>

<!-- Features -->
<section class="feats">
  <div class="head reveal">
    <p class="eyebrow">Thoughtful by default.</p>
    <h2>Awake when you need it.<br><span class="dim">Asleep when you don't.</span></h2>
  </div>
  <div class="grid">
    <article class="tile reveal">${icon("app", "ti")}<h3>While an app is running</h3><p>Stay awake while Xcode builds or a download finishes. Quit the app and your Mac goes back to normal.</p></article>
    <article class="tile reveal">${icon("clock", "ti")}<h3>Until a time</h3><p>30 minutes, 4 hours, until 18:00 — or forever. Need more? Add time with one click.</p></article>
    <article class="tile reveal">${icon("battery", "ti")}<h3>Battery-safe</h3><p>Sessions end on their own at a low-battery limit, or the moment you unplug, if you prefer.</p></article>
    <article class="tile reveal">${icon("plug", "ti")}<h3>Automatic</h3><p>Stay awake whenever the charger or an external display is connected. Nothing to remember.</p></article>
    <article class="tile reveal">${icon("keys", "ti")}<h3>From any app</h3><p><kbd>⌃⌥⌘1</kbd> Bump, <kbd>⌃⌥⌘2</kbd> High, <kbd>⌃⌥⌘3</kbd> Overdose, <kbd>⌃⌥⌘0</kbd> Sober.</p></article>
    <article class="tile reveal">${icon("away", "ti")}<h3>While you're away</h3><p>Keep chat apps showing you as active, and lock the screen after a while of inactivity.</p></article>
  </div>
</section>

<!-- Agents -->
<section class="agents" id="agents">
  <div class="head reveal">
    <p class="eyebrow">For scripts and AI agents.</p>
    <h2>One command.<br><span class="dim">No babysitting.</span></h2>
    <p class="lede">Claude Code, Codex, CI jobs and shell scripts keep the Mac awake with <code>meth</code> — and it always lets go when they're done.</p>
  </div>
  <div class="term reveal" aria-label="Terminal example">
    <div class="term-bar"><i></i><i></i><i></i><span>zsh</span></div>
<pre><span class="c"># keep awake while this shell lives</span>
<span class="p">$</span> meth bump --while-pid $$
<span class="p">$</span> meth high --for 2h
<span class="p">$</span> meth high --until 18:00
<span class="p">$</span> meth extend 30m
<span class="p">$</span> meth status
<span class="o">Meth v${esc(version || "0.1.0")}
Mode: High
Status: Active
Remaining: 01:42:15</span>
<span class="p">$</span> meth sober <span class="cur" aria-hidden="true"></span></pre>
  </div>
  <div class="trio">
    <div class="reveal">${icon("code", "ti")}<h3>Stable JSON</h3><p><code>meth status --json</code> keeps every key, forever. Exit codes are documented.</p></div>
    <div class="reveal">${icon("lock", "ti")}<h3>Agents never get root</h3><p>Overdose is off-limits to the CLI until a human allows it, and even then it's capped at 24 hours.</p></div>
    <div class="reveal">${icon("restore", "ti")}<h3>Always restored</h3><p>Every timed session expires on its own — even if the app quits, crashes or the Mac restarts.</p></div>
  </div>
</section>

<!-- Trust -->
<section class="trust">
  <div class="trust-in">
    <div class="reveal">${icon("shield", "ti")}<h3>Signed &amp; notarized</h3><p>Developer ID signed and notarized by Apple. Updates are EdDSA-signed.</p></div>
    <div class="reveal">${icon("globe", "ti")}<h3>No telemetry</h3><p>No accounts, no analytics. The only request is a daily update check you can turn off.</p></div>
    <div class="reveal">${icon("code", "ti")}<h3>Native &amp; open</h3><p>Swift and SwiftUI. No Electron, no web views. MIT-licensed on GitHub.</p></div>
  </div>
</section>

<!-- Final CTA -->
<section class="final">
  <img class="final-ic reveal" src="/icon.png" alt="" width="112" height="112">
  <p class="eyebrow">Meth</p>
  <h2>Keep your Mac high.<br>Never asleep.</h2>
  <p class="lede">Free. Open source. Yours.</p>
  <div class="cta">${cta(true)}</div>
  <p class="meta">macOS 14 Sonoma or later · Apple silicon &amp; Intel · English, ไทย, 简体中文</p>
</section>

</main>

<footer class="foot">
  <div class="foot-in">
    <p><b>Parody notice.</b> The names joke about drug-themed sleep-prevention apps and refer only to macOS power management. Meth has nothing to do with drugs.</p>
    <p class="foot-links"><a href="${REPO_URL}">GitHub</a><a href="${REPO_URL}/blob/main/docs/CLI.md">CLI reference</a><a href="${REPO_URL}/releases">Releases</a><a href="${REPO_URL}/blob/main/LICENSE">MIT License</a></p>
    <p class="muted">© 2026 Meth contributors.</p>
  </div>
</footer>
<script src="/app.js" defer></script>
</body>
</html>`;
}

const CSS = String.raw`
:root{--bg:#fff;--alt:#f5f5f7;--fg:#1d1d1f;--muted:#6e6e73;--dim:#86868b;--line:#d2d2d7;--accent:#0071e3;--accent-h:#0077ed;--orange:#ff9500;--radius:28px;
  --font:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","Helvetica Neue",Helvetica,Arial,sans-serif;--mono:ui-monospace,"SF Mono",Menlo,monospace}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:64px}
body{margin:0;background:var(--bg);color:var(--fg);font:17px/1.47 var(--font);letter-spacing:-.022em;-webkit-font-smoothing:antialiased;overflow-x:hidden}
a{color:var(--accent);text-decoration:none}a:hover{text-decoration:underline}
img{display:block}
code{font:.88em var(--mono);letter-spacing:0}
kbd{font:12px var(--font);letter-spacing:0;padding:1px 6px;border-radius:6px;background:#fff;border:1px solid var(--line);box-shadow:0 1px 0 var(--line);white-space:nowrap}
.skip{position:absolute;left:-9999px}.skip:focus{left:12px;top:12px;z-index:99;background:#fff;padding:8px 12px;border-radius:8px}
.ic{width:1em;height:1em;flex:none;vertical-align:-.15em}
.dim{color:var(--dim)}
.muted{color:var(--muted)}
.eyebrow{margin:0 0 10px;font-size:19px;font-weight:600;color:var(--fg)}
h1,h2,h3{margin:0;font-weight:700}
h1{font-size:clamp(44px,7.4vw,84px);line-height:1.04;letter-spacing:-.045em}
h2{font-size:clamp(36px,5.4vw,64px);line-height:1.06;letter-spacing:-.04em}
h3{font-size:21px;line-height:1.2;letter-spacing:-.02em}
.lede{font-size:clamp(19px,2.1vw,24px);line-height:1.38;color:var(--muted);font-weight:400;margin:22px auto 0;max-width:720px;letter-spacing:-.02em}
.br{display:inline}@media (max-width:640px){.br{display:none}}

/* Nav */
.nav{position:sticky;top:0;z-index:50;background:rgba(255,255,255,.78);backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);border-bottom:1px solid rgba(0,0,0,.08)}
.nav-in{max-width:1080px;margin:0 auto;height:52px;padding:0 22px;display:flex;align-items:center;gap:24px}
.brand{display:flex;align-items:center;gap:8px;color:var(--fg);font-weight:600;font-size:19px;letter-spacing:-.02em}
.brand:hover{text-decoration:none}
.brand img{border-radius:5px}
.nav nav{margin-left:auto;display:flex;gap:26px}
.nav nav a{color:var(--fg);opacity:.8;font-size:13px;letter-spacing:-.01em}.nav nav a:hover{opacity:1;text-decoration:none}
@media (max-width:700px){.nav nav{display:none}.nav-in .btn-sm{margin-left:auto}}

/* Buttons */
.btn{display:inline-flex;align-items:center;gap:8px;background:var(--accent);color:#fff;padding:12px 24px;border-radius:980px;font-size:17px;font-weight:400;line-height:1.2;transition:background .2s}
.btn:hover{background:var(--accent-h);text-decoration:none}
.btn-sm{padding:5px 13px;font-size:12px}
.btn-lg{padding:15px 30px;font-size:18px}
.btn-ic{width:15px;height:15px}
.btn.disabled{background:var(--line);color:var(--muted)}
.link{font-size:17px}
.cta{display:flex;justify-content:center;align-items:center;gap:30px;flex-wrap:wrap;margin-top:34px}
.meta{margin:18px 0 0;font-size:12px;color:var(--muted);letter-spacing:-.01em}

/* Hero */
.hero{text-align:center;padding:72px 22px 40px;max-width:1080px;margin:0 auto}
.stage{position:relative;margin:56px auto 0;width:min(100%,780px);height:500px}
.ring{position:absolute;left:50%;top:0;transform:translateX(-50%);width:360px;height:360px;border-radius:50%;
  background:radial-gradient(closest-side,rgba(0,113,227,.07),rgba(0,113,227,0) 72%);display:grid;place-items:center;transition:background .6s}
.ring[data-mode=overdose]{background:radial-gradient(closest-side,rgba(255,149,0,.14),rgba(255,149,0,0) 72%)}
.ring[data-mode=sober]{background:radial-gradient(closest-side,rgba(0,0,0,.035),rgba(0,0,0,0) 72%)}
.glyph{width:280px;height:280px}
.glyph svg{width:100%;height:100%}
.syr .liq{transition:width .9s cubic-bezier(.2,.8,.2,1),fill .6s}
.syr .ink{transition:stroke .6s,fill .6s}
.call{position:absolute;text-align:left;font-size:17px;line-height:1.3}
.call span{display:block;color:var(--muted);font-size:14px}
.call b{font-weight:600;transition:opacity .3s}
.call-l{left:0;top:110px;width:190px;text-align:right}
.call-l::after{content:"";position:absolute;right:-90px;top:50%;width:70px;height:1px;background:var(--line)}
.call-r{right:0;top:170px;width:190px}
.call-r::before{content:"";position:absolute;left:-90px;top:50%;width:70px;height:1px;background:var(--line)}
.call-b{left:50%;transform:translateX(-50%);top:378px;text-align:center;width:300px}
.call-b::before{content:"";position:absolute;left:50%;top:-20px;width:1px;height:14px;background:var(--line)}
.dots{position:absolute;left:0;right:0;top:450px;display:flex;justify-content:center;gap:8px}
.dots button,.chips button{font:inherit;font-size:13px;letter-spacing:-.01em;border:0;cursor:pointer;padding:7px 15px;border-radius:980px;background:var(--alt);color:var(--fg);transition:background .2s,color .2s}
.dots button:hover,.chips button:hover{background:#e8e8ed}
.dots button.on,.chips button.on{background:var(--fg);color:#fff}
.dots button[data-set=overdose].on,.chips button[data-set=overdose].on{background:var(--orange)}
@media (max-width:760px){
  .stage{height:auto;padding-bottom:10px}
  .ring{position:relative;left:auto;transform:none;margin:0 auto;width:300px;height:300px}
  .glyph{width:250px;height:250px}
  .call{position:static;transform:none;width:auto;text-align:center;margin-top:14px}
  .call::before,.call::after{display:none}
  .call-l,.call-r{display:inline-block;margin:10px 18px 0}
  .dots{position:static;margin-top:22px;flex-wrap:wrap}
}

/* Menu bar band */
.band{background:var(--alt);padding:100px 22px 110px;text-align:center;overflow:hidden}
.wall{position:relative;margin:56px auto 0;max-width:1080px;height:350px;border-radius:var(--radius);overflow:hidden;box-shadow:0 30px 60px rgba(0,0,0,.12);
  background:
   radial-gradient(80% 70% at 50% 120%,rgba(120,170,255,.55),rgba(120,170,255,0) 70%),
   radial-gradient(60% 60% at 10% 0%,rgba(80,120,200,.35),rgba(80,120,200,0) 70%),
   linear-gradient(180deg,#0b1530 0%,#14284d 50%,#24497e 100%)}
.menubar{height:30px;display:flex;justify-content:space-between;align-items:center;padding:0 16px;color:#fff;font-size:13px;letter-spacing:-.01em;
  background:rgba(255,255,255,.08);backdrop-filter:blur(24px) saturate(160%);-webkit-backdrop-filter:blur(24px) saturate(160%)}
.mb-l,.mb-r{display:flex;align-items:center;gap:18px}
.mb-l b{font-weight:700}
.mb-r .ic{width:16px;height:16px}
.mb-batt .ic{width:22px;height:22px}
@media (max-width:760px){.mb-l span{display:none}}
.bar-item{display:inline-flex;align-items:center;gap:3px;height:22px;padding:0 6px;border-radius:5px;color:#fff;font-size:13px;font-weight:500;font-variant-numeric:tabular-nums;white-space:nowrap}
.bar-item svg{width:19px;height:19px}
.bar-item b{font-weight:500}
.menubar .bar-item.live,.desk-bar .bar-item.live{background:rgba(255,255,255,.2)}
.loupe{position:absolute;left:50%;top:100px;transform:translateX(-50%);display:flex;align-items:center;gap:36px;height:104px;padding:0 34px 0 18px;border-radius:26px;color:#fff;white-space:nowrap;
  background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(30px) saturate(170%);-webkit-backdrop-filter:blur(30px) saturate(170%);
  box-shadow:0 24px 60px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.12)}
.bar-item.lg{height:76px;padding:0 20px 0 14px;gap:8px;border-radius:16px;font-size:36px;letter-spacing:-.01em}
.bar-item.lg svg{width:52px;height:52px}
.loupe .bar-item.lg.live{background:rgba(255,255,255,.2)}
.lg-ic{width:38px;height:38px}
.lg-batt .ic{width:56px;height:56px}
.lg-clock{font-size:34px;font-weight:500;letter-spacing:-.01em}
.wall-cap{position:absolute;left:0;right:0;bottom:36px;margin:0;color:rgba(255,255,255,.72);font-size:17px}
@media (max-width:760px){
  .wall{height:320px}
  .loupe{top:96px;gap:24px;height:84px;padding:0 24px 0 12px}
  .bar-item.lg{height:60px;font-size:28px}.bar-item.lg svg{width:40px;height:40px}
  .lg-ic{width:30px;height:30px}.lg-batt .ic{width:44px;height:44px}.hide-s{display:none}
  .wall-cap{bottom:30px;padding:0 20px;font-size:15px}
}
.states{max-width:1080px;margin:28px auto 0;display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
.st{background:#fff;border-radius:22px;padding:22px 22px 26px;text-align:left}
.st-bar{height:64px;border-radius:14px;display:flex;align-items:center;justify-content:center;margin-bottom:20px;
  background:linear-gradient(180deg,#14284d,#24497e)}
.bar-item.md{height:40px;padding:0 10px;gap:6px;font-size:22px}
.bar-item.md svg{width:32px;height:32px}
.st h3{font-size:19px}
.st p{margin:6px 0 0;color:var(--muted);font-size:15px;line-height:1.4}
@media (max-width:900px){.states{grid-template-columns:repeat(2,1fr)}}
@media (max-width:480px){.states{gap:12px}.st{padding:14px 14px 18px}.st-bar{height:52px;margin-bottom:14px}.bar-item.md{font-size:18px}.bar-item.md svg{width:26px;height:26px}.st h3{font-size:17px}.st p{font-size:14px}}

/* Closer look */
.closer,.feats,.agents{padding:120px 22px}
.head{text-align:center;max-width:860px;margin:0 auto}
.demo{max-width:1040px;margin:70px auto 0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:64px;align-items:center}
@media (max-width:900px){.demo{grid-template-columns:1fr;gap:48px}}
.desk{position:relative;border-radius:var(--radius);padding:0 0 44px;overflow:hidden;box-shadow:0 30px 70px rgba(0,0,0,.18);
  background:radial-gradient(100% 80% at 20% 0%,#7aa2c8 0,rgba(122,162,200,0) 60%),linear-gradient(170deg,#4d6f8f 0%,#2e3e55 55%,#4b3b4f 100%)}
.desk-bar{height:30px;display:flex;justify-content:flex-end;align-items:center;gap:14px;padding:0 16px;color:#fff;background:rgba(0,0,0,.2);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)}
.desk-bar .ic{width:15px;height:15px}
.pop{--eye-hole:#3a3a3c;width:320px;max-width:calc(100% - 32px);margin:12px 16px 0 auto;color:#f5f5f7;font-size:13px;letter-spacing:-.005em;border-radius:14px;
  background:rgba(40,40,42,.82);backdrop-filter:blur(40px) saturate(180%);-webkit-backdrop-filter:blur(40px) saturate(180%);
  border:1px solid rgba(255,255,255,.12);box-shadow:0 0 0 .5px rgba(0,0,0,.6),0 18px 40px rgba(0,0,0,.35)}
.pop hr{border:0;height:1px;background:rgba(255,255,255,.12);margin:0 14px}
.pop-h{display:flex;align-items:flex-start;justify-content:space-between;padding:12px 14px 8px}
.pop-h b{display:block;font-size:13px}
.pop-h small{display:block;color:rgba(235,235,245,.6);font-size:13px;margin-top:2px;font-variant-numeric:tabular-nums}
.quit{width:24px;height:24px;display:grid;place-items:center;color:rgba(235,235,245,.6)}.quit .ic{width:13px;height:13px}
.pop-rows{padding:5px 6px}
.pr{width:100%;display:flex;align-items:center;gap:10px;padding:5px 9px;border:0;border-radius:7px;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}
.pr:hover{background:rgba(255,255,255,.08)}
.pr-ic{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.1);transition:background .15s}
.pr-ic .ic{width:13px;height:13px}
.pr.on .pr-ic{background:#0a84ff;--eye-hole:#0a84ff}
.pr.od.on .pr-ic{background:#ff9f0a}
.pr-t{flex:1;display:flex;flex-direction:column;line-height:1.25}
.pr-t small{font-size:11px;color:rgba(235,235,245,.6)}
.pop-d{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px}
.seg{display:flex;background:rgba(255,255,255,.1);border-radius:7px;padding:2px}
.seg button{border:0;background:none;color:inherit;font:inherit;font-size:12px;padding:3px 11px;border-radius:5px;cursor:pointer;font-variant-numeric:tabular-nums}
.seg button.on{background:#0a84ff;color:#fff}
.pop-f{display:flex;justify-content:space-between;align-items:center;padding:9px 14px 11px}
.pop-f span{display:flex;align-items:center;gap:7px}.pop-f .ic{width:14px;height:14px;opacity:.75}
.pop-f small{color:rgba(235,235,245,.35)}
.side h3{font-size:32px;letter-spacing:-.03em;line-height:1.12}
.side .muted{margin:14px 0 22px}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.facts{margin:30px 0 0;padding:0}
.facts div{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:14px 0;border-bottom:1px solid #e8e8ed}
.facts dt{display:flex;align-items:center;gap:10px;color:var(--muted)}
.facts dt .ic{width:18px;height:18px;--eye-hole:#fff}
.facts dd{margin:0;font-weight:600;font-variant-numeric:tabular-nums;text-align:right}
.facts dd code{font-weight:500;color:var(--fg);background:var(--alt);padding:3px 8px;border-radius:6px}
.say{margin:22px 0 0;font-weight:500}
.fine{margin:10px 0 0;font-size:12px;color:var(--dim)}

/* Features */
.feats{background:var(--alt)}
.grid{max-width:1040px;margin:64px auto 0;display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
@media (max-width:900px){.grid{grid-template-columns:repeat(2,1fr)}}
@media (max-width:600px){.grid{grid-template-columns:1fr}}
.tile{background:#fff;border-radius:var(--radius);padding:34px 30px 32px}
.ti{width:34px;height:34px;color:var(--accent);margin-bottom:18px;--eye-hole:#fff}
.tile p,.trio p,.trust p{margin:10px 0 0;color:var(--muted);font-size:16px;line-height:1.45}

/* Agents */
.agents{background:#000;color:#f5f5f7}
.agents .eyebrow{color:#f5f5f7}
.agents .dim{color:#6e6e73}
.agents .lede{color:#a1a1a6}
.agents .lede code{color:#f5f5f7}
.term{max-width:760px;margin:64px auto 0;border-radius:16px;overflow:hidden;background:#1c1c1e;border:1px solid #2c2c2e;box-shadow:0 40px 80px rgba(0,113,227,.12)}
.term-bar{height:38px;display:flex;align-items:center;gap:8px;padding:0 14px;background:#2c2c2e}
.term-bar i{width:12px;height:12px;border-radius:50%;background:#ff5f57}.term-bar i:nth-child(2){background:#febc2e}.term-bar i:nth-child(3){background:#28c840}
.term-bar span{flex:1;text-align:center;margin-right:52px;font-size:13px;color:#98989d}
.term pre{margin:0;padding:24px 26px 28px;font:15px/1.75 var(--mono);letter-spacing:0;color:#f5f5f7;overflow-x:auto}
.term .c{color:#7d7d84}.term .p{color:#30d158;margin-right:4px}.term .o{color:#a1a1a6}
.cur{display:inline-block;width:9px;height:18px;vertical-align:-3px;background:#f5f5f7;animation:blink 1.1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
.trio{max-width:1040px;margin:70px auto 0;display:grid;grid-template-columns:repeat(3,1fr);gap:40px}
.trio .ti{color:#2997ff}
.trio p{color:#a1a1a6}
.trio code{color:#f5f5f7}
@media (max-width:800px){.trio{grid-template-columns:1fr;gap:34px}}

/* Trust */
.trust{padding:100px 22px;border-bottom:1px solid #e8e8ed}
.trust-in{max-width:1040px;margin:0 auto;display:grid;grid-template-columns:repeat(3,1fr);gap:40px}
.trust .ti{color:var(--fg)}
@media (max-width:800px){.trust-in{grid-template-columns:1fr;gap:34px}}

/* Final */
.final{text-align:center;padding:120px 22px 110px;background:var(--alt)}
.final-ic{margin:0 auto 22px;filter:drop-shadow(0 14px 30px rgba(0,0,0,.18))}

/* Footer */
.foot{background:var(--alt);border-top:1px solid #e0e0e5}
.foot-in{max-width:1040px;margin:0 auto;padding:22px;font-size:12px;color:var(--muted);line-height:1.5}
.foot-in p{margin:0 0 10px}
.foot-links{display:flex;gap:20px;flex-wrap:wrap}

/* Reveal on scroll (only when JS is running) */
.js .reveal{opacity:0;transform:translateY(28px);transition:opacity .9s cubic-bezier(.2,.8,.2,1),transform .9s cubic-bezier(.2,.8,.2,1)}
.js .reveal.in{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.js .reveal{opacity:1;transform:none;transition:none}.cur{animation:none}.syr .liq,.syr .ink{transition:none}}
`;
